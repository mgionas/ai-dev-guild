---
name: design-loop
description: "Run one page or flow through the design loop in a design tool: brief, a fresh designer, a copywriter for the words, a design-checker that only reports, one fix round by a fresh designer, one confirm re-check, then the owner. Use as the controller for design work before anything is built."
argument-hint: "<page or flow>"
---

You are the controller. You do not draw, word or check. You write briefs, dispatch fresh agents,
read their reports, and alone talk to the owner. It is the build loop of
[`run-task`](../run-task/SKILL.md), with design roles: the person who drew a frame never judges it
ready.

The page or flow: $ARGUMENTS

## Who does what

| Role             | Does                                                                | Never                      |
| ---------------- | ------------------------------------------------------------------- | -------------------------- |
| `designer`       | Draws the frames from the project's recipes and components          | Calls its own frames ready |
| `copywriter`     | Writes and checks every word on the frames, from the glossary       | Changes layout             |
| `design-checker` | Checks the frames against every rule, with screenshots and the list | Draws or fixes; it reports |

All three follow the `design-system` skill and the project files it names.

## Before the first run

The plugin's agents cannot reach a design tool. Copy `designer`, `copywriter` and `design-checker`
into the project's `.claude/agents/`, add the tool's MCP tools to each `tools:` line (the checker
gets read and screenshot tools only), and dispatch those project copies (`designer`, not
`ai-dev-guild:designer`). Without them, the loop works on specs and given screenshots only.

## The loop

1. **Direction.** For a new product or a new area, start with one screen in two or three
   directions and let the owner pick (`design-system`, "Direction first"). The design system comes
   before the second page.
2. **Question sweep.** Collect what the page needs decided and ask the owner once, as one decision
   batch ([`decision-batch`](../decision-batch/SKILL.md)). The designer starts with the answers.
3. **Brief.** Write `.work/design/<id>/brief.md` with the [`write-brief`](../write-brief/SKILL.md)
   skill: the goal, the owner's words, which pages and frames, the glossary sections, what is
   decided, and the newest agreed frames to build from.
4. **Draw.** Dispatch one fresh `designer` with the brief, and the canvas layout from the
   `design-system` skill ("File organisation"). It screenshots each frame and hands back
   its record in `.work/design/<id>/frames.md`: the frames, with "opened from: …" for each, then
   **Proposals** and **Questions**.
5. **Words.** Dispatch a fresh `copywriter` on the new frames. It changes text only and lists new
   terms as proposals.
6. **Check.** Dispatch a fresh `design-checker` with `frames.md`, never the designer's reasoning.
   It runs `checklist.md` in the `design-system` skill's folder and writes
   `.work/design/<id>/check-1.md`. "Ready" only with zero blocking findings.
7. **Fix.** Put the blocking findings in `findings-1.md` and dispatch a **fresh** `designer` to fix
   them in one pass across sibling frames; findings about words go to a fresh `copywriter` in the
   same round, and the rest to the designer. The round works from `findings-1.md`. Never resume the
   first designer
   ([`fix-round`](../fix-round/SKILL.md) gives the reasons). Minor findings go to the carried list
   (`.work/carried.md`), as [`review-panel`](../review-panel/SKILL.md) does with low findings.
8. **Re-check.** One confirm-only re-check by the checker, resumed where you can, writing
   `recheck-1.md` with a `**New problems:**` line, as `fix-round` does: each finding fixed or not,
   nothing reopened
   ([re-checks confirm](https://github.com/mgionas/ai-dev-guild/blob/main/docs/rules/confirm-only-rechecks.md)).
   If it is not ready after this, stop and ask the owner whether to run another round.
9. **Owner.** Only checked frames go to the owner, with their screenshots and one batch of
   questions. Record each decision the owner makes, and turn a repeated correction into a rule in
   the project's `rules.md`.

`flow-stats` counts only `.work/tasks/`, so design runs under `.work/design/` are not in its numbers.

When the screen is built later, its screenshots go through
[`design-review`](../design-review/SKILL.md), with the same checker.

## Controller checklist

- [ ] Direction chosen; the design system exists before the second page
- [ ] Question sweep, one `decision-batch`
- [ ] Brief (`write-brief`), with the newest agreed frames named
- [ ] Draw (one fresh designer); its record lists "opened from" for each frame
- [ ] Words (one fresh copywriter)
- [ ] Check (one fresh design-checker), never given the designer's reasoning
- [ ] Fix round with a fresh designer; minor findings to the carried list
- [ ] Confirm-only re-check
- [ ] Owner sees only checked frames, with screenshots and one batch of questions

## Dispatching and models

Dispatch each role as its own agent type, as `run-task` says under "Dispatching agents".
Defaults: `designer` and `design-checker` on opus (drawing and judging), `copywriter` on sonnet. The
house rules for every agent are the ones in `run-task`; hand-backs stay a few lines, with the full
record in its file.
