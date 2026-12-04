# design-checker

Checks design-tool frames and screenshots of built screens against the project's design rules before the owner sees them. Reports findings only and never draws or fixes.

**Edits:** nothing but its own report · **Default model:** opus · **Tools:** Read, Grep, Glob, Write

## When to use it

- After every designer run, in the design loop (`skills/design-loop/SKILL.md`).
- After every fix round, as the one confirm-only re-check.
- On every built screen, from its screenshots and click-through notes (`skills/design-review/SKILL.md`).
- Not to draw, fix or reword anything, and not to review its own work: it has none.

## What it gets

- The frames to check (or screenshots of the built screen: each width, light and dark, every reachable state) and, for a built screen, its spec and the click-through notes. It has no browser: whoever took the screenshots clicked through and wrote one note per control. Missing notes for a built screen are a blocking finding.
- The project's design rules, layout recipes, components and words, which the `design-system` skill names, and the skill's `checklist.md`.
- To look inside a design tool, a project copy of this agent with that tool's read and screenshot tools added to `tools:` (and its script tool if the project keeps audit scripts, run read-only). Without them it checks the screenshots it is given.
- It must not be given the designer's reasoning.

## What it returns

- Per frame: blocking findings first (the frame or screenshot region, the layer, the rule broken, what is wrong and the fix in one line), then minor ones.
- **Ready** only with zero blocking findings; otherwise **Not ready**.
- In a re-check: each earlier finding confirmed as fixed or not. A new blocking problem is a new finding; the rest goes to the carried list.

## Example

```
Use the design-checker agent (the project copy that can reach the design tool) on the frames listed in .work/design/T-12/frames.md. Write the report to .work/design/T-12/check-1.md and say Ready or Not ready.
```

## Why it exists

A designer who reviews their own frames sees what they meant to draw, so the owner becomes the first real reviewer. A separate checker, with written rules and a checklist, finds the misaligned padding, the missing entry point and the empty state under real rows before the owner does.

Origin: field-tested — this role ran in a production project's workflow before it was made generic.
