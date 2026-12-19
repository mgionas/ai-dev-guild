# ai-dev-guild guards

Optional guard hooks for the [ai-dev-guild](https://github.com/mgionas/ai-dev-guild) loop. They
stop the things agents keep doing by accident.

| Hook          | Refuses (or asks)                                                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `guard-paths` | an edit to a file in `.claude/protected-paths` (default: `.env` files, not `.env.example`), symlinks included; asks before a hook file          |
| `bash-guard`  | `pkill`, `killall`, `kill $(pgrep …)`; `--no-verify` (abbreviated too), `git commit -n`, `core.hooksPath`, `HUSKY=0`; a protected-file write    |
|               | `git add -N` (`--intent-to-add`), which marks every untracked file it names as added, empty |
|               | any command naming a secret file, except the few that do not read it (`ls`, `rm`, `touch`, `chmod`, `stat`, `test`, `echo`, `source .env`, …)   |
|               | `core.hooksPath` set by `git config`, `--config-env`, `GIT_CONFIG_KEY_<n>` or `GIT_CONFIG_PARAMETERS` (unsetting or reading it is fine)         |
|               | `node -e`, `python3 -c`, `ruby -e`, `perl -e`, `php -r`, `bun -e`, `deno eval`, or a heredoc fed to an interpreter, naming a secret file       |
|               | `node --env-file=.env -p …` when the code mentions `env` (the code prints what the file loads); asks when it does not                           |
|               | asks: any `kill` but `kill %1`, `kill $!` or `kill -0` (`kill 1234`, `kill $PID`, `kill $(lsof …)`), since it cannot tell whose process that is |
|               | asks: a shell that reads its script from a pipe (`curl … \| bash`) or another input it cannot see                                               |
|               | asks: a shell whose `-c` string or here-string is built from an expansion (`bash -c "$(curl …)"`, `bash -c "$CMD"`)                             |
|               | asks: `source` or `.` of a script it cannot see (`source <(curl …)`, `. /dev/stdin`, `source /dev/fd/3`, zsh `=(…)`)                            |
|               | asks: a shell run on an unquoted heredoc whose body expands something (`bash <<EOF` with `$name` or `$(…)` inside)                              |
|               | asks: deleting, moving, writing or re-moding a git hook, hook manager file or `.git/config` (`rm .git/hooks/…`, `chmod -x .husky/…`, `lefthook.yml`) |
|               | asks: `lefthook uninstall`, `pre-commit uninstall`, and `perl -pi` or `ruby -pi` on a hook file, as for `sed -i`                                |
|               | asks: `git commit` or `git push` with pre-commit's `SKIP=` set; a variable set to a secret file name and then expanded, also by a nested shell (`F=.env; cat $F`, `F=.env bash -c 'cat $F'`) |
|               | asks: `git add .` (and `./`, `*`, `:/`, `..`), `git add -A` (`--all`) with no path and `git commit -a` (`--all`), which may stage files that are not the task's; commit by path. `git add ./src`, `git add -A src` and a dry run (`-n`) pass |
| `guard-reads` | the Read and Grep tools opening a secret file (`.env`, `.env.*` in any folder; not `.env.example`, `.env.sample`, `.env.template`)              |
| `orphan-check` | an agent's stop, once, while a Node process in your project has lost its parent; it lists them so the agent stops each by number (`kill <pids>`, which `bash-guard` asks about) |
| `after-edit`  | nothing by itself: if your project has an executable `.claude/after-edit`, it runs it on each edited file and sends any failure back to Claude  |

## Install

```
/plugin marketplace add mgionas/ai-dev-guild
/plugin install ai-dev-guild-guards@ai-dev-guild
```

Needs Node.js 22.5 or later (or 20.19 or later). On an older Node the file-edit and shell hooks refuse every call with a message that
names the version needed, since they cannot check anything there.

## What it runs, sends and fetches

- **Runs:** `node` on the hook scripts in `hooks/`, before and after Claude edits a file or runs
  a shell command, and before it reads or searches a file. `after-edit` also runs your own
  `.claude/after-edit`, if you created one. When an agent stops, `orphan-check` runs `ps` to list
  processes, and for a Node process whose command line shows no path it asks `lsof` (or reads
  `/proc`) for its working folder; it stops none of them.
- **Reads:** the tool call Claude is about to make, and your project's `.claude/protected-paths`.
  It reads the `CLAUDE_PROJECT_DIR` setting to find your project. `orphan-check` reads the command
  lines of every process on the machine and sends up to 160 characters of each match to Claude, so
  a leftover started with a secret in its arguments would show it.
- **Sends and fetches:** nothing. No network access.

The hooks read commands as text (comments are ignored, and so are heredoc bodies except for the
`$(…)` bash still runs in them, and quoted text except for a `$(…)` inside double quotes and where
a file name or process number matters). They look inside `bash -c '…'`, `eval` and a heredoc a
shell runs as its script (`bash <<'EOF'`), and behind wrappers such as `sudo -u root`, `doas` or
`timeout 5`, and catch the common spellings, not every one. A command they cannot read is refused, and one over
20,000 characters is asked about. They fail open only on malformed hook input: your pre-commit
hooks and CI stay the authority. They do not protect their own files.

## What the guards cannot see

They read each command as text, so these get past them. Your pre-commit hooks, CI and the deny rules in
your settings are the layer for them.

- **An interpreter reading a file by a computed path.** `node -e`, `python3 -c`, `ruby -e`, `perl -e`, `php -r`,
  `bun -e`, `deno eval` and a heredoc or here-string fed to an interpreter are refused when a quoted name in the
  program is a secret file, but not when the name is built at run time (`'.' + 'env'`), read from the
  environment, or run from a script file. `node --env-file=.env -e …` that does not say `env` is asked about,
  since the code can reach the loaded values under a name built at run time.
- **A search over a tree that holds a secret.** `grep -r SECRET .` and `rg KEY` open every file under
  the folder, and `cat ./*` expands to the files in it; neither names a secret file, and recursive search
  is everyday use, so both are allowed. By default `./*` skips dotfiles, so `cat ./*` does not read `.env`
  unless the shell has `dotglob` set, which the guards cannot tell.
- **A variable set in an earlier command.** `F=.env; cat $F` is asked about, but a variable set in one
  tool call and expanded in the next is not linked.
- **A file changed by other means.** A hook changed with `find .git/hooks -delete`, from an interpreter
  or with `git checkout` is not asked about, and neither is a hook folder reached after a `cd` in an
  earlier command.
- **A hook skipped through git's configuration.** `--config-env`, `GIT_CONFIG_KEY_<n>` and `GIT_CONFIG_PARAMETERS`
  naming `core.hooksPath` are refused as written, but not when the name is built from a variable or the
  variable is set with `declare -x`. A `git` alias that adds `--no-verify`, and an included config file
  (`git config include.path …`) that sets `core.hooksPath`, are not seen.
- **Staging that touches only tracked files.** `git add -u` and `git commit -m x .` (a path with a commit)
  are not asked about, though they take every tracked change in the folder, as `git commit -a` does: they
  cannot add a file nobody meant to track, which is what the check is for. Staging a folder by a variable
  (`git add "$dir"`) or from a list (`git ls-files -o | xargs git add`) is not seen either.
- **A leftover process outside its reach.** `orphan-check` sees only Node processes (`node`, not
  `nodejs`, `node22` or a path with a space) whose command line or working folder is inside the
  project, and only where `ps` runs (not Windows; in a sandbox without `ps` it says nothing). A worker
  that renamed itself, such as Vitest 2 and 3's `node (vitest 1)`, is found by its working folder, which
  needs `/proc` or `lsof`; without them it is missed. It treats a process as orphaned when its parent is
  pid 1 or `systemd --user`; another subreaper is not recognised. A process left on purpose (a service
  from a launch agent) is listed at every stop, once each time.

Run the tests with `node --test 'hooks/*.test.mjs'` from this folder. Licence: MIT.
