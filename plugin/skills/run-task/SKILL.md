---
name: run-task
description: "Run one task through the whole loop — question sweep, brief, a fresh builder, a review panel the builder is not on, fix rounds, confirm-only re-checks, the strict local check, then merge and the progress boards. Use as the controller for any plan task."
argument-hint: "<task id or plan reference>"
---

You are the controller. You do not build and you do not review. You write briefs, dispatch fresh
agents, read their reports, and keep the owner's questions in one place. Keep your own context
small: read reports and findings, not every file the agents read.

The task: $ARGUMENTS

## The loop

1. **Task branch.** Before anything is built, create a branch for the task (`task/<id>`) from the
   project's main branch, or a worktree on a new branch if other work shares the checkout. Write
   its name on the brief's `**Branch:**` line. Nothing is built on `main`. In a new worktree,
   install dependencies before anything runs a project tool, with the lock file frozen and install
   scripts off (pnpm: `pnpm install --frozen-lockfile --ignore-scripts`). A package manager set to
   install on demand (pnpm's `verify-deps-before-run`, for example) otherwise installs with scripts
   the first time an agent runs a tool there, and a git-hook installer among those scripts points
   the hook every worktree shares at this worktree. If a dependency needs its own install script (a
   native module), run that one by name (pnpm: `pnpm rebuild <package>`). With a hook manager, the controller reinstalls the hooks
   from its own checkout afterwards.
2. **Question sweep.** Give the task's plan text to `domain-guardian` and ask for the Gaps only.
   Put every product question into one decision batch (`decision-batch` skill) and ask the owner
   once. The builder starts with the answers, not with the questions. For every new table, ask
   "what is unique per what" here, before its migration is written: a missing uniqueness rule is
   a migration fix later.
3. **Brief.** Write `.work/tasks/<id>/brief.md` with the `write-brief` skill. The brief is the
   builder's whole world: complete, with line ranges for any long document it must read.
4. **Build.** Dispatch one fresh `builder` (or `db-migrations`) with the brief
   path. One task per agent. Pick the model on purpose (see below).
5. **Read the report.** No pasted evidence means not done: send it back. Move each **Noticed** item
   to the carried list (`.work/carried.md`). Read **Assumptions** first: a product choice in there
   is a question for the owner, not an assumption.
6. **Review.** Choose the panel with the `review-panel` skill. Reviewers get the diff, the brief
   and the project rules, never the builder's reasoning, and run in parallel with separate scopes.
   One combined reviewer is for docs-only changes; code always gets the panel. With no second
   model or no human available, go ahead with the panel and say so in the merge report.
7. **Fix.** Merge the findings into one file and run the `fix-round` skill: a fresh `fixer`, never
   the builder's session resumed.
8. **Re-check.** One combined re-check confirms the fixes, by the reviewer who wrote each finding,
   resumed where you can. It does not reopen the review. New
   non-blocking points go to the carried list. If the second re-check confirms every fix, stopping is the default: say so in the merge report, and
   the owner can still say "continue".
9. **Strict local check.** Run the `local-ci` skill on the final head, once. When several finished
   tasks go into one pull request, run it on the set's head as it stands when the check starts and
   freeze it: a task that finishes meanwhile joins the next set, and a failed check is fixed and
   the full check re-run before the pull request. First write down
   what the change can reach and which steps cover it; use `--full` for a merge no remote CI
   checks. Paste which steps ran and which were skipped, and why. With no local check set up yet,
   run the commands in the project's `AGENTS.md` in the order CI runs them, and say in the report
   that this is what you did.
10. **Merge** only when the task folder holds `findings-<n>.md` (or a one-line note that the panel
    found nothing) and, if there were findings, `recheck-<n>.md`; with either missing, write the
    reason down first. Merge the task branch into main: open a pull request when the project has a remote, or
    merge locally (`git merge --no-ff task/<id>`) when it has none. Then update the pages the
    project lists under `## Pages` in its `AGENTS.md` (the roadmap and QA board by the
    `progress-boards` skill, the system map by the `system-map` skill) in the same turn, and no
    others. Then run the `status-keeper` agent with the steps still running and the open questions for the owner (even "none"), so the roadmap matches
    git. Pass each report or message for the owner through the `plain-report` skill before
    sending; the builder and fixer have only its claim-and-evidence rules in their role files.
    Then remove the merged worktree (see Keep storage healthy). At each hand-back, run
    [`maxfleet`](../maxfleet/SKILL.md) when lanes are free, so every ready item starts, not only
    the next step of this task.

## Controller checklist

Paste this into your plan and tick each line as you do it, not from memory:

- [ ] Task branch created and written on the brief's `**Branch:**` line
- [ ] Question sweep (`domain-guardian`, Gaps only; one `decision-batch`)
- [ ] Brief (`write-brief`), with the choices already made
- [ ] Build (one fresh builder)
- [ ] Read **Assumptions** first, then the rest of the report
- [ ] Leftover processes checked and decided after each hand-back, stopped agent and heavy run (below)
- [ ] [`maxfleet`](../maxfleet/SKILL.md) run at each hand-back when lanes are free
- [ ] Choose the panel (`review-panel`); one combined reviewer only for docs-only changes, code
      always gets the panel (no second model or no human available: go ahead, say so in the merge report)
- [ ] Reviewers get the diff, brief and rules, never the builder's reasoning or report first
- [ ] Fix round (`fix-round`) with a fresh fixer
- [ ] Confirm-only re-check
- [ ] Local check (`local-ci`) on the final head
- [ ] The task folder holds `findings-<n>.md` (or a note that the panel found nothing) and, if there
      were findings, `recheck-<n>.md`; otherwise the reason is written down before the merge
- [ ] Merge (pull request, or local merge with no remote)
- [ ] Merged worktree removed and pruned, checks first (below)
- [ ] The pages listed under `## Pages` updated in the same turn

## Leftover processes

You find leftovers and decide on them yourself. Never ask the owner, and never send them back to the
agent that started them.

- **When:** after every hand-back, after every agent the owner stops, and after every heavy run you start.
- **Find:** `ps -Ao pid,ppid,etime,command`. A leftover has lost its parent (pid 1, or `systemd --user`
  on Linux) and runs from the project or one of its worktrees. A worker that shows no path
  (`node (vitest 1)`) is placed by its working folder: `lsof -a -d cwd -p <pid>`, or `/proc/<pid>/cwd`.
- **Decide at once:** stop a leftover and its children by their own numbers when you or one of your
  agents started it and no live agent of yours still uses it. Its children are the rows whose `ppid` is
  its pid, and theirs in turn; stop them in the same `kill`, since a parent stopped first hands them to
  pid 1. Leave what you did not start; if you cannot tell, leave it.
- **Report:** one line to the owner afterwards: what you stopped, and what you left and why.

The guards' `orphan-check` hook is a backstop, not this check. The guards ask before every `kill` by
number, so the owner still sees a prompt: stop all leftovers in one `kill` that lists every number.

## Keep storage healthy

Hundreds of merged agent worktrees, each with its dependencies and build output, once filled a disk.

- **Remove one worktree right after its branch merges:** `git worktree remove <path>`, never with
  `--force`, then `git worktree prune`. Git refuses a worktree that is dirty or locked. If it
  refuses, stop and look at why.
- **Check each worktree before you remove it, by either path.** Its branch is merged into the main
  branch (the pull request is merged, or `git branch --merged` lists it; a squash merge needs the
  pull request check). `git -C <path> status --porcelain` prints nothing. No agent is running in it.
  Unlock only a lock you can explain: a running agent's worktree is usually locked on purpose.
- **Many at once:** run those checks on each worktree first. Only then move the checked folders into
  one trash folder on the same disk, prune, and delete the trash in the background. Moving and
  pruning skips git's own refusal, so the checks are the only guard, and staged changes in a moved
  worktree are lost.
- **Anything that fails a check stays,** and goes to the owner in a list.
- **Agents cannot clean up after their report is accepted,** because they have stopped. They write
  logs, screenshots and build output only under the task's folder (or the place the brief names)
  and list them in the report. The controller deletes them after the merge, with the worktree.

## Dispatching agents

Dispatch each role as its own agent type, `ai-dev-guild:<role>`, so its tool list is enforced.
What each role can hand back follows from its tools: see
[What each role can deliver](../review-panel/SKILL.md#what-each-role-can-deliver). If
that type is not available, dispatch a general-purpose agent instead. Put the role file's path in
the prompt, with its `tools:` line as a hard rule: "you may use only these tools: <the list>".
Tell the user that plugin agent types load only in a new session.

## Choosing a model

| Work                                                                                           | Model  |
| ---------------------------------------------------------------------------------------------- | ------ |
| Lookups, renames, a fix whose exact change is written down                                     | haiku  |
| Builders from a clear brief, fixers, QA, domain review, docs, translations, re-checks          | sonnet |
| Security, architecture, high-stakes logic, concurrency, access control — building or reviewing | opus   |

State the reason when you override a role's default.

## House rules for every agent you dispatch

Put these in every brief, because they were each learned the hard way:

- Never kill processes by pattern (`pkill -f`, `killall`). Stop only your own PID.
- Before you hand back, check that every process you started has stopped (`ps -o pid=,command= -p <pids>`),
  and stop any leftover by its own PID.
- In a shared checkout, commit by path: `git commit -m "…" -- <paths>`.
- Change only what the task needs; list Assumptions and Noticed; build nothing unasked.
- Write logs, screenshots and build output only under the task's folder (or the place this brief
  names), and list them in your report. The controller deletes them after the merge.
- Split a task likely to need more than about 110 turns (about 250K tokens of context). An agent
  near that point writes a handover file and stops; a fresh agent continues from it.
- Hand back in a few lines (at most about 1,500 characters): status, commit range, concerns and
  owner questions. The full report stays in its file, so the controller's context stays small.
- Follow the project's history rule (the "History" section of its `AGENTS.md`). If the project
  squashes follow-ups, commit them with `git commit --fixup=<sha>` and squash before reporting
  with `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash <base>`, where `<base>` is the commit
  before the task's first change. If it fixes forward, or the section is missing, add new commits
  and never rewrite history. Say which rule applies in every brief.
- Builders and fixers run the covering tests while they work, then the whole unit step of every
  package they changed, once, before they hand back. Integration, end-to-end and the other heavy
  steps run once, in the strict local check. The one exception is a heavy step the brief names
  for a change to routes, contracts or background jobs (its integration tests): the builder runs
  it once before its report, and a fixer does not repeat it.
- Before any heavy run (a full suite, integration, end-to-end or mutation tests), write down which
  parts the change can reach and which steps cover them. Never two heavy runs at once on a shared
  machine: with several to do, run them one after another yourself rather than letting each agent
  wait for a quiet machine (`local-ci`).
- Pull requests that each change the lockfile (dependency upgrades or overrides) merge one at a
  time: merge one, update the next from main, and check it again. Opened in parallel, they
  conflict in the lockfile.

As the controller, `/compact` after each merge and whenever your context passes about 250K.
