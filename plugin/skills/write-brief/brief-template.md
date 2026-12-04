# Task <id>: <one-line title>

**Goal:** <one sentence>

**Branch:** <the task branch the builder works on, never `main`; `flow-stats` also uses it to find when the task merged>

**Role:** builder | db-migrations | fixer   **Model:** <haiku | sonnet | opus, and why if not the default>

## Scope

- May change: <files and folders>
- Must not touch: <files and folders>
- Public interfaces it may call: <list>

## Read first

- `AGENTS.md` (lines <a–b>)
- <spec or plan section, with line range>
- <glossary entries for the terms this task uses>
- Framework features this task must use, or none: <for example the framework's link, layout,
  loading and error files, image and form components>; read the installed version's docs first

## Acceptance criteria

1. <a check someone else could run>
2. …

## Tests

- Covering tests: <existing test files for this area>
- New tests go: <beside the file they test, or the project's rule>
- Guard tests to run: <boundary check, protected-paths check, docs index, system map, …> (the same list goes in every fix round's findings file)
- Commands: <exact test, lint, typecheck commands, in their quiet form: failures in full, passes as a count, full log to a file>
- Where CI runs: <link, when the task touches CI, build config, timeouts or heavy tests>
- Heavy steps: <which integration, end-to-end or full-suite steps this change can reach, and why;
  or "none", and why; and whether you run them now or the controller runs them in its queue (never
  a wait-for-quiet loop of your own)>

## Owner's answers

> <question> — "<answer, quoted>" (<date>)

## Choices already made (do not reopen)

- <choice> — made by <who>, because <why>

## History rule

<The project's rule from its `AGENTS.md`: fix forward, or squash follow-ups with `--fixup`.>

## House rules

- Never kill processes by pattern. Stop only a process you started, by its PID.
- Before you hand back, check that every process you started has stopped (`ps -o pid=,command= -p <pids>`),
  and stop any leftover by its own PID.
- Others may share this checkout: commit by path (`git commit -m "…" -- <paths>`).
- Change only what this task needs. List Assumptions and Noticed. Build nothing not asked for.
- Write logs, screenshots and build output only under the task's folder (or the place this brief
  names), and list them in your report. The controller deletes them after the merge.
- No personal data in code, fixtures, logs or commits.

## Report

Write `.work/tasks/<id>/report.md` with these headings:

- **Done** — what changed, by file.
- **Evidence** — each command you ran and its pasted output.
- **Tests changed** — any existing assertion you changed or removed, and why (or "none").
- **Assumptions** — each choice the brief left open: what you chose, the other reading, why.
- **Noticed** — problems outside the task, with `file:line`, not fixed.
- **Questions** — what only a person can decide.

After writing it, run `ls` on the file. If the write was refused, put the full report in your
hand-back instead and say so.
