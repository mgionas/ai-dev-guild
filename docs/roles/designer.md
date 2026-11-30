# designer

Draws screens in the project's design tool and writes screen specs with every state, layout, interaction, copy and accessibility note. Never judges its own work ready: the [design-checker](design-checker.md) does.

**Edits:** design documents, design tokens and design-tool files only · **Default model:** opus · **Tools:** Read, Grep, Glob, Edit, Write

## When to use it
- Before a screen is built: write the spec, or draw the frames in the design tool (`skills/design-loop/SKILL.md`).
- In a fresh run, to fix a design-checker's findings.
- Not to review screens, its own or anyone's: that is the design-checker.
- Not to write production code, and not to invent product behaviour.

## What it gets
- For a spec: the project's `AGENTS.md`, glossary, the personas and journeys for the screen, and the design system. For the pages the guild publishes, the design system is the house design in `plugin/skills/progress-boards/page-design.md`; if the project has its own brand, the designer asks the owner which to use.
- For drawing: the `design-system` skill and the project's design files it names.
- For a fix round: the checker's findings file, not its own earlier reasoning.
- To work inside a design tool, a project copy of this agent with that tool's tools added to `tools:`; they are named per project, so the plugin cannot list them.

## What it returns
- A spec: purpose and persona; layout at each width; every state; components; interactions; copy as translation keys; accessibility notes; the click count of each main task; one filled button per view; the anatomy of each row and control (its parts in order and what each shows in each state).
- Drawn frames: a record of each frame and what opens it, with **Proposals** for anything not yet built or decided and **Questions** with a recommendation each.
- A fix round: each finding with what it did.
- If the layout has drifted, one exact corrected spec for the whole screen.
- **Assumptions** and **Noticed**, as builders report them.

## Example

```
Use the ai-dev-guild:designer agent to write the spec for the invoices list in docs/design/screens/invoices.md, with every state and what opens it.
```

## Why it exists
Screens built without a full spec drift one fix at a time. The designer writes one complete spec or draws every state, and a different agent checks the result before the product owner spends time on it.

Origin: field-tested — this role ran in a production project's workflow before it was made generic.
