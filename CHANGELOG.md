# Changelog

One entry per change, so each can be taken or left on its own. **(field-tested)** means it ran in a
real project's workflow before it was written here; **(new)** means it has not yet.

Each merged pull request cuts a version: the entry moves from Unreleased to a new heading, and the
tag `vX.Y.Z` marks that version on GitHub. The guards plugin keeps its own version, named under the
heading where it changed.

## Unreleased

## 0.32.0 (2026-12-19)

- The controller checks the whole board at every hand-back. New skill `maxfleet`: read the state from evidence, sort every candidate into ready, design, heavy, owner or blocked, start every ready item at once (design and heavy lanes one at a time, never two writers on the same files, never builder and reviewer of one change), rewrite the fleet board, and report in a few plain lines. `run-task` runs it when lanes are free. (field-tested)
- Guards 0.5.0: `bash-guard` refuses `git add -N` (`--intent-to-add`) and asks before `git add .`, `git add -A` and `git commit -a`, including combined flags (`-An`, `-am`); `git add ./src` passes. Mistake "Intent-to-add on a whole folder". (field-tested)
- Field lessons, each a few lines where it belongs. No merge without a review on file, and a re-check if there were findings (`run-task` checklist; mistake "A branch merged before its review"). Branches that each add a migration: the second waits, is renumbered, and a test keeps the order keys rising (`db-migrations`, `local-ci`). A table of what each role can hand back, from its tools (`review-panel`). A canvas layout for design frames (`design-system`, `design-loop`, the checker's checklist). Long text must not overflow, tested in the longest language and at the narrowest width (`builder`, `design-review`). Where project skills are drafted when their folder is protected (`setup`). Fast guard tests run first (`local-ci`). Size a task in its brief and split near the turn limit (`write-brief`). Ask "what is unique per what" before a table's migration (`run-task`, `ask-dont-invent`). (field-tested)

## 0.31.0 (2026-12-19)

- The roadmap shows what is happening now. Each in-progress milestone carries a live state, `now`: `working` (an agent is on it), `you` (waiting on the owner) or `paused` (nobody on it, nothing asked of the owner), with a one-line `nowNote`. The page gets a "Right now" section of three cards and a pulsing dot, red "!" or pause bars on each tile, each with its words, so colour is never alone. The long headline paragraph is gone. A reopened milestone goes back to in progress. The controller sets `now` at every agent start, hand-back and owner answer; the `status-keeper` checks it against the running agents and open questions. (field-tested)
- Faster strict checks for a set of finished tasks. The set's head is frozen when its strict check starts, so tasks that finish meanwhile join the next set. Builders and fixers run the whole unit step of each package they changed once before hand-back; heavy steps still run once, in the strict check (`heavy-runs-once`, `write-brief`, `fix-round`, `run-task`, `builder`, `fixer`). A flaky test goes to a fixer the day it shows, not onto a carried list: new `docs/mistakes.md` entry. The `local-ci` single retry stays. Guards unchanged. (field-tested)
- The roadmap page is responsive: the Right now cards stay three across down to a phone width, "show all" and the Tasks summary are at least 44px tall on a phone, and the README shows phone-width screenshots on a narrow screen. The `status-keeper` never changes a milestone that waits on you, sets `paused` only when told both the running work and the open questions, and reopens a done milestone only on git evidence. (field-tested)

## 0.30.2 (2026-12-10)

- The plugin directory still found a "download-and-run command" in `local-environment` after 0.30.1. The last code block there copied the proxy's root certificate out of its container just before the steps that trust it. That step is now written in words, with the file's path, and the same goes for the moving steps that copy the old root and compare fingerprints; Node's import flag becomes "the runtime's preload option". Guards unchanged (0.4.1). (field-tested)

## 0.30.1 (2026-12-10)

- For the plugin directory, which refused 0.30.0. The plugin ships no image: the directory cannot read one as code and keeps it only if the live version has it, and no version is live yet, so `icon.png` and the manifest's `icon` field go. The manifest drops `documentationUrl` and `supportUrl`, which the review calls unrecognized, and keeps `privacyPolicyUrl`, a listing field. `local-environment` describes the certificate-trust and removal steps in words, in each system's own tools, instead of showing `sudo`, PowerShell or `caddy trust` commands, and says an agent never runs them. `scripts/check-repo.mjs` now allows only Markdown, the manifest and the licence in `plugin/`. Guards unchanged (0.4.1). (new)

## 0.30.0 (2026-12-04)

- Test speed lessons, measured. `local-ci` names test containers `<project>-test-<package>-<file>-<suffix>` through one helper with a guard test, and says to find the slowest file first, since a step bounded by it gains nothing from more workers. More workers than CI has is the owner's choice, capped by the machine's cores and written on the "where CI runs" page; `know-where-ci-runs` carries the rule. A faster step runs only where remote CI still runs it on the real runner. `local-ci` also corrects the 0.29.0 claim about the Docker wait: it happened in some runs, depended on timing, and one run with three changes together gave no clear saving. The rule stays. Guards unchanged (0.4.1). (field-tested)

## 0.29.0 (2026-12-04)

- Field lessons from heavy local runs. `local-ci` waits for a quiet Docker once, before the integration step, not once per package, counts test containers by their Testcontainers label instead of by name or image, and lets edits to script folders run the scripts' own tests, from an explicit list, instead of the full run. `local-environment` keeps the Next.js dev server out of the Turborepo cache. `run-task` removes merged worktrees at once, never unmerged or uncommitted work, and keeps agents' logs and build output in the task's folder for the controller to delete; the brief template carries the rule. `docs/mistakes.md` gains a timed-out scan that keeps running, and the library rule covers shared link components. Small 0.28.0 carry-overs closed. Guards unchanged (0.4.1). (field-tested)

## 0.28.0 (2026-12-04)

- Use the framework's own features before writing your own. One project had over 150 plain internal links and tabs with no shared layout, so every tab change reloaded the page and reset scroll and focus. Nothing in the loop caught it. The rule "Use a library before writing one" now covers the framework too (Next.js as an example), with a guard-test recipe that starts from the framework's own lint rule. The `builder` states any hand-made copy, the `fixer` keeps the framework's features, the `qa-tester` asks the question on a panel, and the `architect` joins when a change adds a route, layout or navigation. `design-review` adds a click-through with a reload marker, and the `design-checker` reads its notes. New `docs/mistakes.md` entry. Guards unchanged (0.4.1). (field-tested)

## 0.27.1 (2026-12-02)

- The controller decides on leftover processes itself. In use, the `orphan-check` hook's message ("tell the person") led a controller to ask the owner what to do with dev and screenshot servers its agents had left. `run-task` now has a "Leftover processes" section and a checklist line: after every hand-back, every agent the owner stops and every heavy run, the controller lists parentless processes from the project and its worktrees, stops those it or its agents started that no live agent still uses, leaves what it did not start, and tells the owner in one line afterwards. It never asks and never defers to another agent. The hook's message now puts that decision before its `kill` line, fits a subagent too ("in your hand-back"), and stays a backstop. The guards still ask before a `kill` by number, so the controller stops all leftovers in one `kill`. Guards 0.4.1. (field-tested)

## 0.27.0 (2026-12-02)

- A guard for test workers left running after an agent stops. When an agent's run is cut short (a Bash timeout, a stopped agent), test-runner workers can lose their parent and keep a core busy for hours; eleven Vitest workers ran at full CPU for about ten hours in one project. The guards plugin's new `orphan-check` hook runs on `Stop` and `SubagentStop`, finds Node processes whose parent is gone (pid 1, or `systemd --user` on a Linux desktop) and whose command line or working folder is inside the project, and refuses the stop once with their pids, so the agent stops each by number. A subagent in a worktree answers only for that worktree. It stops nothing itself, and says nothing where `ps` is missing. The house rules in `run-task`, `write-brief`, its brief template and the `builder` and `fixer` agents add: before you hand back, check every process you started has stopped. `docs/mistakes.md`: a new entry, "Test workers left running after an agent stops". Guards 0.4.0. (field-tested)

## 0.26.1 (2026-11-30)

- `design-system/tools.md`: Sketch scripts find the document by id, never with `getSelectedDocument()`, because the file in front changed in the middle of a run and a script could read or change another project's file. A missing document stops the script like a missing frame, and a new trap says how to get the id. A second new trap: we found no way to reorder pages from a script, so the owner sets the page order by hand; and layers are compared by `.id`, never by reference, since two accesses to one layer are never `===`. Two audits, written in general form from scripts proven on real frames, replace the untested one: a structure audit and a geometry audit for toolbars and tab bars, both read-only, each with a config block for the project's own values. Guards unchanged (0.3.2). (new)

## 0.26.0 (2026-11-30)

- A design loop for work in a design tool such as Sketch or Figma, mirroring the build loop. The `designer` now draws and writes specs only and never calls its own work ready; two new roles join it: `design-checker` (opus) checks design-tool frames and built-screen screenshots and reports only, "Ready" with zero blocking findings, and `copywriter` (sonnet) writes the words on screens from the glossary and never changes layout. New skill `design-system`: the method (in `SKILL.md`), the project files that hold a project's own rules and taste, the checker's `checklist.md`, and `tools.md` with Sketch's traps (Figma notes later). New skill `design-loop`: designer, copywriter, design-checker, one fix round by a fresh designer, one confirm re-check, then the owner. `design-review` and `review-panel` now hand screens to the `design-checker`, the checklist adds entry points, and the screenshot rule is now titled "Nobody sees a screen before the design-checker has seen its screenshots". `docs/mistakes.md`: five new entries, "A designer reviewed its own frames" and a new "In the designs" group. Projects with their own copy of `designer` are unaffected until they update it. 23 roles, 23 skills. Guards unchanged (0.3.2). (field-tested)

## 0.25.4 (2026-11-23)

- For the plugin directory's policy review: `local-environment` no longer shows `curl` commands. After a proxy reload or move, the checks open each host in a browser, and the move compares the root in the browser's certificate details with `old-root.crt` by fingerprint. The manifest keeps `documentationUrl`, `supportUrl`, `privacyPolicyUrl` and `icon`: they are listing fields the directory reads, and the pinned validator passes them. Guards unchanged (0.3.2). (new)

## 0.25.3 (2026-11-22)

- Public API text states rules in words. `examples/skills/new-endpoint`: every summary and description in the generated document, field descriptions included, is public text and never points at internal work (no decision or review id, section sign, repository path, "design", "plan", "spec", "roadmap" or "task N"); a link to public user documentation is fine, and code comments may still cite decisions. The guard test sketch scans the rendered document for such pointers. `docs/mistakes.md`: a new entry, "Internal references in public API text". Guards unchanged (0.3.2). (field-tested)

## 0.25.2 (2026-11-22)

- `examples/skills/new-endpoint`: the guard test can also check the group order, when each group names its glossary chapter; only the choice of term stays with the reviewer. `docs/mistakes.md`: the index now links "A merge step that carried on". Guards unchanged (0.3.2). (field-tested)

## 0.25.1 (2026-11-22)

- `examples/skills/new-endpoint`: two steps: the API reference (one tag per operation, named with the glossary's term and set in the operation's own contract file; tags in groups that follow the glossary's chapter order; short imperative summaries, from the first route) and a guard test that enforces what a machine can check, with a sketch. `docs/mistakes.md`: a new entry, "A deferred part of a copied pattern": a part of a copied pattern that is put off becomes a task with its trigger, and the pattern's check comes with it. Guards unchanged (0.3.2). (field-tested)

## 0.25.0 (2026-11-22)

- New skill, `empathy-map`: a product coach for using your own product on one real customer task. It asks one short question at a time (what you did, said, thought and felt, and where clarity, trust or ease broke down) and ends with an empathy map table, the top friction point, one fix to test and how to check it before building. A fix that touches high-stakes logic, security, legal text or a business rule goes to the product owner as a question. 21 skills. Guards unchanged (0.3.2). (field-tested)

## 0.24.2 (2026-11-22)

- New rule, `docs/rules/offer-safe-shortcuts.md`: when a step clearly costs more than it protects, the agent proposes a shortcut with what it saves, what it risks, the condition that makes it safe, and a recommendation, and the human decides. An agent never skips a step on its own. High-stakes logic, security, personal data, migrations and the owner's documents keep their full process, but the human still hears what it costs. `decision-batch` collects these proposals with the other questions, and `local-ci`'s "no other shortcuts" now reads "none on your own". Guards unchanged (0.3.2). (field-tested)

## 0.24.1 (2026-11-22)

- `local-ci`: let the user watch a run. The check writes to one fixed log path, one terminal the owner can see follows it with `tail -F`, and a `starting <step>` line shows the step in progress (the `examples/ci-local` script now prints it). When a build cannot find a declared dependency after a frozen install said up to date, check that package's folder inside the project before suspecting the code: an empty folder survives a frozen install, so remove only that folder, reinstall and check it came back. Guards unchanged (0.3.2). (field-tested)

## 0.24.0 (2026-11-22)

- The guild reads as a general agent workflow, not one project's notes. "Assume no country" is no longer always on: it left the builder, the `AGENTS.md` template and the README's table, and is now an optional rule (`docs/rules/international-by-default.md`) that `setup` adds when the product will serve more than one country, currency or language. `money-specialist` and `i18n` moved to `examples/agents/` as copy-in roles (projects that relied on them copy `examples/agents/…` into `.claude/agents/`), so the plugin has 21 roles. In `review-panel`, "money" became "high-stakes logic" (money, access control, data that cannot be recovered), reviewed by a human expert plus the security reviewer for access, and the same rename runs through the other rules and skills that named money as a model or reviewer category; "product, money and legal" became "product, business and legal". The README's "No country assumed" row is gone, and `domain-guardian` checks for a built-in local convention only where the project's rules say it serves more than one place. The long text on sharing one machine moved from `local-ci` and `docs/where-ci-runs.md` to its own page, `docs/several-agents-one-machine.md`, and project anecdotes in the rules were cut to a sentence. Guards unchanged (0.3.2). (new)

## 0.23.8 (2026-11-22)

- A shorter README: pictures first, about 650 visible words instead of about 2,150, a who-does-what diagram and an install diagram, and the full role, skill and hook lists in collapsed sections. The living pages' longer explanation moved unchanged to `docs/living-pages.md`. Guards unchanged (0.3.2). (new)

## 0.23.7 (2026-11-22)

- CI lessons from two projects' self-hosted runners. `docs/where-ci-runs.md`: set the heap cap in CI on every heavy step, not only locally (a typecheck ran out of memory on every full run once an 8 GB runner joined); checks on pull requests into every long-lived branch; with runners of different strength, a label sends the heavy jobs to the strong ones, at the cost of queueing when they are all off; a job queued for hours that fails at checkout is re-run before it is debugged. `local-ci`: the runner's worker process, matched by name, and a pause file are busy signals; files that only grow at the bottom keep both sides, the base branch's first, and numbered entries are renumbered; a merge commit through a typed lint hook is built first, and the hook is never skipped. `run-task`: a new worktree installs with the lock file frozen and install scripts off, so an on-demand install cannot re-point the shared git hook. Guards unchanged (0.3.2). (field-tested)

## 0.23.6 (2026-11-21)

- A strict content security policy is loosened only for the dev server (`local-environment`, item 9 and "What not to do"): only the directives a dev overlay needs, only when the mode the framework's dev command sets is exactly development, decided on the server and failing closed on any other value, and with the nonce dropped from the loosened directive, since browsers ignore `'unsafe-inline'` beside a nonce. Where a development build calls `eval()`, the script directive gains `'unsafe-eval'` and keeps its nonce, which does not cancel it. Staging and production run a production build, so the loosening cannot reach them. Guards unchanged (0.3.2). (field-tested)

## 0.23.5 (2026-11-21)

- Self-hosted runners go on another machine than the one agents work on: one project lost a day to load-only failures with its runners beside its local checks, and after the move pushes and merges no longer loaded the working machine (`docs/where-ci-runs.md`). Stopping a runner mid-job ends that job unfinished, so check that it is not busy first (the GitHub command needs admin access) and re-run what it held. The CI environment template names each runner's machine, and the busy check in `local-ci` points at it, so sessions stop waiting for runs on another machine. Guards unchanged (0.3.2). (field-tested)

## 0.23.4 (2026-11-21)

- A comment check that reads only added lines needs the base it compares with: in CI, fetch the main branch's history (`fetch-depth: 0` on GitHub's checkout) and fail the step when git cannot find the base; a check that ignores git's failure gets no lines and passes having read nothing (`docs/rules/comments-explain-why.md`). Where the migration tool runs each file in one transaction, PostgreSQL refuses `CREATE INDEX CONCURRENTLY`, so the expand-only check refuses it and passes an index on an existing table only with a `-- reviewed:` reason (`db-migrations` agent and role page). Both come from a real project's plan for adopting 0.23. Guards unchanged (0.3.2). (field-tested: the shallow checkout; the transaction rule is new)

## 0.23.3 (2026-11-21)

- A failed merge step runs `git merge --abort` only when branches share one checkout (`local-ci`, `docs/mistakes.md`). With one worktree per branch, the step stops and leaves the conflict in place for someone to resolve, so it stays visible. A real project pointed out that 0.23.2 asked for the abort in every case. Guards unchanged (0.3.2). (field-tested)

## 0.23.2 (2026-11-21)

- Two lessons from a real project's automated CI queue. A step that merges the main branch into a branch reads the merge's exit code and, when it fails, lists the unmerged files, aborts the merge and stops; the queue that carried on ran the build and the full suite over conflict markers (`local-ci`, `docs/mistakes.md` "A merge step that carried on"). On a machine with a self-hosted runner, the busy check counts queued runs as well as runs in progress, and a session waiting for the machine also holds any push that starts remote CI there, a merge into main included (`local-ci`, `docs/rules/heavy-runs-once.md`). Guards unchanged (0.3.2). (field-tested)

## 0.23.1 (2026-11-21)

- The expand-only migration check (`db-migrations`) now lists the statements that only add (new tables, types, views and functions; indexes, triggers and policies on a new table; concurrent indexes and nullable or constant-default columns on an existing one; grants; comments; plain seed inserts), so refusing unknown statements does not flag ordinary migrations. It also refuses `CREATE OR REPLACE` of a function or view, `REVOKE`, `DROP POLICY`, and dynamic SQL (`DO` blocks, `EXECUTE` in a function) without a reviewed reason, which the check prints. It judges each action of an `ALTER TABLE` and strips comments and strings first. A real project found that the 0.23.0 wording, read literally, would refuse its policies, grants and functions. The comment check (`docs/rules/comments-explain-why.md`) may be a per-file ratchet, or check only added lines, so it can start before old references are cleaned; the rule says which forms it catches, and a ratchet follows renames. Guards unchanged (0.3.2). (field-tested: the false alarms and the ratchet; the additive list is new)

## 0.23.0 (2026-11-21)

- Lessons from a real project's architecture review, where a sound structure still felt too heavy to read. Comments never name a plan task, fix round or owner's answer, and the project adds a check that refuses new ones (the guild ships none; the `architect` proposes it) (`docs/rules/comments-explain-why.md`, the setup template, `docs-keeper`). A new rule, "Folder guides hold current rules" (`docs/rules/guides-hold-current-rules.md`): history goes to a history file or the plan, deploy notes beside their migration, and a guide past about 600 lines is read again, as a prompt, not a limit (`docs-keeper`). `db-migrations` defines the expand-only check a project adds: it refuses drops, renames, type changes, new `NOT NULL` and new constraints on existing tables, and any statement it does not recognise, unless a `-- completes: <file>` line names an earlier migration that exists. The `architect` flags central files every feature must edit, and measures before proposing a restructure, then ranks five to ten changes for the owner. `docs/mistakes.md` gains "History where the reason should be". Guards unchanged (0.3.2). (field-tested: the measurements and the findings; the checks are new)

## 0.22.0 (2026-11-21)

- The `local-environment` skill gains "Several projects on one machine". Only one proxy can hold ports 80 and 443, so when a second project arrives, the proxy and the ports registry move into a small folder that belongs to no project. It holds one proxy, the owner's main config with the answer for unknown hosts, one sites file per project, and one registry with a range per project. Every upstream is a host port, never a container name, so one project being down never stops the proxy. A project's agent edits only its own sites file and rows. Every edit is checked: own hosts only, no host in two files, validate in a throwaway container, then reload, never restart. Agents never stop the shared proxy or start a second one. On Linux, where the gateway does not reach loopback-only ports, the proxy runs on the host network instead. The move merges every project's ports first, copies one project's certificate authority into an empty volume, compares the root's fingerprint before and after, and keeps the old volume and service for rollback until every address is checked. `templates.md` adds the shared compose file, main config, a sites file, and the validate, reload and copy commands. The stack-advisor points to it. Guards unchanged (0.3.2). (new: agreed by two real projects and checked on a Caddy container: duplicate hosts refuse the config, and a failed reload keeps the old one serving. The move itself has not run yet)

## 0.21.0 (2026-11-21)

- The `local-environment` skill now covers local telemetry and fake message providers. It advises one telemetry stack per project, never one shared between projects. Tracing starts only when the OTLP endpoint is set, every span carries the environment, and data is scrubbed in the app before export. Logs go out as JSON lines, through a forwarder with a bounded queue. Dashboards are kept in the repository, mounted read-only with browser edits off. Edited dashboard files reload within seconds, while a changed provider file needs a recreate, which wipes the data when there is no volume (checked on the container: an edited title showed within 25 seconds). Every outside provider that messages a person has a fake chosen by configuration, writing a delivery log, plus a fixed sign-in code in development only. A boot check in every process refuses either one outside development, treats an unknown environment as not development, and stops on an unknown provider name instead of falling back to the fake. The OTLP ports are placeholders, so two projects can run their stacks side by side. `templates.md` adds the dashboard provider, its mounts (with the image's provider path, checked on 0.41.0), the telemetry variables and the guard. The troubleshooting list gains three proxy and dashboard cases. Guards unchanged (0.3.2). (field-tested: telemetry, dashboards and the guard come from a real project's setup; the template is new)

## 0.20.1 (2026-11-21)

- The wait for a quiet machine no longer deadlocks with other waiters (`local-ci`, `docs/rules/heavy-runs-once.md`, `run-task`): a test tool is matched by the program that runs it (or by the containers it starts), never by a command line alone, because every other agent's `wait && run` shell names the tool too and two waiters each saw the other as busy. Several heavy runs go in one queue the controller runs one after another, because waiters released together start together. `docs/mistakes.md`, "A wait that waits on itself", gains the case. Guards unchanged (0.3.2). (field-tested: the deadlock and the program-name match; the queue is new)

## 0.20.0 (2026-11-21)

- New role, `status-keeper` (`plugin/agents/status-keeper.md`, `docs/roles/status-keeper.md`): it checks the roadmap and its published page against git after every merge and agent hand-back, and once a day on a schedule. A step whose pull request is merged, or whose branch is already in the main branch, becomes done; a step at building, review or fixing, not merged, with no commit for 2 days, which the controller does not name as running, becomes `paused` (a new roadmap stage; `waiting` on the page), and a scheduled run with no list of running work only reports it; an item whose steps are all done becomes done; every milestone's status and count is checked against its items, and a parent with no children is never marked done; a sentence git contradicts is replaced; a merge with no QA board entry is reported. It changes a status only with evidence, never deletes or rewrites notes, never marks the owner's step done without proof, and reports each change as "from → to, evidence". The `progress-boards`, `roadmap` and `run-task` skills and `docs/rules/progress-boards.md` call it, and say that a parent status the page stores on its own is worked out from its children or checked. Guards unchanged (0.3.2). (new)

## 0.19.0 (2026-11-21)

- New rule, "Failures in full, passes as a count" (`docs/rules/quiet-test-output.md`): agents run tests with the runner's own quiet output, read each failure in full and the passing tests as a count (test files and tests, where zero, a missing count or an unexplained drop is a failure), still see standard error, warnings and unhandled errors in full, list mutation survivors in full, paste the exit code and the log's path, prove once per runner that a passing test's error output still shows, keep the full log in a file, and never hide a failing exit code behind a pipe. The `builder`, `fixer` and `qa-tester` roles, the `write-brief` template, `token-review` and the `token-optimizer` follow. It should save input tokens on every test run; not yet measured. Guards unchanged (0.3.2). (new)

## 0.18.0 (2026-11-20)

- Lessons from a real project's workflow, each where it applies. Fixers run the guard tests every round as well as the covering tests, and the findings file names them (`fixer`, `fix-round`). Builders and fixers stop and report when a hook refuses (roles and their pages), instead of taking the alternative the refusal suggests. The `security-reviewer` checks a cap on requests in flight, statement timeouts shorter than the connection wait, and one person setting off two limits at once. A wait-until-quiet loop runs as its own command and counts only named busy signals, with two quiet checks and a time limit; a port clash or a hung process is ruled out before a test is called flaky (`local-ci`, `docs/rules/heavy-runs-once.md`). A branch too big for one reviewer is reviewed by area, and a reviewer may be resumed for its own confirm-only re-check (`review-panel`, `fix-round`). Pull requests that change the lockfile merge one at a time (`run-task`). `docs/mistakes.md` gains "A wait that waits on itself" and a connection-dependent count. Guards unchanged (0.3.2). (field-tested)

## 0.17.2 (2026-11-16)

- The skills that need a script (`local-ci`, `system-map`, `flow-stats`) no longer carry a download command: they ask the user to copy the folder from the matching release tag, following the new `docs/copy-a-script.md`, and never download it themselves. The plugin README says so under "What it runs, sends and fetches". The plugin directory had flagged the commands as download-and-run. `setup` step 8 and `docs/troubleshooting.md` follow. Guards unchanged (0.3.2). (new)

## 0.17.1 (2026-11-15)

- CI validates the marketplace and both plugins with `claude plugin validate --strict`, the first check the plugin directory runs, using a pinned Claude Code version; `CONTRIBUTING.md` gives the same command. The plugin gets its directory listing name, "AI Dev Guild", and a new icon in place of the unused old one (`plugin/.claude-plugin/icon.png`); the install name `ai-dev-guild` is unchanged. `scripts/check-repo.mjs` now checks that a manifest's `icon` is a real file, because the validator passes a missing one. Guards unchanged (0.3.2). (new)

## 0.17.0 (2026-11-15)

- Releases and onboarding: this changelog is cut into versions (each merged pull request cuts one, tagged `vX.Y.Z`), `CONTRIBUTING.md` has the release steps, and the skills that need a script (`local-ci`, `flow-stats`, `system-map`) give one command that copies the example folder from the tag matching the installed plugin; `setup` offers the local CI runner when a project has CI and no local check; new pages `docs/upgrade-and-remove.md` (check the version, update, remove what `setup` wrote) and `docs/troubleshooting.md`, linked from the README and `docs/install.md`. (new)

## 0.16.0 (2026-11-15)

*Guards 0.3.2 shipped in this version; the first entry is theirs. The checks and CI entry did not change the plugin version, so it sits under the tag it first appears in.*

- Guards 0.3.2: gaps found in review. `git commit --no-verif` and every other abbreviation of `--no-verify` git accepts for `commit`, `push`, `merge`, `am` and `rebase` is refused (checked against git, and from `--no-v` up whatever the version), and so is `core.hooksPath` set by `git config` (unsetting or reading it passes, judged by the word after `config`, so `git config core.hooksPath get` is refused), `--config-env`, `GIT_CONFIG_KEY_<n>` or `GIT_CONFIG_PARAMETERS`. Asked about, not refused: deleting, moving, writing or re-moding a file under `.git/hooks/`, `.husky/` or `.lefthook/` or `lefthook.yml` / `.pre-commit-config.yaml` (also a Write or Edit to one); `git commit` or `git push` with pre-commit's `SKIP=` set; and a variable set to a secret file name that a later command or a nested shell expands (`F=.env; cat $F`, `F=.env bash -c 'cat $F'`). The same question for `.git/config` and `.git/config.worktree` (also a Write or Edit), `lefthook uninstall`, `pre-commit uninstall`, and `perl -pi` or `ruby -pi` on a hook file. `node -e`, `python3 -c`, `ruby -e`, `perl -e`, `php -r`, `bun -e` and `deno eval` one-liners, and a heredoc or here-string fed to an interpreter, that name a secret file are refused; so is `node --env-file=.env -p process.env` (asked about when the code does not mention `env`). On Node older than 22.5 (or 20.19) the edit and shell hooks refuse every call with a message naming the version needed, where before they died while loading and let the call through; `guard-paths` also refuses when it fails while judging. The guards' README lists what they cannot see. (new)

- CI catches the drift a review found by hand: `check-repo` also checks that role and skill counts, lists and badges match the folders, frontmatter names match file names, every agent has a role document with the same model, `#anchor` links point at a real heading and "in this skill's folder" names a real file; a new `check-pages` parses every page template's data and scripts and runs each script once against a small DOM stand-in with example data, and checks the `<` escape text is still there; all of it runs on Ubuntu and macOS with Node 22 and 24, with the actions pinned to commits. (new)

- Coherence pass: `run-task` starts with a task branch named in the brief and defines the merge (a pull request, or a local merge with no remote); builders and fixers carry the claim-and-evidence rules in their own files instead of calling a skill they cannot run; one severity scale (critical, high, medium, low) in every role and skill, and `flow-stats` reads the old words; `setup` writes a `## Pages` list that `run-task` follows; one combined reviewer only for docs-only changes; the roadmap page accepts `merged` as a stage; counts, links and CI steps in the READMEs match the repository. (new)

## 0.15.0 (2026-11-15)

- `flow-stats` skill and page: a script counts the records the loop already writes (task days, findings, fix rounds, local CI runs, questions to the owner, tokens) and a living page shows them, with at most three suggestions tied to the guild's own rules when a measure passes its threshold; templates and skills now state the record conventions it reads, and `local-ci` gains `--record`. (new)

## 0.14.0 (2026-11-15)

*Guards 0.3.1 shipped in this version; its entry is the third one below. It and the two README entries did not change the plugin version, so they sit under the nearest one.*

- README: screenshots of the five living pages (light and dark, example data), a paragraph on why the
  system map matters when agents change code often, and a "What the loop catches" figure: average rates from
  reviewed tasks. (field-tested)

- README: a "Living pages" section says what the roadmap, QA board, analysis page, project map and system map are, why the guild keeps them, how they work (artifacts or embedded rows) and how they help, a "Plain reports" section explains `plain-report` with a before and after, two rows join the "What changes" table, and each new section has a diagram. (field-tested)

- Guards 0.3.1: three gaps closed. `source` and `.` of `/dev/stdin`, `-` or a `<(…)`, and a shell given
  `<(…)` as its script, are asked about; `$'…'` escapes (`\x65`, octal, `\u`, `\U`, `\cX`, `\e` and the rest)
  are decoded before any rule judges the word, so `cat $'.\x65nv'` is refused; and a shell that reads an
  unquoted heredoc whose body expands something (`$name`, `$(…)`, backticks) is asked about. Their
  bypasses are closed too: a redirect before the file (`source 2>/dev/null <(…)`), another descriptor
  (`/dev/fd/3`), other spellings of stdin (`//dev/stdin`, `/proc/$$/fd/0`, `bash < /dev/stdin`) and zsh's
  `=(…)` are asked about; a heredoc delimiter written `$'A'` or `$"A"` no longer hides the commands after
  it; `$"…"` reads as a double-quoted string; and quoted or backslashed command names and options
  (`'pkill' -f x`, `git commit "--no-verify"`, `HUSKY='0' git commit`) are refused like the plain ones, as
  is `tee >(cat) .env`. Writes through `&>`, `>&` and `>|` to a protected path are refused, a
  redirect before the command name no longer hides it (`2>/dev/null pkill -f x`), and a job kill with a
  redirect (`kill %1 2>/dev/null`) is no longer asked about. (new)

- One house design for every published page: new `progress-boards/page-design.md` (tokens for both
  themes, fonts, status colours, components, layout and the rules), pointed to from the roadmap,
  progress-boards, analysis-page, project-map and system-map skills, the designer and `setup`, which
  asks whether a project's pages use the house look or its own brand. The QA board and the project
  map templates are restyled to it (CSS and fonts only; the markup and scripts do not change). (field-tested)

## 0.13.0 (2026-11-15)

- New `plain-report` skill: an agent cleans up the prose it is about to hand to a human reader (a report,
  a pull request body, a summary of a review, a hand-back) so the wording is plain and no claim says more
  than its evidence. The builder, the fixer, the report template and `run-task` point to it.
  (field-tested)

## 0.12.0 (2026-11-15)

- New `analysis-page` skill: when the owner must decide something that rests on facts, the controller
  asks what the decision is and what the page must show, then publishes a page where every figure is
  tagged sourced, assumption or gap, sources are numbered at the end, and each recommendation is
  marked "for you to decide". The owner's answer is written back onto the page with its date. The
  `setup` skill asks which living pages a project wants. (field-tested)

- Questions to the owner: agents ask as soon as a product detail is unclear, not only in the sweep
  before a build. Each question is multiple choice with the recommended option first and marked, and
  stands on its own, since the owner may see only the question dialog. The `decision-batch` skill,
  its template and the `ask-dont-invent` rule say so. (field-tested)

- The `local-ci` skill says to tell the other agent sessions before a heavy run and to wait for the
  "done" of any that is running its own, checked right before each run. (field-tested)

- `where-ci-runs` says that when merges to the main branch land close together, a cancelling group
  can cancel the older run and let the newer one cover both: report it as cancelled, not failed, and
  read the newer run. (field-tested)

- The `local-environment` skill advises that a long-running dev supervisor print its own commit when
  it starts, or restart when its own files change, since it reloads its children and not itself.
  (field-tested)

- The `local-environment` skill says the page on running end-to-end tests lists every switch those
  tests need that is off by default. (field-tested)

- The `fix-round` skill sends mutation survivors in access or permission code to the
  `security-reviewer` before any fix, and the report records each one's class: real gap, equivalent
  mutant, or blocked by a database constraint. (field-tested)

- A research section for briefs, `write-brief/research-template.md`: the URL each number came from
  beside it, "not found" instead of a guess, and a result that labels each figure as sourced, an
  assumption or a gap. (field-tested)

- The `local-environment` skill says to name what a database reset wipes, including hand-made data,
  before asking the owner for one, and to remind them afterwards what to recreate. (field-tested)

## 0.11.0 (2026-11-14)

- The `local-ci` skill counts the runs one change gets: it lists the places the suite runs (git hooks,
  the local check, remote CI on the pull request, remote CI on main), keeps git hooks to fast checks,
  and says to check for other runs on the machine (CI too, when it runs there) before starting a
  heavy one. The rule and the matching mistake entry say the same. (field-tested)

## 0.10.0 (2026-11-12)

- A `local-environment` skill that advises, and never requires, how a project's local setup could be
  written down: its own named Docker Compose group (explicit names, loopback-only ports), local
  HTTPS on a `.test` domain with the certificate-trust step per operating system, one ports
  registry, a wiki and a generated API reference. It ships a compose file, proxy config, ports
  table and hosts block as templates, and `setup` offers it when a project has no written local
  setup. (field-tested)

## 0.9.0 (2026-11-12)

- The designer, builder and `research-review` carry more of the practice they were thin on:
  the designer counts clicks per task, keeps one filled button per view, gives each row and control
  an anatomy and reviews screenshots against stated criteria; the builder builds every state the
  spec names, checks accessibility, comments why, keeps feature folders and runs the system-map
  check; `research-review` ends in a checklist of the findings that keep recurring. A `new-module`
  example joins the four beside it. The role pages say the same. (field-tested)

## 0.8.0 (2026-11-12)

- A system map starter in `examples/system-map/`: the `docs/system-map/` layout (areas, one
  features file per area, a baseline of undescribed items that only shrinks), a small checker that
  refuses an API operation, screen or table no feature claims, and three readers that take those
  facts from an OpenAPI document, route files and SQL migrations, each refusing an input it cannot
  read instead of skipping it. The `system-map` skill now ships its page as a template in the same
  two modes as the roadmap, and `project-map` says it is the lighter version. The starter's one
  dependency is `yaml`, pinned. (field-tested)

- The local CI example is rebuilt with tests: one tested function decides what a change reaches, an
  empty selection is never read as a pass, renames count on both sides, the build tool's own
  selection is checked against the script's, a failing step prints its log tail, and test workers
  are capped at the CI runner's cores. A flaky-test retry and a "did a step change the files" probe
  come as optional parts. CI now runs the example tests. (field-tested)

## 0.7.0 (2026-11-12)

- The roadmap, the QA board and the project map ship as page templates, so every project gets the
  same pages instead of a sentence describing one. Each page reads its rows from the artifact
  database when the view can run it, or from a JSON block in the page when it is a plain file; the
  QA board records results only in the first case and shows read-only controls in the second. The
  skills carry the data shape for each page and the capabilities to declare when publishing, and
  the project map template now starts at `<title>` like an artifact, with dark-mode tokens that
  follow a theme setting. (field-tested)

## 0.6.0 (2026-11-11)

*The guard entry below is Guards 0.3.0. It came in after this version and before 0.7.0 without a new plugin version, so it sits under the nearest one.*

- The loop follows the project, not one habit: `setup` asks "squash follow-ups, or fix forward?"
  and writes the answer under a "History" heading in `AGENTS.md` (default: fix forward); skills and
  roles follow it. `qa-tester` has a panel mode that edits nothing and reports each missing test as
  a finding, so it cannot change the head the others review. `run-task` gains a controller
  checklist and a fallback when `ai-dev-guild:<role>` agent types are not loaded (a general-purpose
  agent with the role's tools as a hard rule). Briefs gain "Choices already made (do not reopen)".
  (field-tested)

- The guard hooks ask before a `kill` and refuse secret files from the shell: any kill but the
  agent's own job (`kill %1`, `kill $!`) gets the "ask" answer, because one command does not say
  which processes this agent started (a pattern kill is still refused, and its message no longer
  suggests `kill <pid>`). A command naming `.env` or `.env.*` (not a name ending in `.example`,
  `.sample` or `.template`) is refused from the shell unless it is one of the few that do not read
  it (`ls`, `rm`, `source .env`, …), and from the Read and Grep tools, a side door the settings'
  deny rules left open. Every rule also looks inside `bash -c`, `eval` and wrappers such as
  `sudo -u`, and a command the hook cannot read is refused instead of let through. (field-tested)

## 0.5.0 (2026-11-11)

- A new project loads and runs on its first day: `setup` writes the permission rules (deny reads of
  `.env` files, ask before `git push` and `gh pr merge`, allow edits under `.work/` so reports can
  be written), offers to git-ignore `.claude/worktrees/`, proves the guard hooks run with a harmless
  pattern-kill probe, and ends by telling you to start a new session, since plugins, agents, skills,
  rules and hooks load only at session start. A builder whose report write is refused hands the
  report back instead. (field-tested)

## 0.4.1 (2026-11-09)

- Narrowed checks fail closed: a changed file outside the packages that nobody has classified runs
  everything; files read across package lines are declared as inputs of the task that reads them,
  in the build tool's config, with a guard test; suites that scan every package declare it; the
  build tool's own selection is checked before it is trusted; the verdict names its reach; the
  example runner gains `--dry-run`, an INERT list and lockfile diffs that external diff tools
  cannot change. Mistake "A hand-kept list of what reads what". (field-tested)

## 0.4.0 (2026-11-09)

- Know where CI runs: a guide (`docs/where-ci-runs.md`) on how CI differs from a developer machine
  (heap and workers sized from the machine, parallel levels that multiply, local state that hides
  missing setup, case-sensitive file systems, time zone and processor, unreached steps, hidden
  progress), every-workflow basics and self-hosted runner traps, security first. A page template in
  the `local-ci` skill, filled by `setup` and linked from briefs; the local check and its example
  runner imitate CI's heap, cores, time zone and locale. Rule "Know where CI runs"; mistakes "CI is
  a smaller machine" and "Raising a timeout to hide a starved machine"; "A check that never runs"
  now covers CI steps nobody reaches. (field-tested)

## 0.3.0 (2026-11-09)

- Heavy checks run only where the change reaches: the `local-ci` skill and its example runner run
  the affected steps from the merge base by default, using the build tool's own detection; they
  escalate to the full suite for CI files, the check itself, root config, a lockfile change that
  alters lines, an unknown base, or `--full` where no remote CI follows; every step reports ran,
  skipped (why) or escalated. Briefs and reports name the heavy steps and why; never two heavy
  runs at once on a shared machine. New mistake: "Testing everything for a change that reaches
  nothing". (field-tested)

## 0.2.0 (2026-11-08)

*The plugin was split in two in this version. Guards 0.2.0 is the first version of the guards plugin. The last two entries did not change the plugin version, so they sit here as the nearest one.*

- Split for the Claude plugin directory: the main plugin (`plugin/`) is roles and skills in Markdown
  only (the project-map page template is now a code block in `map-template.md`), with no hooks or
  scripts; the guard hooks are a separate optional plugin,
  `ai-dev-guild-guards` (`guards/`), in the same marketplace. Install with
  `/plugin install ai-dev-guild-guards@ai-dev-guild`. (new)

- Directory fixes: a square icon, hooks written as `node` plus the script path, every frontmatter
  text value quoted, and the copy instructions no longer chain a download into a copy. (new)

- Listing links for the directory: support (GitHub issues), documentation, and a privacy note
  (`PRIVACY.md`: the plugin collects and sends nothing). (new)

- Repository guards: CI on every pull request (`scripts/check-repo.mjs` keeps the listed plugin
  Markdown-only, files under 256 KiB, frontmatter quoted and links whole; the hook tests), a
  CODEOWNERS file, and a protected `main` that needs the maintainer's approval. (new)

## 0.1.0 (2026-11-08)

*The first seven entries below were written on the same day, before the split into two plugins, so they sit under 0.1.0.*

- README: the "How it works" diagram is now a designed image in the banner's style, with numbered
  steps, the role and the file each step leaves, and the fix loop; a tall version for phones, light
  and dark. (new)

- Role `token-optimizer` and skill `token-review`: measure where a session spent its tokens and
  adopt a few rules to spend less. (field-tested)

- Skill `roadmap`: milestones a user can see, one step per task with its stage, and "later" items
  with what is done now to keep room for them. (field-tested)

- Skill `project-map`: a self-contained page with a System diagram and a Folders tree, read from the
  code, that never invents a job or shows a secret value. (field-tested, rewritten generic)

- The loop: hand off at about 110 turns or 250K context; hand-backs of a few lines; reviewers block
  only on correctness; reports list existing test assertions they changed; fixup commits; stop by
  default after a confirmed second fix round; rule "Turn a repeated mistake into a check".
  (field-tested)

- Role `stack-advisor` and skill `stack-advice`: a newcomer describes the project and gets a stack
  proposal per layer with an alternative, today's free tier (linked and dated), regions, lock-in,
  monthly cost and how to build and test; the user decides and signs up. (new)

- README is now a landing page: a light and dark banner, before-and-after advantages, a diagram of
  the loop, a two-minute install, what's inside and who it is for. (new)

First public version.

- Roles: builder, fixer, qa-tester, architect, security-reviewer, domain-guardian,
  money-specialist, db-migrations, designer, ux-researcher, i18n, docs-keeper, and eight board
  members with a chair. (field-tested)
- Role `fixer`: a fresh agent for each fix round, instead of resuming the builder. (field-tested as
  a practice; new as a role file)
- Skills: run-task, write-brief, review-panel, fix-round, decision-batch, board, design-review,
  research-review, local-ci, system-map, progress-boards. (field-tested)
- Skill `setup`: writes an `AGENTS.md` brief, `CLAUDE.md`, `.work/` and the protected-paths list.
  (new)
- Hooks: `guard-paths` (protected files, symlinks resolved), `bash-guard` (pattern kills, skipped
  git hooks, shell writes to protected files). (field-tested)
- Hook `after-edit`: runs the project's own `.claude/after-edit` command instead of a built-in
  formatter, so it works with any stack. (new)
- Docs: how the loop works, 22 working rules with reasons, 15 mistakes with reproductions, one page
  per role. (field-tested)
- Rule "Assume no country" and the mistake "Assuming one country": money with its currency code
  and minor unit, UTC with IANA time zones, locale formatting, E.164 phone numbers, country rules from
  the project. Applied to the builder, money, i18n, QA and domain roles and the `AGENTS.md`
  template. (new)
- Examples, not loaded by the plugin: new-migration, new-endpoint, new-event, new-screen, and a
  strict local CI runner. (field-tested, rewritten generic)
