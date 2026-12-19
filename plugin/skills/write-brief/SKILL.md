---
name: write-brief
description: "Write a task brief file a fresh agent can work from alone — goal, scope, files, acceptance criteria, the covering tests and the repo's guard tests, the owner's answers and the report path. Use before dispatching any builder or fixer."
argument-hint: "<task id>"
---

A fresh agent knows only what the brief says. Write it to `.work/tasks/<id>/brief.md` from
`brief-template.md` in this skill's folder.

A good brief:

- **States the goal in one sentence**, then the scope: the files and folders the agent may change,
  and what it must not touch.
- **Names the acceptance criteria** as checks someone else could run.
- **Names the covering tests**: which existing test files cover this area, and where new tests go.
  The agent runs them while it works, then the whole unit step of each package it changed, once,
  before it hands back.
- **Names the repo's guard tests**: the checks that catch rule breaks the agent will not think of
  (boundary rules, protected files, a docs index, a system map). An agent cannot run a check it
  does not know exists.
- **Names the heavy steps the change needs**: which integration, end-to-end or full-suite steps
  the change can reach, and why; or none, and why. The unit step of a changed package is not one
  of them. Name the integration tests only for a change to routes, contracts or background jobs:
  the builder runs those once before its report. Every other heavy step waits for the strict
  local check.
- **Names the framework features the task must use**, or none: for example the framework's link,
  layout, loading and error files, image and form components. The agent reads the installed
  version's docs for them first.
- **Links the "Where CI runs" page** when the task touches CI, build config, test timeouts or heavy
  tests, so the agent knows CI is not its own machine.
- **Gives the owner's answers** to this task's questions, quoted, with the date.
- **Lists the choices already made** under "Choices already made (do not reopen)": each with who
  made it and why. A builder that finds none will reopen them.
- **Points to long documents by line range**, never "read the plan". A 400 KB plan read by every
  agent is the most expensive line in a brief.
- **Carries the house rules** and the project's history rule (no pattern kills, no process left running, commit by path, scope, assumptions, nothing
  unasked, logs, screenshots and build output only under the task's folder).
- **Gives the report path and its headings**: `.work/tasks/<id>/report.md`, with the headings from
  `report-template.md` in this skill's folder copied into the brief, since the agent cannot see the
  plugin's files. The agent then checks the file exists (`ls`); if the write was refused, it puts
  the full report in its hand-back and says so.

For a research task (market sizes, prices, rules in force elsewhere), add the section in
`research-template.md` in this skill's folder to the brief. Web searches often return little for
local figures, and an agent told to produce a result will fill the gaps with guesses.

Size the task before you dispatch it. Estimate its turns from the number of files it changes and
the suites it must run. When the estimate nears the turn limit that `run-task` states, split it
first, for example into the read side and the engine, each with its own brief. (In one project the
agents stopped at about 90 turns; use your own limit.)

Before you send it, read it as the agent will: is there a choice it must make that you could make
now? Make it, or make it a question for the owner.
