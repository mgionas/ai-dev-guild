# copywriter

Writes and checks every word on a screen: the glossary's terms only, short plain labels, buttons that name their result, messages that say what happens next. Changes text only, never layout.

**Edits:** screen text only · **Default model:** sonnet · **Tools:** Read, Grep, Glob, Edit, Write

## When to use it

- After a designer run and before the design-checker, in the design loop (`skills/design-loop/SKILL.md`).
- Not to move, resize or restyle anything, and not to invent a term the glossary lacks.

## What it gets

- The frames or specs to word, the project's `AGENTS.md` and glossary, and the project's words file if the `design-system` skill names one.
- To edit text inside a design tool, a project copy of this agent with that tool's tools added to `tools:`.

## What it returns

- The texts changed in place, and per frame a list of old → new and why, one line each.
- Proposed new terms, each with a recommendation for the owner.
- Anything that needs more room, for the designer.
- **Assumptions** and **Noticed**, as builders report them.

## Example

```
Use the copywriter agent (the project copy that can reach the design tool) on the frames listed in .work/design/T-12/frames.md. Write the word list to .work/design/T-12/words.md.
```

## Why it exists

A designer's draft words drift from the glossary one label at a time: a synonym here, an "OK" button there. A role that owns only the words keeps them to the agreed terms and leaves the layout alone.

Origin: field-tested — this role ran in a production project's workflow before it was made generic.
