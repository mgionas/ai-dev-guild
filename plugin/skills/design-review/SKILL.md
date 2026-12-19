---
name: design-review
description: "Review a built screen from screenshots and a click-through before the product owner sees it — every width, light and dark, every reachable state — with the design-checker against its spec, then fix in one pass. Use whenever a screen is built or changed."
---

The person who wrote the spec should not be the first to see the screen rendered, and the product
owner should never be the first visual reviewer.

1. **Take screenshots** of the built screen from the running app, with test accounts and seed
   data: each supported width (at least phone and desktop), light and dark, and every state you can
   reach (empty, loading, error, full, long text, no permission).
   Include the narrowest width with long text: a long title, a long name and a long value in each
   list row. Nothing may run outside its box or push a neighbour off the screen.
   Then click through it: change each tab, open and close each panel and dialog, follow each link
   inside the app, and use the browser's back button. Still screenshots cannot show a reload, so
   use the browser tool's script runner. Before each click, set a marker on `window` (for example
   `window.__noReload = 1`) and note the scroll position and the focused element. After the click,
   a missing marker means the page reloaded. Compare scroll and focus the same way. To check for
   lost input, type a value into a field before the click and read it again after.
   Write one note per control clicked: the control, and the result (kept, reloaded, lost scroll,
   lost focus or lost input). Whoever takes the screenshots does this and writes the notes, the
   controller or an agent with a browser. The `design-checker` has no browser.
2. **Give them to the `design-checker`** with the screen spec and the click-through notes. The
   checker compares the screenshots and the notes with the spec and with each other: spacing scale,
   alignment, one empty-state pattern, one place for counts, actions apart from view controls,
   contrast and focus, and a way in: every new screen, dialog or state can be reached, and every
   button, link and menu item leads somewhere. Missing click-through notes for a built screen are
   a blocking finding. Its full list is `checklist.md` in the `design-system` skill's folder.
3. **Fix in one pass.** If the layout has drifted, a fresh `designer` writes one exact corrected spec
   for the whole screen, and a fresh builder rebuilds from it. Do not fix one screenshot at a time:
   piece fixes are how a screen drifts.
4. **Screenshot and click through again** and let the checker confirm each finding once. Only
   then show the owner, with the screenshots.

Prefer the project's component library and its published examples. Anything hand-made needs a
stated reason.
