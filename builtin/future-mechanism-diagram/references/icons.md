# Select optional icons

Use icons for specific objects the reader needs to recognize. Match the
object's scientific meaning first. For example, a plain beaker and a beaker
with a stir bar describe different setups. If Bioicons has no suitable match
for the field or object, draw that object with native shapes.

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
links. Fetch only the selected icons. The helper saves the original SVGs
under `assets/bioicons/` and reports their paths. If the index or SVG is
unavailable, continue with native shapes through the same local MCP.

Use the best matching icon directly when its meaning is clear. When the
researcher asks to choose, show two or three relevant candidates with their
source links and differences. Ask about meaningful distinctions if an
unresolved choice would change the mechanism or the setup being depicted.

## Embed and credit

Give the icon a stable object ID and embed the local SVG in an image object
whose aspect ratio follows the SVG viewBox. When constructing page XML,
read and encode the file in the page-building routine. For an image cell,
draw.io uses a style of the form
`shape=image;imageAspect=1;aspect=fixed;image=data:image/svg+xml,<base64>;`.
Use the Base64 payload after the comma in the XML style. Keep the payload
out of tool output and keep labels, mechanism geometry, and connectors as
separate draw.io objects. Save and read back the page with the existing MCP.

In the evidence note, list the used icon's object ID, title, author, source
URL, license, and any visual edits. Include the required CC BY credit and
describe modifications when applicable. Link the saved source SVGs so the
researcher can edit or replace them later.

[Bioicons catalog conventions](https://github.com/duerrsimon/bioicons/blob/main/CONTRIBUTING.md) ·
[Icon credit guidance](https://github.com/duerrsimon/bioicons#credits) ·
[Editing imported images in draw.io](https://www.drawio.com/docs/manual/insert/add-images/)
