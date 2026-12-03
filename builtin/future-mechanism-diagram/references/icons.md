# Look up and select icons

Use icons for specific objects the reader needs to recognize. Match the
object's scientific meaning first. Select up to three concrete objects for
the first lookup. If an exact technical term returns no match, try the
corresponding generic structure when it would still be accurate. For example,
a generic membrane can help orient a diagram even when the named transporter
has no matching icon. Use native shapes for named molecules unless a matching
illustration exists, or when the figure needs an explicit schematic symbol.

## Search and download

From the drawing workspace, run the bundled helper with the compatible Node
executable resolved during [MCP setup](setup.md). Replace `<skill-dir>` with the
installed skill's absolute directory. Search for a concrete object using a
short English query.

```sh
node "<skill-dir>/scripts/bioicons.mjs" search "beaker water"
node "<skill-dir>/scripts/bioicons.mjs" fetch "<candidate-id>"
```

The helper caches the public index in the workspace and returns up to five
matching CC0 or CC BY icons, with IDs, names, authors, licenses, and source
links. Check the visual meaning of each plausible match before using it.
Fetch only the selected icons. The helper saves the original SVGs
under `assets/bioicons/` and reports their paths. If the index or SVG is
unavailable, or the matches would misrepresent the object, continue with
native shapes through the same local MCP. When a lookup yielded no usable
icon, record the brief reason in the evidence note.

Use the best matching icon directly when its meaning is clear. When the
researcher asks to choose, show two or three relevant candidates with their
source links and differences. Ask about meaningful distinctions if an
unresolved choice would change the mechanism or the setup being depicted.

## Embed

Give the icon a stable object ID and embed the local SVG in an image object
whose aspect ratio follows the SVG viewBox. When constructing page XML,
read and encode the file in the page-building routine. For an image cell,
draw.io uses a style of the form
`shape=image;imageAspect=1;aspect=fixed;image=data:image/svg+xml,<base64>;`.
Use the Base64 payload after the comma in the XML style. Keep the payload
out of tool output and keep labels, mechanism geometry, and connectors as
separate draw.io objects. Save and read back the page with the existing MCP.

Apply the skill's [external material rules](../SKILL.md#external-material)
to each used icon. Use its draw.io object ID to locate it in the evidence
note and link the saved SVG for later editing.

[Bioicons catalog conventions](https://github.com/duerrsimon/bioicons/blob/main/CONTRIBUTING.md) ·
[Icon credit guidance](https://github.com/duerrsimon/bioicons#credits) ·
[Editing imported images in draw.io](https://www.drawio.com/docs/manual/insert/add-images/)
