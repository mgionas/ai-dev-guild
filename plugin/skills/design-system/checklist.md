# Design checklist

The `design-checker` goes through these questions on every frame or screenshot. The designer runs
them too before handing back, but never calls its own work ready.

A "no" is a finding. It is **blocking** when it breaks one of the project's rules or a rule of the
`design-system` skill; **minor** when it is taste. A question with no rule behind it in the skill or
the project's `rules.md` is minor. "Ready" only with zero blocking findings.

## Look at the whole frame, then zoom in

- **Layout:** is every container a stack, with no child placed by hand? Do hidden parts collapse?
- **Spacing:** are gaps and padding from the scale, and the same between the same things on this
  frame and its siblings? Is anything touching an edge or floating with uneven space?
- **Alignment:** do the first and last items of each row line up with their header? Do the controls
  in one toolbar share one height and one centre line?
- **Width:** do bars and rows of cards use their row, and do cards in one row share one height?
- **Components:** is every button, control, row and card an instance? Is any piece drawn by hand
  three times? Are icons components, not typed characters? Are labels centred in buttons and tabs?
- **Colour and text:** is every colour a named variable used for its role, and every text in a text
  style? Is the danger colour used only for danger?
- **Controls:** is each control right for its data (date field, select or chips, text area with a
  counter)? Is an unavailable option disabled with its reason?
- **Long values:** is there at least one long real value, cut with "…", with nothing overflowing?
- **States:** is every state drawn, from the newest layout? Is an empty state shown only on a truly
  empty list?
- **Lists:** is a list fed by settings drawn as a list that grows, not fixed columns or tabs?
- **Entry points:** does every new screen, dialog or state have a drawn way in, and does the
  handover say "opened from: …"? Does every button, link, "See all", menu item and "+ Create" lead to
  a drawn destination? Does a picker that can be empty offer "+ Create" in place?
- **Destructive actions:** are they kept away from the main actions (for example last in a menu,
  after a divider)?
- **Words:** are they the glossary's terms? Does every button name its result? No internal
  references, no personal data?
- **Consistency:** does it match the agreed look and its sibling frames?
- **Proposals:** is every feature that is not built or decided marked **Proposal**?
- **File:** are frames named `<Screen>, <state>` and on the right page?
- **Canvas layout:** one row per screen width, one even gap between frames and between rows? Is
  each name label above its frame, with the description directly under it in a wrapping box as wide
  as the frame? Does every note sit under the title it belongs to, with no label cut short? Are
  frame, label and description one group, and the layers in canvas order?

## A built screen

Compare the screenshots with the spec as well: each width, light and dark, every reachable state,
contrast and focus, one filled button per view, the click count of each main task.

Then read the click-through notes: whoever took the screenshots changed tabs, opened and closed
panels and dialogs, followed links inside the app and went back, and wrote one note per control.
A full page reload, or lost scroll, focus or typed input, is blocking. Missing notes for a built
screen are blocking too.
