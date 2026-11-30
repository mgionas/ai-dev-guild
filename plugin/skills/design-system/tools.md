# Design tools: habits and traps

What the method needs from the tool, and what has gone wrong in it before. Agents reach a design
tool through its MCP server; give the designer, copywriter and checker those tools in a project copy
of each agent. The checker gets the read and screenshot tools, and the script tool only if the
project keeps an audit script. With the script tool the tool list no longer stops the checker
changing the design; the checker's own rule does: run the audit script as written and nothing else.

## Habits for any tool

- One focused action per script. A long script times out halfway. After a timeout, check what was
  applied before you try again.
- Find layers again by id in every script; names change.
- Check that every style, variable and component the script needs exists **before** it draws
  anything, and stop if one is missing.
- Take a screenshot of each frame after you change it, and look at it.

## Sketch

- **Sizing.** Set each layer's horizontal and vertical sizing explicitly (fixed, fit or fill).
  Proportional or fit sizing on a leaf shape collapses it to nothing.
- **Shadows.** An instance clips what lies outside its bounds, so an outer shadow on a component is
  cut off. Put the shadow on a layer outside the instance, or leave room for it inside the
  component's bounds. Put focus rings and open menus in a group that does not clip.
- **Overrides.** Set an override's value directly on the instance. Other routes can look applied
  and not be saved. When swapping hand-built copies for instances, check one frame before you delete
  the originals.
- **Half-built frames.** A script that fails halfway leaves a half-built frame behind. Check for the
  missing styles and components first (above); if one still fails, delete what it left before you
  run it again.
- **Stack order.** Children of a stack lay out in layer order; set the order on purpose rather than
  moving children by hand. In scripts, a stack packs children in the reverse of the script API's
  `layers` order: set `index`, never reassign `layers`.
- **Text.** Applying a text style can reset its alignment: set it again after the style. Sketch may
  not cut long text by itself (check in your version): give it a fixed width and end it with "…", sized for the longest real
  value.
- **Name clashes.** A new layer with a taken name gets a number added; find it by the start of its
  name.

### An optional audit script

A starting point for the checker, read-only. Stacks and the MCP server need Sketch 2025.2.4 or
later. It lists stacks missing from containers, fill colours that are not variables, text without a text style, and typed glyphs where an icon component belongs.
Check it against your Sketch version's scripting API before you trust it, and add your own rules.

```javascript
const sketch = require("sketch");
const doc = sketch.getSelectedDocument();
const frame = sketch.find("#<frame id>", doc)[0];
const glyphs = /[›‹✓✕×+]/;
const findings = [];
const add = (layer, what) =>
  findings.push(`${layer.name} (${layer.id.slice(0, 8)}): ${what}`);
const walk = (layer) => {
  if (layer.type === "SymbolInstance") return;
  const kids = layer.layers || [];
  if (
    kids.length > 1 &&
    !layer.stackLayout &&
    !layer.isGraphicFrame &&
    layer.id !== frame.id
  )
    add(layer, "children placed by hand, not a stack");
  if (layer.type === "Text") {
    if (!layer.sharedStyle) add(layer, "text has no text style");
    if (glyphs.test(layer.text.trim()) && layer.text.trim().length <= 2)
      add(layer, "typed glyph, use an icon component");
  } else if (layer.style) {
    for (const fill of layer.style.fills || [])
      if (fill.enabled !== false && fill.fillType === "Color" && !fill.swatch)
        add(layer, `colour ${fill.color} is not a variable`);
  }
  kids.forEach(walk);
};
if (!frame) {
  console.log(JSON.stringify({ ok: false, error: "frame not found" }));
} else {
  walk(frame);
  console.log(
    JSON.stringify({
      frame: frame.name,
      count: findings.length,
      findings: findings.slice(0, 60),
    }),
  );
}
```

It over-reports (decorative groups, icons drawn as shapes). Keep the real findings and drop the rest
with a word of why.

## Figma

Notes for Figma come later, once the loop has run there.
