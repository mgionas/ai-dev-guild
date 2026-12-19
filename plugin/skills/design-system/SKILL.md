---
name: design-system
description: "The method for designing screens in a design tool such as Sketch or Figma: direction first, a design system before the second page, stack layouts, components, every state, a drawn way into every screen, and the project files that hold its own rules. Use before drawing, checking or wording any screen."
---

This is the method. Your project's own taste (colours, corners, spacing values, components and
words) lives in project files that you keep, never in this skill. Each rule here exists because an
owner caught a screen breaking it.

The loop that uses this skill is `design-loop`. The checker's questions are in `checklist.md` in
this skill's folder; the design tool's habits and traps are in `tools.md` in this skill's folder.

## The project files to keep

Create them before the second page, in the folder the project keeps design work in (for example
`docs/design/`). Every designer, copywriter and checker reads them first.

| File            | Holds                                                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `rules.md`      | The owner's design rules, numbered, each with its reason. The checker cites them by number.                                             |
| `layout.md`     | The spacing scale, frame sizes, and a recipe for each kind of part: page, toolbar, card, list, and the frames that are the agreed look. |
| `components.md` | Each component, its variants and states, and how to find it in the tool.                                                                |
| `colours.md`    | Each colour by its role ("text, secondary"; "danger"), never by its value alone.                                                        |
| `words.md`      | House style for screen text: formats, tone, and words already agreed.                                                                   |

A new rule the owner gives goes into `rules.md` the same day, with its reason. Taste the owner has
not stated is not a rule: it is a proposal.

## Direction first

Before any page, draw one screen in two or three directions and let the owner pick. Building ten
pages and then changing direction costs ten times the work.

## The design system before the second page

Once a direction is chosen, and before a second page is drawn:

- colours as named variables, by role;
- text styles for every size and weight in use;
- components for every control, row, card, header and menu, with their variants and states.

After that, nothing is typed by hand: no loose colour, no unstyled text, no copy of a component
drawn again.

## Stack layout everywhere

Every container is a stack (auto layout) with padding and gaps from the spacing scale. Nothing is
placed by hand inside a container. Stacks size to their content, so hidden parts collapse and long
text grows its container. Use fixed sizing only where a size is meant, and pin what must stay put
(a footer, a total, a primary button).

## Component hygiene

- A piece drawn three times becomes a component first.
- Texts, colours and images are overrides, not detached copies.
- Icons are icon components, never typed characters ("›", "✓", "+").
- Buttons and tabs centre their label inside the component.
- Change a component only when the brief allows it; otherwise list it under **Noticed**.

## Long real values

Fill every list with real-looking data: one long name, numbers that add up, no personal data. Check
that nothing overflows, that text cut short ends with "…", and that a translation about a third
longer still fits.

## Every state, from the newest layout

Draw each state the spec names, plus few rows and many rows.
Build each one from the newest agreed frame of that screen. After a layout change, update every
sibling state in the same change.

An empty state belongs only to a truly empty list. A list with a few rows gets the rows and, at
most, one quiet hint line.

## A way in and a way out

- Every new screen, dialog or state has a drawn way in.
- Every button, link, "See all", menu item and "+ Create" has a drawn destination.
- A picker that can be empty offers "+ Create" in place, so the person does not have to leave.
- The handover lists each frame with "opened from: …".

## The right control for the data

Dates use a date field with a calendar. Choices use a select or chips. Long text uses a text area
with a counter. An option that is not available now is shown disabled, with the reason.

## Lists grow with settings

A list whose items come from settings (types, places, roles) is drawn as a list that grows, never as
a fixed set of columns or tabs. Draw the common case first (one or two items), then show how more
fold away.

## File organisation

- Pages named by area and part; frames named `<Screen>, <state>`.
- Frames laid out in rows by flow, each row labelled.
- **Canvas layout:** lay the canvas out so a reader can scan it. Give each screen width its own
  row, and keep the space between neighbours the same everywhere. Put a frame's name above it and
  its description just below the name; make that text box wrap and match the frame's width. Put a
  note beneath the heading it explains. Never shorten a label. Group a frame with its name and
  description, and keep the layer list in the same order as the canvas.
- Components on their own page, colours on another.
- Several designers may share one file: each touches only their pages.

## Working with the owner

- Take a screenshot after each change and look at it before you say it is done.
- Mark a feature that is not built or decided as **Proposal**, on the frame and in the handover.
- Never decide product, price, legal or money rules: draw the recommended answer and ask, through
  one decision batch (`decision-batch`).
- Record each design decision the owner makes, with its date, in the project's decision log, and
  turn each repeated correction into a rule in `rules.md`.
