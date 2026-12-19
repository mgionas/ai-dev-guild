---
name: local-ci
description: "Run, or set up, a local check that is as strict as CI — the same steps, no cache, a log for every step and a single verdict line — that runs only what the change can reach, falls back to the full suite when it cannot tell, and says which steps ran, which were skipped and why. Use it as the gate before every merge, and to build that gate when a project lacks one."
---

The point of this check is to find out, before merging, what CI will say. That only works if it
cannot be made easier than CI, and if nothing on your machine can make a failing step look green.
It also has to be cheap enough to run: a suite that cannot load a single changed file proves
nothing about the change, and on a shared machine it slows every other agent down.

## Before a heavy run, write down its scope

A heavy run is the full local check, an integration or database suite, end-to-end tests or
mutation testing. Before starting one, write in the brief or report:

- which packages or areas the change can reach (the changed files, and what depends on them);
- which steps cover those areas, and so which steps will run;
- why, if you are running more than that.

A change to one script and a document reaches no package's tests. A change to a shared library
reaches every package that imports it.

## Know where CI runs

A check run on a developer machine proves what CI will say only if the machine behaves like CI.
CI is usually smaller (fewer cores, less memory), often another operating system, and starts with
none of your caches. Keep the facts in one project page, from `ci-environment-template.md` in this
skill's folder, linked from `AGENTS.md`: each runner's kind, labels, OS, cores, memory, default
heap, jobs at once and what else shares the machine. The guide behind it:
<https://github.com/mgionas/ai-dev-guild/blob/main/docs/where-ci-runs.md>.

## Count the runs one change gets

List every place the suite runs for a change: the git hooks, the local check, remote CI on the pull
request, and remote CI on the main branch after the merge. Give each place that needs a full run
one, and no place a second: the same unit tests run four times on one machine (a local `--full`, the
pre-push hook, a self-hosted runner there, remote CI on main) caused load failures that were not
defects.

- **A git hook holds fast checks only:** the tool version, refusing a push to the main branch,
  format, protected files and text checks. Typecheck, the test suites and module-boundary checks run
  in the local check and in remote CI, not in a hook.
- **Remote CI on main after a merge stays.** It catches a merge that went in out of date.
- **A step that merges the main branch in stops when the merge fails.** A script or queue that
  runs `git merge origin/main` before checking a branch reads the merge's exit code. On failure it
  lists the unmerged files (`git diff --name-only --diff-filter=U`; an empty list means the merge
  failed for another reason, so print git's message) and stops with a failure. When branches share
  one checkout, it runs `git merge --abort` first, so the next branch starts from a clean tree.
  With one worktree per branch, leave the conflict in place for someone to resolve. A step that
  carries on runs the build and the tests over conflict markers, and nothing may notice. Files that
  only grow at the bottom (a decision index and its log, a changelog) conflict on every pair of
  parallel branches: whoever resolves keeps both sides, the base branch's lines first and then the
  branch's, and keeps an index in the same order as the entries it lists. Where entries are
  numbered, the branch's entries take the next numbers after the base branch's, and every reference
  to them changes too. If the merge commit goes through a hook that lints or type-checks with
  types, install the way `run-task` step 1 does (lock file frozen, install scripts off) and build first,
  because in an unbuilt worktree the hook cannot resolve the workspace's own types; give it a
  bigger heap if a large merge runs it out of memory. Never skip the hook.
- **One heavy run at a time on a machine.** If several agents or a self-hosted runner share it, follow
  [Several agents on one machine](https://github.com/mgionas/ai-dev-guild/blob/main/docs/several-agents-one-machine.md) before each heavy run.

## What makes it strict

- **The same steps as CI, in the same order, with the same commands.** Keep a test that reads the CI
  workflow and fails when the local list no longer matches it.
- **Only what the change reaches, decided by tools, not by hand.** By default each step runs on the
  part of the repository the change can reach since the merge base with the main branch. The build
  tool works that out (Turborepo `--filter=...[<base>]` or `--affected`, Nx `nx affected`, Bazel
  queries). Never keep your own list of "which test covers which folder": it goes stale silently.
  Cheap whole-repository checks (format, lint config, link checks, file guards) always run in full.
- **The full run when the narrowing cannot be trusted.** It escalates by itself, and names the file
  that caused it, when the change touches something that reaches everything: CI workflow files, the
  local check itself, root build or compiler config, or a lockfile change that alters existing lines
  (a lockfile change that only adds lines is a new dependency, and stays narrow). If the merge base
  cannot be found, it runs the full suite, never less.
- **An unknown file means the full run.** A changed file outside the packages escalates unless the
  project lists it as read by nothing (documentation, for example). A file nobody has classified
  is assumed to reach everything, never nothing.
- **Script folders can narrow, from an explicit list.** A change only to repository scripts runs the
  scripts' own test suite, not everything, when that suite already runs those scripts in full and
  no package reads them by path. Keep the folders that qualify in an explicit list. An unknown file,
  and any change to the selection logic itself, still escalates. Give each case a test: one edit to
  a script's test file once escalated to the full run, about 25 minutes. This list is not the kind
  warned against above. It does not say what reads what; it names folders whose own test suite
  covers them in full. A test fails when a package names a listed folder by path, so the "no
  package reads them" condition is checked, not trusted.
- **Files read across package lines are declared where the build tool sees them.** When a
  package's code, tests or lint rules read a file outside the package (a glossary a lint rule
  checks, a generated API document, a compose file a test starts), the build tool cannot know it
  unless told. Declare the file as an input of the task that reads it, in the build tool's own
  config (Turborepo: `"inputs": ["$TURBO_DEFAULT$", "$TURBO_ROOT$/<path>"]`), with a comment naming
  the reader. Its cache then sees the file too. Never keep that list in the local check: a
  hand-kept list misses files and the run says PASS. Add a guard test that scans package sources
  for paths outside the package and fails when no declaration covers one; list by hand only the
  files whose paths are built at run time, and have the guard check those too.
- **Suites that read every package declare it.** A guard or architecture suite that scans all
  packages' sources declares them as its inputs, so any source change runs it.
- **Check the build tool's answer too.** Look at its selection before running (Turborepo
  `--dry=json`, Nx `nx show projects --affected`). If the list is empty while package files
  changed, misses a workspace package, or drops one the selection chose, run everything and say why.
- **`--full` where nothing else runs the full suite.** If remote CI runs every step on each pull
  request into the main branch, the narrow local run is safe before that pull request, and a local
  `--full` just before opening one only repeats the run CI is about to do. A merge that no remote CI
  checks (into a long-lived feature or milestone branch, a release cut by hand) runs with `--full`.
- **No other shortcuts on your own.** Nothing lets you leave out a named step or cut one short
  unless the user approves it: propose it with what it saves and what it risks
  ([offer safe shortcuts](../../../docs/rules/offer-safe-shortcuts.md)). When a step
  fails, the rest still run, so a single run shows every problem.
- **Every step says what happened:** ran in full, ran on the affected part, or skipped and why. The
  verdict line names the mode and its reach, such as `PASS (affected: 6 of 11 packages; integration
  for api, db)` or `PASS (full run)`. A skip never reads as a pass. A dry run (`--dry-run`) prints
  that plan and runs nothing.
- **No cache.** Build and test caches are off, so an old success cannot be replayed as a new one.
- **CI's limits.** Run with the smallest runner's heap cap (`NODE_OPTIONS=--max-old-space-size=…`),
  its core count for parallel tasks and test workers, and its time zone and locale. A build that
  needs more memory than CI has, or a test that only passes with spare cores, fails here first.
  Faster is the owner's choice, never yours: they may run one heavy step with more workers than CI
  has, accepting that it no longer imitates the runner. Do it only for a step remote CI also runs on
  the real runner; where the local check is the only check, keep the runner's limits. Cap the number
  by the machine's cores, for example `min(<the number chosen>, os.availableParallelism())`
  (Node 18.14+; check what it reports on the runner), because CI often runs the same command and an
  uncapped number gave CI's small runner that many workers. One project's integration step went from
  about 600 s to 249 s by running its two packages' suites one after the other with 10 workers, and
  the whole local check from about 14 to 7.6 minutes. Record the choice on the project's "where CI
  runs" page. See
  [Where CI runs](https://github.com/mgionas/ai-dev-guild/blob/main/docs/where-ci-runs.md).
- **A clean environment.** Set `CI=true`; remove local database URLs, tokens and other secrets; make
  sure no watcher, editor or format-on-save hook touches the files while it runs.
- **A log per step, and one verdict.** Logs go to a folder outside the checkout (or a git-ignored
  one). The summary ends with `HEAD <sha> — overall: PASS (<mode>)` or `FAIL (<mode>)`. If that
  line is missing, the run did not finish.
- **A retry only for tests the branch did not touch.** When a step fails solely on test files the
  branch never changed, run just those files once more. If they pass, mark the step
  `PASS-on-retry`, list them as flaky, and send each to a fixer the same day: a flaky test is fixed
  when it shows, not carried as a row or an open task for later (see ["A flaky test carried
  instead of fixed"](https://github.com/mgionas/ai-dev-guild/blob/main/docs/mistakes.md)). The usual fix waits for the control's real state (a find-by
  query, or a wait until the control is enabled), never a longer timeout. If any failing file was
  changed by the branch, retry nothing. Retry nothing either when any other failure is in the log (an
  unhandled error, or a failed package that names no test file), or when the base is HEAD itself.
  Under a monorepo build tool the runner prints each path relative to its package, so retry inside
  that package, and judge "touched" by the path from the repository root; when the package or its
  folder cannot be found, retry nothing.

## Running it

**Step 0: the fast guard tests.** Before the heavy steps, run the project's guard tests (file
guards, the migration-order test, the docs index, the system-map check), which take seconds. If
one fails, stop there and report it, unless the owner asked for a full run: a heavy run on a branch
that already fails a guard only repeats the failure in twenty minutes.

**Parallel branches that add migrations.** When two branches each add a migration, the second
waits for the first to merge, then is renumbered or regenerated on top of it, and the local check
runs on that result. The migration-order test (keys rise with position, each snapshot points at
the one before) belongs in step 0. See the `db-migrations` role.

Run it once, on the final commit of the task, after the fix rounds are over. When several finished
tasks go into one pull request, the check runs on the set's head, and that head is frozen when the
check starts: a task that finishes while it runs joins the next set. Without the freeze, every
newcomer is a new head and the check starts over. One set per pull request stays; if the check
fails, fix it and run the full check again before the pull request. Never run two heavy
suites at once on a shared machine, even in different checkouts: they compete for the same cores,
and a database or container they share turns that into failures. Check what is already running
before you start. If a run is killed with exit code 143, check whether some agent ran `pkill -f`
before you blame the machine's load. A test that times out only on CI is a question about the
machine first: count the processes per core before you raise a timeout. Before you call a test
flaky, rule out two causes that look like one: another process already holding a port the test or
its runner binds (a dev server, another checkout's run), and a hung process from an earlier run
holding a port, a lock or a database.

**One Docker wait per check, not one per package.** If integration suites wait for a quiet Docker
in their global setup, a task runner that starts two packages together makes each wait for the
other's containers, and then for two quiet checks 30 seconds apart. In some runs that was about
150 s of a 717 s step; the waiting depended on timing and did not show in every run. One run with
this change and two others together took 606 s against 598 to 717 s before: no clear saving. The
rule stays: two packages that wait for each other's containers can only lose time. The local check
waits for a quiet Docker once, before its integration step, and turns the per-package wait off for
its children, for example through an environment variable the setup reads. A run of one package by
hand still waits.

**Count test containers by label, never by name or image.** Testcontainers puts the label
`org.testcontainers=true` on every container it starts, so count with
`docker ps --filter label=org.testcontainers=true` (check the label in the installed version).
Docker gives every container without a name a random one, so a random name does not mean a test
container. An image such as the database's may also run in the project's always-on containers, so
a loop that matches it never ends. The reaper (Ryuk) carries the label too and lingers a few
seconds after a run, and a reused container keeps it for ever: leave those out of the count, or
expect the time limit. The machine is quiet when two counts 30 seconds apart are both empty. Give
every wait loop a time limit.

**Name test containers so people can read them.** Start every test container through one helper
that names it `<project>-test-<package>-<file>-<short random suffix>`. The suffix keeps two
worktrees that run the same file apart (six hex characters are enough: a clash fails loudly). The
`-test-` part keeps test containers apart from the
project's always-on ones. The name is for people reading `docker ps`: it does not replace counting
by label. A container started with reuse gets a fixed name with no suffix, because the suffix
changes the reuse match and leaves reused containers piling up unreaped. Take the file name from the
test runner (for example Vitest's current test path), and check that in the installed version.
Global setup has no current test path, so name by package there (or pass the file from the test's
own setup), and reduce the file part to letters, digits, `-`, `_` and `.`, which Docker allows in a
name. Add a guard test that refuses
a test container started outside the helper, and see it fail on a planted file.

**Find the slowest file first.** When a step takes about as long as its slowest file, more workers
and shared setup no longer help: split that file. Measure per file before you choose a speed-up.
The runner's JSON reporter gives each test's time; check in the installed version what a file's
figures cover, since they may start at the first test and leave out imports, `beforeAll` and global
setup. Time setup separately, for example with the runner's own setup and collect timings if it
reports them, or a timestamp at the start and end of the setup. After the change above, the step's
time was set by its slowest file (116 s of 249 s).

**A dependency the build cannot find.** When the frozen install said everything was up to date,
look at that package's folder inside the project before you suspect the code (pnpm:
`node_modules/.pnpm/<name>@<version>/`, matched exactly). An empty or half-written folder survives
a frozen install. Remove only that folder, install again, and check it came back (pnpm: if not,
`pnpm install --frozen-lockfile --force`).

Paste the summary in the report: the mode line, each step's line and the verdict.

**Let the user watch.** Run the check in the background with its output redirected to one fixed
log path (`… > <log path> 2>&1`, or a `latest` link to the newest log), and open one terminal the
user can see that follows it: `tail -n 40 -F <log path>`. `-F` waits for a file that does not exist
yet and keeps up when it is replaced, so one terminal covers every run, including a queue of runs
one after another. Link that terminal in your
reply. Print a `starting <step>` line before each step and `<step>: <result>` after it, so the
step in progress shows, not only the finished ones. Close the terminal when the run is over.

## Setting it up

The ai-dev-guild repository has a starting point in `examples/ci-local`
(<https://github.com/mgionas/ai-dev-guild/tree/main/examples/ci-local>). Copy the folder into your
project as `scripts/ci-local/` (or adjust the first line of `ESCALATE`).

The script is not part of the plugin, and this skill never downloads it. Ask the user to
copy the folder into the project from the release that matches the installed plugin; the steps are
in [Copy a script into your project](https://github.com/mgionas/ai-dev-guild/blob/main/docs/copy-a-script.md#local-ci). Once it is in
the project it is the project's code: read it and review it like any other change before it runs.

- `ci-local.mjs` is the runner: a step list with whole-repository and affected commands, a pure
  `classify()` that decides the scope from the changed files, a check of the build tool's own
  selection, a cleaned environment with the smallest runner's limits, a log per step (its tail is
  printed when the step fails) and the verdict line. Flags: `--full`, `--base <ref>`, `--dry-run`,
  `--out <dir>`, and `--record <file>`, which appends one line per run to the file (use
  `.work/ci-runs.jsonl`; the `flow-stats` skill counts it); an unknown flag is refused, never ignored.
- `ci-local.test.mjs` pins the step list in the test itself and compares it with the workflow file
  the project keeps (the example reads `fixtures/ci.yml`; point it at your own). The workflow
  installs, then calls the script with `--full`, so the list lives in one place. `dry-run.test.mjs`
  runs the script in throwaway repositories and checks what it says.
- Optional, each its own module with its own tests, and off unless a flag turns it on: `--retry`
  (`retry.mjs`) for the flake retry above, and `--probe` (`probe.mjs`), which fails a step that
  leaves the working tree different from before it ran and names the files. A step opts in to the
  retry with a `retry` entry that says how to read the failed files from its log; the retry
  refuses to run when the runner's own count of failures differs from the files it found, and for a log with
  Turborepo's package prefixes the step's `packageCommand` runs once per package. The script
  always works from the repository root, wherever it is started.

Replace the steps with your CI workflow's, point the affected commands at your build tool, and keep
the pinned list in the test in step with them.
