---
name: maxfleet
description: "The controller's whole-board check at every hand-back: read the real state, sort every candidate, start everything that is ready at once, and rewrite the fleet board, so no lane sits idle while another is refilled. Use at each hand-back when lanes are free, and when the owner asks what can run now."
---

A controller that only refills the lane that just finished leaves the others idle. This is the
check it runs instead, at every hand-back and every owner answer. It starts work; it builds,
reviews and judges nothing itself.

## 1. Read the state from evidence

Never from memory or from the last board. Look at:

- **Running agents:** what each one has, and which files it may change.
- **Unmerged branches** and their task folders: which hold a review, a re-check, a report.
- **Heavy runs** in progress, including containers the container runtime shows.
- **The design-tool lane:** is a designer or a checker in the file now?
- **The board** (below) and the carried list.
- **Owner items:** questions asked and not yet answered, answers not yet acted on.

## 2. Sort every candidate

A candidate is any of: a plan task whose "Waits for" line is met; the next loop step of a task in
flight (review, fix round, re-check, strict check, merge); a carried row whose trigger has
happened; an owner answer that unblocks something; clean-up (merged worktrees, leftover processes).

Put each in one bucket:

| Bucket    | Meaning                                                              |
| --------- | -------------------------------------------------------------------- |
| `READY`   | Can start now: its inputs exist and no running agent touches its files |
| `DESIGN`  | Needs the design-tool lane                                           |
| `HEAVY`   | Needs a full suite, integration, end-to-end or mutation run          |
| `OWNER`   | Waits for the owner's answer or approval                             |
| `BLOCKED` | Waits for something else; name what                                  |

## 3. Start

- **Every `READY` item at once, in one message.** Not one per hand-back.
- **One at a time** in the heavy lane, and one agent at a time per design file in the design lane.
  With several heavy runs queued, run them one after another
  ([heavy runs once](../../../docs/rules/heavy-runs-once.md)). A `READY` item whose brief names a
  heavy step counts against the heavy lane while it runs that step.
- **Never two writers on the same files.** Two tasks that change one folder run one after the
  other, or in separate worktrees on files that do not overlap.
- **Never the builder and the reviewer of one change.** A fresh agent for each.
- Pick each agent's model as `run-task` says under "Choosing a model"; do not decide it here.

## 4. Rewrite the fleet board

By default `.work/fleet-<date>.md`, unless the project's `AGENTS.md` names another file. Rewrite it
whole each time, from step 1, so it never drifts: one line per item with its bucket, its agent or branch, and
what it waits for. Delete finished items.

## 5. Report

Short and plain, through [`plain-report`](../plain-report/SKILL.md): **started**, **running**,
**queued**, **waiting on you**, **blocked** (with what each waits for). Nothing else.
