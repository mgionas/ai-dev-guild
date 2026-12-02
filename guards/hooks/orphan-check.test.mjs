// Tests for the leftover-process check: the pure parts on a made-up `ps` listing, then the hook
// run the way Claude Code runs it (JSON on stdin).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { findOrphans, isNode, isSubreaper, messageFor, namesPathIn, scopeOf } from './orphan-check.mjs';

const here = import.meta.dirname;
const ROOT = '/repo/app';
const WT = `${ROOT}/.claude/worktrees/agent-a1`;
const NODE = '/home/u/.nvm/versions/node/v24.16.0/bin/node';

const ps = [
  `  101     1 10:11:04 ${NODE} --require ${WT}/node_modules/vitest/x.cjs ${WT}/node_modules/vitest/dist/workers/forks.js`,
  `  102   900 00:00:05 ${NODE} ${WT}/node_modules/vitest/vitest.mjs run`,
  `  103     1 01:00:00 ${NODE} ${ROOT}/.claude/worktrees/agent-b2/node_modules/stryker/bin/stryker run`,
  `  104     1 02:00:00 ${NODE} ${ROOT}/scripts/live.mjs`,
  `  105     1 16-07:03:08 /System/Library/WindowServer -daemon`,
  `  106     1 00:10:00 /usr/bin/python3 ${WT}/tool.py`,
  `  107     1 00:10:00 ${NODE} /repo/app-other/apps/api/dist/main.js`,
  `  200     1 30-00:00:00 /usr/lib/systemd/systemd --user`,
  `  108   200 03:00:00 ${NODE} ${WT}/node_modules/vitest/dist/workers/forks.js`,
  `  109   200 03:00:00 /usr/bin/python3 ${WT}/tool.py`,
].join('\n');

const pids = (scope) => findOrphans(ps, scope).map((p) => p.pid);

test('a subagent answers only for orphans inside its own worktree', () => {
  assert.equal(scopeOf(`${WT}/apps/api`, 'SubagentStop'), WT);
  assert.deepEqual(pids(WT), [101, 108]);
});

test('a stop answers for the project and every worktree', () => {
  assert.equal(scopeOf(`${WT}/apps/api`, 'Stop'), ROOT);
  assert.equal(scopeOf(ROOT, 'Stop'), ROOT);
  assert.equal(scopeOf(ROOT, 'SubagentStop'), ROOT);
  assert.deepEqual(pids(ROOT), [101, 103, 104, 108]);
});

test('a sibling folder that shares the project name as a prefix is not inside it', () => {
  assert.equal(pids(ROOT).includes(107), false);
  assert.deepEqual(pids('/repo/app-other'), [107]);
});

test('a process with a living parent, or that is not Node, is never listed', () => {
  const found = pids(ROOT);
  for (const pid of [102, 105, 106, 109]) assert.equal(found.includes(pid), false, String(pid));
});

test('a child adopted by systemd --user counts as orphaned, in any path spelling', () => {
  assert.equal(pids(WT).includes(108), true);
  for (const command of ['systemd --user', '/usr/lib/systemd/systemd --user', '/lib/systemd/systemd --system --user']) {
    assert.equal(isSubreaper(command), true, command);
  }
  for (const command of ['/usr/lib/systemd/systemd --system', '/sbin/init', 'systemd-journald --user', `${NODE} systemd --user`]) {
    assert.equal(isSubreaper(command), false, command);
  }
});

function runHook(input, env = {}, cwd = undefined) {
  return spawnSync(process.execPath, [join(here, 'orphan-check.mjs')], {
    cwd,
    input: typeof input === 'string' ? input : JSON.stringify(input),
    env: Object.fromEntries(Object.entries({ ...process.env, CLAUDE_PROJECT_DIR: undefined, ...env }).filter(([, v]) => v !== undefined)),
    encoding: 'utf8',
    timeout: 15_000,
  });
}

test('with nothing left over the hook exits 0 and prints nothing', () => {
  const result = runHook({ hook_event_name: 'Stop', cwd: mkdtempSync(join(tmpdir(), 'ai-dev-guild-')) });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, '');
});

test('a leftover refuses the stop once, lists its pid and the safe way to stop it', async (t) => {
  // A real orphan: a Node process started here whose parent exits at once.
  const dir = mkdtempSync(join(tmpdir(), 'ai-dev-guild-'));
  const script = join(dir, 'idle.mjs');
  const starter = spawnSync(
    '/bin/sh',
    ['-c', `echo 'setTimeout(() => {}, 60000)' > '${script}'; '${process.execPath}' '${script}' >/dev/null 2>&1 & echo $!`],
    { encoding: 'utf8' },
  );
  const leftover = Number(starter.stdout.trim());
  try {
    // Wait until the child has become Node (between fork and exec `ps` still shows the shell).
    for (let tries = 0; tries < 100; tries += 1) {
      const command = spawnSync('ps', ['-o', 'command=', '-p', String(leftover)], { encoding: 'utf8' }).stdout;
      if (command.startsWith(process.execPath)) break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const refused = runHook({ hook_event_name: 'Stop', cwd: dir });
    // A host that adopts the child by some other process cannot run this check: say so, not pass.
    const parent = spawnSync('ps', ['-o', 'ppid=', '-p', String(leftover)], { encoding: 'utf8' }).stdout.trim();
    if (parent !== '1') return t.skip(`the host adopted the child by ${parent}, not pid 1`);
    assert.equal(refused.status, 2, refused.stderr);
    assert.match(refused.stderr, new RegExp(`kill ${leftover}`));
    assert.match(refused.stderr, /ps -o pid= -p/);
    assert.match(refused.stderr, /do not ask the person/);

    const again = runHook({ hook_event_name: 'Stop', cwd: dir, stop_hook_active: true });
    assert.equal(again.status, 0, again.stderr);
    assert.equal(again.stderr, '');
    assert.match(JSON.parse(again.stdout).systemMessage, new RegExp(`kill ${leftover}`));
  } finally {
    // Only the process this test started, by its own number.
    try {
      process.kill(leftover);
    } catch {
      // Already gone.
    }
  }
});

test('where ps cannot run the hook exits 0 and prints nothing', () => {
  const empty = mkdtempSync(join(tmpdir(), 'ai-dev-guild-'));
  const result = runHook({ hook_event_name: 'Stop', cwd: ROOT }, { PATH: empty });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, '');
});

test('input that is not JSON checks the current folder and passes', () => {
  const result = runHook('not json', {}, mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
});

test('a path that merely ends with the scope is not inside it', () => {
  assert.equal(namesPathIn('node /backup/repo/app/x.js', '/repo/app'), false);
  assert.equal(namesPathIn('node /home/u/work/x.js', '/work'), false);
  assert.equal(namesPathIn('node /repo/app/x.js', '/repo/app'), true);
  for (const command of ['node --require=/repo/app/x.cjs', 'node NODE_PATH=/a:/repo/app/n', `node "/repo/app/x.js"`]) {
    assert.equal(namesPathIn(command, '/repo/app'), true, command);
  }
  assert.equal(namesPathIn('node /repo/app/x.js', '/repo/app/'), true);
});

test('the scope follows CLAUDE_PROJECT_DIR for a stop and drops trailing slashes', () => {
  assert.equal(scopeOf(`${ROOT}/guards`, 'Stop', ROOT), ROOT);
  assert.equal(scopeOf(`${ROOT}/guards`, 'Stop', `${ROOT}/`), ROOT);
  assert.equal(scopeOf(`${ROOT}/guards`, 'Stop', undefined), `${ROOT}/guards`);
  assert.equal(scopeOf(`${ROOT}/`, 'Stop'), ROOT);
  assert.equal(scopeOf(`${WT}/apps/`, 'SubagentStop', ROOT), WT);
  assert.equal(scopeOf(`${ROOT}/guards`, 'SubagentStop', ROOT), ROOT);
  assert.equal(scopeOf(`${WT}/apps`, 'Stop', WT), ROOT);
  assert.equal(findOrphans(ps, scopeOf(`${ROOT}/`, 'Stop')).length > 0, true);
});

test('only a process whose base name is node counts as Node', () => {
  for (const command of [NODE, '/usr/local/bin/node x.js', 'node (vitest 1)']) assert.equal(isNode(command), true, command);
  for (const command of ['/usr/bin/nodemon x', 'node-gyp x', '/opt/node/bin/python x', 'nodejs x', 'npm exec vitest']) {
    assert.equal(isNode(command), false, command);
  }
});

test('the message puts the decision, then the kill line, before the list and says never to stop by pattern', () => {
  const message = messageFor(ROOT, findOrphans(ps, ROOT));
  assert.match(message, /Never stop processes by pattern/);
  assert.match(message, /Decide yourself; do not ask the person/);
  assert.ok(message.indexOf('kill 101') < message.indexOf('Left over:'));
  assert.ok(message.indexOf('Decide yourself') < message.indexOf('kill 101'));
  assert.ok(message.indexOf('ps -o pid= -p') < message.indexOf('Left over:'));
});

test('a renamed worker is placed by its working folder, asked for once and only when needed', () => {
  const listing = [
    `  301     1 00:10:00 node (vitest 1)`,
    `  302     1 00:10:00 node (vitest 2)`,
    `  303     1 00:10:00 ${NODE} ${ROOT}/x.js`,
    `  304   900 00:10:00 node (vitest 3)`,
    `  305     1 00:10:00 node (vitest 4)`,
  ].join('\n');
  const asked = [];
  const found = findOrphans(listing, ROOT, (pids) => {
    asked.push(pids);
    return new Map([[301, `${ROOT}/packages/a`], [302, '/elsewhere'], [304, ROOT], [305, `${ROOT}-other`]]);
  });
  assert.deepEqual(found.map((p) => p.pid), [301, 303]);
  assert.deepEqual(asked, [[301, 302, 305]]);
  assert.deepEqual(findOrphans(`  303     1 00:10:00 ${NODE} ${ROOT}/x.js`, ROOT, () => assert.fail('asked')).map((p) => p.pid), [303]);
});

// The hook run as Claude Code runs it, with fake `ps` and `lsof` on PATH: the same on every host,
// whatever adopts a lost child there.
function fakeBin(listing, extra = {}) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const listingFile = join(dir, 'ps.txt');
  writeFileSync(listingFile, listing);
  writeFileSync(join(dir, 'ps'), `#!/bin/sh\n/bin/cat '${listingFile}'\n`);
  chmodSync(join(dir, 'ps'), 0o755);
  for (const [name, body] of Object.entries(extra)) {
    writeFileSync(join(dir, name), `#!/bin/sh\n${body}\n`);
    chmodSync(join(dir, name), 0o755);
  }
  return dir;
}

const fakeListing = (dir) =>
  [`  100   900 00:00:05 ${NODE} ${dir}/alive.js`, `  108     1 03:00:00 ${NODE} ${dir}/node_modules/vitest/forks.js`, `  109     1 03:00:00 ${NODE} /elsewhere/x.js`].join('\n');

test('the hook refuses once with exit 2, the message on stderr and nothing on stdout', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const bin = fakeBin(fakeListing(dir));
  const result = runHook({ hook_event_name: 'Stop', cwd: dir }, { PATH: bin });
  assert.equal(result.status, 2, result.stderr);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /kill 108\n/);
  assert.doesNotMatch(result.stderr, /109/);
});

test('with stop_hook_active the hook lets the stop through and tells the person on stdout', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const bin = fakeBin(fakeListing(dir));
  const result = runHook({ hook_event_name: 'Stop', cwd: dir, stop_hook_active: true }, { PATH: bin });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.match(JSON.parse(result.stdout).systemMessage, /kill 108/);
});

test('the hook answers for the cwd it is given, and for the current folder when cwd is empty', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const other = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const bin = fakeBin(fakeListing(dir));
  assert.equal(runHook({ hook_event_name: 'Stop', cwd: dir }, { PATH: bin }, other).status, 2);
  assert.equal(runHook({ hook_event_name: 'Stop', cwd: other }, { PATH: bin }, dir).status, 0);
  const empty = runHook({ hook_event_name: 'Stop', cwd: '' }, { PATH: bin }, dir);
  assert.equal(empty.status, 2, empty.stderr);
  assert.doesNotMatch(empty.stderr, /109/);
});

test('CLAUDE_PROJECT_DIR is the scope of a stop even when cwd is a subfolder', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  mkdirSync(join(dir, 'guards'));
  const bin = fakeBin(fakeListing(dir));
  const result = runHook({ hook_event_name: 'Stop', cwd: join(dir, 'guards') }, { PATH: bin, CLAUDE_PROJECT_DIR: dir });
  assert.equal(result.status, 2, result.stderr);
});

test('the hook runs when its folder is reached through a symlink', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const bin = fakeBin(fakeListing(dir));
  const link = join(dir, 'linked-hooks');
  symlinkSync(here, link);
  const result = spawnSync(process.execPath, [join(link, 'orphan-check.mjs')], {
    input: JSON.stringify({ hook_event_name: 'Stop', cwd: dir }),
    env: { PATH: bin },
    encoding: 'utf8',
    timeout: 15_000,
  });
  assert.equal(result.status, 2, result.stderr);
});

test('a ps listing over a megabyte is still read', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const filler = Array.from({ length: 30_000 }, (_, i) => `  ${5000 + i}   900 00:00:01 /usr/bin/other ${'x'.repeat(60)}`).join('\n');
  const listing = `${fakeListing(dir)}\n${filler}`;
  assert.ok(listing.length > 2_000_000);
  const result = runHook({ hook_event_name: 'Stop', cwd: dir }, { PATH: fakeBin(listing) });
  assert.equal(result.status, 2, result.stderr);
});

test('a worker with a renamed command is found by its working folder with one lsof call, even when lsof exits 1', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const log = join(dir, 'lsof.log');
  const listing = [
    `  4194001     1 00:10:00 node (vitest 1)`,
    `  4194002     1 00:10:00 node (vitest 2)`,
    `  4194003     1 00:10:00 ${NODE} ${dir}/x.js`,
  ].join('\n');
  const bin = fakeBin(listing, { lsof: `echo "$@" >> '${log}'\nprintf 'p4194001\\nn${dir}/pkg\\np4194002\\nn/elsewhere\\n'\nexit 1` });
  const result = runHook({ hook_event_name: 'Stop', cwd: dir }, { PATH: bin });
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr, /kill 4194001 4194003\n/);
  assert.equal(readFileSync(log, 'utf8').trim().split('\n').length, 1);
  assert.match(readFileSync(log, 'utf8'), /-p 4194001,4194002\n/);
});

test('a renamed worker is not listed when lsof is missing or fails', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const listing = '  4194001     1 00:10:00 node (vitest 1)';
  assert.equal(runHook({ hook_event_name: 'Stop', cwd: dir }, { PATH: fakeBin(listing) }).status, 0);
  const failing = fakeBin(listing, { lsof: 'echo oops >&2; exit 5' });
  const result = runHook({ hook_event_name: 'Stop', cwd: dir }, { PATH: failing });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
});

test('a cwd of / is no project, so the hook lists nothing', () => {
  const bin = fakeBin(`  108     1 03:00:00 ${NODE} /elsewhere/forks.js`);
  const result = runHook({ hook_event_name: 'Stop', cwd: '/' }, { PATH: bin, CLAUDE_PROJECT_DIR: '' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
});

test('a scope reached through a link also matches commands that name its real path', () => {
  const real = realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-')));
  const link = join(realpathSync(mkdtempSync(join(tmpdir(), 'ai-dev-guild-'))), 'project');
  symlinkSync(real, link);
  const bin = fakeBin(`  108     1 03:00:00 ${NODE} ${real}/node_modules/vitest/forks.js`);
  const result = runHook({ hook_event_name: 'Stop', cwd: link }, { PATH: bin, CLAUDE_PROJECT_DIR: '' });
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr, /kill 108\n/);
});
