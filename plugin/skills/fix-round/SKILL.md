---
name: fix-round
description: "Run a fix round — one findings file, a fresh fixer agent, the covering tests and the unit step of each changed package, then one confirm-only re-check. Use after a review finds something to fix."
argument-hint: "<task id> <round number>"
---

1. **Write the findings file** `.work/tasks/<id>/findings-<n>.md` from `findings-template.md`:
   each finding with its severity, `file:line`, what is wrong, how to see it, and the test that
   should catch it. Leave out low findings that block nothing: they go to `.work/carried.md`.
2. **Dispatch a fresh `fixer`** with that path. Never resume the builder's session: a long resumed
   context is slow, costly, and carries the reasoning that made the mistake.
3. **The fixer runs the covering tests and the guard tests while working**, plus lint, typecheck
   and format of touched files, and the whole unit step of each package it changed once before it
   hands back. Guard tests are the suites that check the repository itself (module
   boundaries, declared build inputs, policy maps); name them in the findings file every round,
   because a fix can break one that no covering test reaches. The heavy steps wait for the single
   strict local check before merging.
4. **One combined re-check.** One reviewer (or the one or two whose findings were fixed) confirms
   each fix against the findings file and writes `.work/tasks/<id>/recheck-<n>.md` with a line
   `**New problems:** <count>` (0 or more), which `flow-stats` counts. Security and high-stakes reviewers re-check their own critical
   and high findings themselves. Where you can, resume the reviewer who wrote a finding for its
   re-check: it still has the context, so confirming costs a few tool calls. This is the one resume
   the loop allows; a builder or fixer is never resumed.
5. **Mutation survivors in access or permission code go to the `security-reviewer` before anyone
   fixes them.** Some are real gaps, some are equivalent mutants, and some cannot happen because a
   database constraint refuses the value. The report records each survivor's class: real gap,
   equivalent mutant, or blocked by a database constraint.
6. **A re-check confirms; it does not reopen.** New blocking problems are a new finding. New
   non-blocking points go to the carried list.
7. **After round 2:** if the re-check confirms every fix, stop by default and say so in the merge
   report. Otherwise **ask the owner** whether to stop, with what is still open and what it would
   cost to continue.
