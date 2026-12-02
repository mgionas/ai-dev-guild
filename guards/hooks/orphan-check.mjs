/**
 * Stop and SubagentStop hook: refuses the stop once when Node processes this agent started have
 * lost their parent and are still running.
 *
 * When an agent's run is cut short (a Bash timeout, a stopped agent), test-runner workers can be
 * left behind with no parent and keep a core busy for hours: eleven Vitest workers ran at full CPU
 * for ten hours this way. This hook lists them so the agent stops each by its own number. It never
 * stops anything itself, and it only informs: where `ps` is missing or fails it says nothing.
 *
 * Known limits (also in the README): only Node, not Windows, and the list of subreapers is short.
 * A process is inside the project when its command line names a path there, or when its working
 * folder is there: Vitest 2 and 3 rename their workers to "node (vitest 1)", which leaves no path
 * in the command, so the working folder is read for those (`/proc` on Linux, one `lsof` call
 * elsewhere). Without `lsof` only the command line counts.
 */
import { execFileSync } from 'node:child_process';
import { readlinkSync, realpathSync, writeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readInput } from './read-input.mjs';

const WORKTREES = '/.claude/worktrees/';
// A busy machine lists megabytes of processes; the default 1 MB buffer would make the hook silent.
// `ps` and `lsof` get 6 s each, so both together stay inside the hook's 15 s limit in hooks.json.
const PS_OPTIONS = { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 6_000, stdio: ['ignore', 'pipe', 'ignore'] };

const noTrailingSlash = (path) => path.replace(/\/+$/, '');

/**
 * The folder whose processes this stop answers for. A subagent in a worktree answers only for that
 * worktree, so one agent's leftovers never block another agent's stop; every other stop answers
 * for the whole project, worktrees included. The project is `CLAUDE_PROJECT_DIR` when it is set,
 * because a session's `cwd` follows `cd` and may be a subfolder, whose scope would miss
 * `<project>/node_modules/...`. Trailing slashes are dropped, since `/repo/` would otherwise look
 * for `/repo//`.
 */
export function scopeOf(cwd, event, projectDir) {
  const here = noTrailingSlash(cwd);
  const at = here.indexOf(WORKTREES);
  if (event === 'SubagentStop' && at !== -1) {
    const name = here.slice(at + WORKTREES.length).split('/')[0];
    return `${here.slice(0, at)}${WORKTREES}${name}`;
  }
  const base = projectDir ? noTrailingSlash(projectDir) : here;
  const root = base.indexOf(WORKTREES);
  return (root === -1 ? base : base.slice(0, root)) || '/';
}

/**
 * Turns `ps -Ao pid=,ppid=,etime=,command=` into records. A line that does not fit is skipped
 * rather than guessed at.
 */
export function parsePs(psText) {
  return psText
    .split('\n')
    .map((line) => line.trim().match(/^(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/))
    .filter((m) => m !== null)
    .map(([, pid, ppid, elapsed, command]) => ({ pid: Number(pid), ppid: Number(ppid), elapsed, command }));
}

/**
 * Whether a command is a user-level subreaper: on a Linux desktop a lost child is adopted by
 * `systemd --user`, not by pid 1, so "parent is pid 1" alone would miss it. Any path spelling of
 * the executable counts. The list is short on purpose; extend it when another one shows up.
 */
export function isSubreaper(command) {
  return /^(\S*\/)?systemd\s+(\S+\s+)*--user(\s|$)/.test(command);
}

/** Whether a command runs Node: the executable's base name is `node`, in any directory. */
export function isNode(command) {
  return /(^|\/)node$/.test(command.split(' ')[0]);
}

/**
 * Whether a process has lost its parent: the parent is pid 1 (macOS, containers) or a user
 * subreaper that adopted it (Linux desktops). The parent is looked up in the same listing, so no
 * extra process is started per pid.
 */
export function isOrphan(process, byPid) {
  if (process.ppid === 1) return true;
  const parent = byPid.get(process.ppid);
  return parent !== undefined && isSubreaper(parent.command);
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Whether a command line names a path inside `scope`. The path must start at a boundary (the start,
 * a space, `=`, `:` or a quote), so `/backup/repo/app/x.js` is not inside `/repo/app`; the trailing
 * `/` keeps `/repo/app-other` out.
 */
export function namesPathIn(command, scope) {
  const inside = scope.endsWith('/') ? scope : `${scope}/`;
  return new RegExp(`(^|[\\s=:"'])${escapeRegExp(inside)}`).test(command);
}

/** Whether a working folder is the scope or inside it. */
function folderIn(folder, scope) {
  const root = noTrailingSlash(scope);
  return folder === root || folder.startsWith(`${root}/`);
}

/**
 * Orphaned Node processes in the `ps` listing that belong to `scope`: the command names a path
 * inside it, or the working folder is inside it. `scope` may be a list of spellings of one folder
 * (macOS spells `/tmp` as `/private/tmp`). `foldersOf(pids)` is asked once, and only for orphaned
 * Node processes the command line did not place, so a long listing costs nothing extra.
 */
export function findOrphans(psText, scope, foldersOf = () => new Map()) {
  const scopes = [scope].flat();
  const records = parsePs(psText);
  const byPid = new Map(records.map((p) => [p.pid, p]));
  const orphans = records.filter((p) => isNode(p.command) && isOrphan(p, byPid));
  const named = new Set(orphans.filter((p) => scopes.some((s) => namesPathIn(p.command, s))).map((p) => p.pid));
  const rest = orphans.filter((p) => !named.has(p.pid));
  const folders = rest.length === 0 ? new Map() : foldersOf(rest.map((p) => p.pid));
  return orphans.filter((p) => named.has(p.pid) || scopes.some((s) => folderIn(folders.get(p.pid) ?? '', s)));
}

/**
 * The working folder of each pid, for processes whose command line shows no path. Linux reads
 * `/proc/<pid>/cwd`; anything it cannot read goes into one batched `lsof` call. A missing `lsof`,
 * a failure or a timeout leaves a pid without a folder, so it is not listed: this hook informs.
 */
export function workingFolders(pids) {
  const folders = new Map();
  for (const pid of pids) {
    try {
      folders.set(pid, readlinkSync(`/proc/${pid}/cwd`));
    } catch {
      // Not Linux, or not ours to read: lsof below.
    }
  }
  const missing = pids.filter((pid) => !folders.has(pid));
  if (missing.length === 0) return folders;
  let out = '';
  try {
    out = execFileSync('lsof', ['-a', '-d', 'cwd', '-Fn', '-p', missing.join(',')], PS_OPTIONS);
  } catch (error) {
    // lsof exits 1 when some pids are gone but still prints the rest.
    out = typeof error?.stdout === 'string' ? error.stdout : '';
  }
  let pid;
  for (const line of out.split('\n')) {
    if (line.startsWith('p')) pid = Number(line.slice(1));
    else if (line.startsWith('n') && pid !== undefined && !folders.has(pid)) folders.set(pid, line.slice(1));
  }
  return folders;
}

/**
 * The text sent to the agent: what was found, who decides, and how to stop it, never by pattern. The
 * decision comes before the `kill` line, because a ready-to-paste command is otherwise taken as the instruction.
 */
export function messageFor(scope, orphans) {
  // The commands come before the list: Claude Code cuts a long system message at the end.
  const list = orphans.map((p) => `  ${p.pid} (running ${p.elapsed}) ${p.command.slice(0, 160)}`).join('\n');
  return (
    `Node processes from ${scope} have lost their parent, so nothing will stop them.\n` +
    'Decide yourself; do not ask the person. Stop only those you or your agents started that no live ' +
    'agent still uses; leave what you did not start or cannot place.\n' +
    `To stop them, keep only those numbers in: kill ${orphans.map((p) => p.pid).join(' ')}\n` +
    `Then check they are gone: ps -o pid= -p ${orphans.map((p) => p.pid).join(',')}\n` +
    'Never stop processes by pattern. Say in one line (to the person, or in your hand-back) what you ' +
    `stopped or left, and stop again.\nLeft over:\n${list}`
  );
}

function main() {
  const input = readInput()?.input ?? {};
  const cwd = typeof input.cwd === 'string' && input.cwd !== '' ? input.cwd : process.cwd();
  const scope = scopeOf(cwd, input.hook_event_name, process.env.CLAUDE_PROJECT_DIR);
  // A scope of `/` would claim every orphaned Node process on the machine, which is no project's.
  if (scope === '/') return 0;
  let ps;
  try {
    ps = execFileSync('ps', ['-Ao', 'pid=,ppid=,etime=,command='], PS_OPTIONS);
  } catch {
    // No `ps` (Windows) or it failed (a sandbox): this hook only informs, so it stays silent.
    return 0;
  }
  const spellings = [scope];
  try {
    // A command may spell the folder through a link (`/private/tmp` for `/tmp`).
    const real = realpathSync(scope);
    if (real !== scope) spellings.push(real);
  } catch {
    // The folder is gone: only the given spelling.
  }
  const orphans = findOrphans(ps, spellings, workingFolders);
  if (orphans.length === 0) return 0;
  const message = messageFor(scope, orphans);
  if (input.stop_hook_active === true) {
    // Already refused once in this stop: tell the person and let the stop through, never loop.
    writeSync(1, `${JSON.stringify({ systemMessage: `ai-dev-guild: ${message}` })}\n`);
    return 0;
  }
  process.stderr.write(`ai-dev-guild: ${message}\n`);
  return 2;
}

/**
 * Whether this file is the one Node started. Node resolves the main module to its real path, so
 * `argv[1]` must be resolved too: through a symlinked plugin folder the two differ, and the hook
 * would otherwise never run.
 */
function isMain() {
  try {
    return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isMain()) {
  process.exitCode = main();
}
