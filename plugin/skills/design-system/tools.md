# Design tools: habits and traps

What the method needs from the tool, and what has gone wrong in it before. Agents reach a design
tool through its MCP server; give the designer, copywriter and checker those tools in a project copy
of each agent. The checker gets the read and screenshot tools, and the script tool only if the
project keeps audit scripts. With the script tool the tool list no longer stops the checker
changing the design; the checker's own rule does: run the audit scripts as written and nothing else.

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
- **The selected document.** `sketch.getSelectedDocument()` is whichever file is in front, and that
  can change in the middle of a run, so a script reads or changes another project's file. Find the
  document by id in every script:
  `require("sketch").Document.getDocuments().find((d) => d.id === "<document id>")`, and stop when
  it is missing, as for a missing frame; the error says "document not found: is the file open?".
  To get the id once, bring the right file to the front, log `getSelectedDocument().id` and
  `.path`, and check the path or name (a cloud document may have no path). A copy of the file has
  the same id; keep only one open. Keep the id in the project files.
- **Comparing layers.** Never compare layers by reference: each access builds a new wrapper, so
  two accesses to the same layer are never `===`. Compare `.id`.
- **Page order.** We found no way to reorder pages from a script. The owner sets the page order by hand.

### Two optional audit scripts

Starting points for the checker. Both are read-only: they change nothing and print one JSON line.
They are general forms of two scripts proven on real frames in one project (there the structure
audit found 28 blocking problems on one page, and the geometry audit caught the toolbar faults the
owner had seen). The general forms have run only against a stub: run each on a frame whose faults
you know before you trust it. Stacks and the MCP server need Sketch 2025.2.4 or later. Check the scripts
against your installed Sketch version's scripting API before you trust them, and add your own
rules.

Set the config block at the top of each script for the project: the document id, the frame id, the
spacing scale and the patterns for its own names. Run both on every frame. Each script prints how
many layers its patterns matched; a zero on a frame that has a toolbar, tabs or rows means the
patterns do not fit your names, not that the frame is clean. The patterns are config the project extends: add
your own component names until the counts match what you see on the frame. A script prints at most 60 findings
(40 for geometry); `count` is the total and `shown` how many are printed.

**Structure audit.** It finds groups placed by hand instead of stacks, gaps and padding off the
spacing scale, fills that are not colour variables, text without a text style, three or more
hand-built copies that should be a component, and an empty state shown beside rows. `SKIP` names
the decoration and icons to pass over; `EMPTY_STATE` and `ROW` name the empty-state component and
list rows; `GLYPHS` names the characters that should be icons when typed as text.

```javascript
const sketch = require("sketch");
const DOC_ID = "<document id>";
const FRAME_ID = "<frame id>";
const SCALE = [0, 2, 4, 6, 8, 12, 16, 24, 32];
const SKIP = /^(Icon|Divider|Background|Spacer)/i;
const EMPTY_STATE = /Empty state/i;
const ROW = /Row\b/;
const GLYPHS = /[›‹✓✕×+–]/;
const doc = sketch.Document.getDocuments().find((d) => d.id === DOC_ID);
const frame = doc ? sketch.find("#" + FRAME_ID, doc)[0] : undefined;
const swatchHex = new Set(
  (doc ? doc.swatches : []).map((s) => String(s.color).toLowerCase()),
);
const findings = [];
const kindOf = (i) =>
  i.master
    ? (i.master.parent && i.master.parent.type !== "Page"
        ? i.master.parent.name + "/"
        : "") + i.master.name
    : "";
const add = (layer, what) =>
  findings.push({ layer: layer.name + " " + layer.id.slice(0, 8), what });
const walk = (l) => {
  if (l.hidden) return;
  if (l.type === "SymbolInstance") return;
  const kids = l.layers || [];
  const placed = kids.filter((k) => !SKIP.test(k.name));
  if (
    !l.stackLayout &&
    placed.length > 1 &&
    l.id !== frame.id &&
    !SKIP.test(l.name) &&
    !l.isGraphicFrame
  )
    add(l, "group with " + kids.length + " hand-placed children, not a stack");
  if (l.stackLayout) {
    const gap = l.stackLayout.gap;
    if (!SCALE.includes(gap)) add(l, "gap " + gap + " is off the scale");
    const p = l.stackLayout.padding;
    const ps = typeof p === "number" ? [p] : Object.values(p || {});
    ps.forEach((v) => {
      if (!SCALE.includes(v)) add(l, "padding " + v + " is off the scale");
    });
  }
  if (l.style && l.type !== "Text") {
    (l.style.fills || [])
      .filter((x) => x.enabled !== false && x.fillType === "Color")
      .forEach((x) => {
        if (!x.swatch && !swatchHex.has(String(x.color).toLowerCase()))
          add(l, "fill " + x.color + " is not a colour variable");
      });
  }
  if (l.type === "Text") {
    if (!l.sharedStyle)
      add(l, 'text "' + l.text.slice(0, 30) + '" has no text style');
    const t = l.text.trim();
    if (t.length <= 2 && GLYPHS.test(t))
      add(l, "typed glyph, use an icon component");
  }
  kids.forEach(walk);
};
if (!doc) {
  console.log(
    JSON.stringify({
      ok: false,
      error: "document not found: is the file open?",
    }),
  );
} else if (!frame) {
  console.log(JSON.stringify({ ok: false, error: "frame not found" }));
} else {
  walk(frame);
  const names = {};
  sketch
    .find("*", frame)
    .filter(
      (l) =>
        (l.type === "Group" || l.type === "Frame") &&
        l.layers &&
        l.layers.length > 1,
    )
    .forEach((l) => {
      const key = l.name.replace(/\d+/g, "").trim();
      names[key] = (names[key] || 0) + 1;
    });
  Object.entries(names)
    .filter(([, n]) => n >= 3)
    .forEach(([key, n]) =>
      findings.push({
        layer: key,
        what: n + " hand-built copies: make a component",
      }),
    );
  const empties = sketch
    .find("SymbolInstance", frame)
    .filter((i) => EMPTY_STATE.test(kindOf(i)));
  empties.forEach((e) => {
    const area =
      (e.parent && e.parent.id !== frame.id && e.parent.parent) || frame;
    const rows = sketch.find("*", area).filter((x) => ROW.test(x.name));
    if (rows.length) add(e, "empty state beside " + rows.length + " rows");
  });
  console.log(
    JSON.stringify({
      ok: true,
      frame: frame.name,
      matched: {
        emptyStates: empties.length,
        rows: sketch.find("*", frame).filter((x) => ROW.test(x.name)).length,
      },
      count: findings.length,
      shown: Math.min(findings.length, 60),
      findings: findings.slice(0, 60),
    }),
  );
}
```

**Geometry audit.** It finds toolbar controls off one centre line or of mixed heights, toolbar
fields that show a label above them, two toolbar rows stacked on each other, and tab bars that fill
only part of their row. `CONTROL` names the field components, the only ones whose label counts, so
chips are not read as fields; `LABEL` names the label layer of a field; `TOOLBAR` names everything that sits in a toolbar; `TAB` names one tab
of a tab bar.

```javascript
const sketch = require("sketch");
const DOC_ID = "<document id>";
const FRAME_ID = "<frame id>";
const CONTROL = /Control\//;
const TOOLBAR = /(Control|Button|Chip|Tab)\b/;
const TAB = /Tab\b/;
const LABEL = /^Label$/;
const doc = sketch.Document.getDocuments().find((d) => d.id === DOC_ID);
const frame = doc ? sketch.find("#" + FRAME_ID, doc)[0] : undefined;
const findings = [];
const add = (layer, what) =>
  findings.push({ layer: layer.name + " " + layer.id.slice(0, 8), what });
const kindOf = (i) =>
  i.master
    ? (i.master.parent && i.master.parent.type !== "Page"
        ? i.master.parent.name + "/"
        : "") + i.master.name
    : "";
const isCtl = (i) => i.type === "SymbolInstance" && TOOLBAR.test(kindOf(i));
const labelShown = (i) => {
  if (!CONTROL.test(kindOf(i))) return false;
  const label = (o) => o.affectedLayer && LABEL.test(o.affectedLayer.name);
  const shown = i.overrides.find((o) => label(o) && o.property === "isVisible");
  const text = i.overrides.find(
    (o) => label(o) && o.property === "stringValue",
  );
  return (!shown || shown.value !== false) && text && text.value;
};
const ctlCount = (x) =>
  sketch.find("SymbolInstance", x).filter(isCtl).length + (isCtl(x) ? 1 : 0);
if (!doc) {
  console.log(
    JSON.stringify({
      ok: false,
      error: "document not found: is the file open?",
    }),
  );
} else if (!frame) {
  console.log(JSON.stringify({ ok: false, error: "frame not found" }));
} else {
  sketch.find("*", frame).forEach((l) => {
    if (l.type === "SymbolInstance" || !l.layers || l.layers.length < 2) return;
    const kids = l.layers.filter((k) => !k.hidden);
    if (!kids.length) return;
    const ctlKids = kids.filter(
      (k) =>
        isCtl(k) ||
        (k.layers &&
          sketch.find("SymbolInstance", k).some(isCtl) &&
          k.frame.height <= 70),
    );
    const mid = (k) => k.frame.y + k.frame.height / 2;
    const horizontal = l.stackLayout
      ? l.stackLayout.direction === 0
      : kids.every((k) => Math.abs(mid(k) - mid(kids[0])) < 30);
    if (horizontal && ctlKids.length >= 2) {
      const centres = ctlKids.map((k) => Math.round(mid(k)));
      if (Math.max(...centres) - Math.min(...centres) > 2)
        add(l, "toolbar controls not on one centre line: " + centres.join(","));
      const heights = [
        ...new Set(ctlKids.map((k) => Math.round(k.frame.height))),
      ];
      if (heights.length > 1)
        add(l, "toolbar controls of different heights: " + heights.join(","));
      sketch
        .find("SymbolInstance", l)
        .filter(labelShown)
        .forEach((i) => add(i, "toolbar field shows a label above it"));
    }
    const tabs = kids.filter(
      (k) => k.type === "SymbolInstance" && TAB.test(kindOf(k)),
    );
    if (tabs.length >= 3 && l.parent && l.parent.frame) {
      const used = l.frame.width / l.parent.frame.width;
      const beside = l.parent.layers
        ? l.parent.layers.filter(
            (s) =>
              s.id !== l.id &&
              !s.hidden &&
              Math.abs(s.frame.y - l.frame.y) < l.frame.height,
          ).length
        : 0;
      if (used < 0.98 && beside === 0)
        add(
          l,
          "tab bar uses " +
            Math.round(used * 100) +
            "% of its row with nothing beside it",
        );
    }
  });
  sketch
    .find("*", frame)
    .filter((l) => l.layers && l.stackLayout && l.stackLayout.direction === 1)
    .forEach((v) => {
      const k = v.layers.filter((x) => !x.hidden);
      for (let i = 0; i < k.length - 1; i++) {
        const both = ctlCount(k[i]) >= 2 && ctlCount(k[i + 1]) >= 2;
        if (both && k[i].frame.height < 90 && k[i + 1].frame.height < 90)
          add(v, "two toolbar rows: " + k[i].name + " / " + k[i + 1].name);
      }
    });
  console.log(
    JSON.stringify({
      ok: true,
      frame: frame.name,
      matched: {
        controls: sketch.find("SymbolInstance", frame).filter(isCtl).length,
        tabs: sketch
          .find("SymbolInstance", frame)
          .filter((i) => TAB.test(kindOf(i))).length,
      },
      count: findings.length,
      shown: Math.min(findings.length, 40),
      findings: findings.slice(0, 40),
    }),
  );
}
```

Both over-report: decorative groups, icons drawn as shapes, rows that only look like toolbars. The
checker keeps the real findings and drops the rest with a word of why. A typed colour equal to a
variable's value passes the fill check.

## Figma

Notes for Figma come later, once the loop has run there.
