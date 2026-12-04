# Nobody sees a screen before the design-checker has seen its screenshots

Each built screen is screenshotted at every width, light and dark, in every reachable state, and clicked through (tabs, panels, links, back) with a note per control, then reviewed against its spec before it is shown to the owner. Drift is fixed with one corrected spec, not piece by piece.

**Why:** A designer who only writes text never sees a rendered screen, and a designer who checks their own frames sees what they meant to draw; either way the owner becomes the first visual reviewer. Piece-by-piece fixes are how a layout drifts into a mess.

**How to apply:**

- Compose from the component library and its examples first.

**Where it lives:** the `design-review` skill.

Origin: field-tested.
