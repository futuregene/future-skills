# Look up and select icons

Use icons for specific objects the reader needs to recognize. Match the
object's scientific meaning first. Select up to three concrete objects for
the first lookup. If an exact technical term returns no match, try the
corresponding generic structure when it would still be accurate. For example,
a generic membrane can help orient a diagram even when the named transporter
has no matching icon. Use native shapes for named molecules unless a matching
illustration exists, or when the figure needs an explicit schematic symbol.

## Search and download

Choose the library that is likely to depict the specific object accurately.
Bioicons is a good starting point for cells, tissues, organs, and common lab
supplies. It includes some Servier Medical Art SVGs. SciDraw is a good starting
point for model organisms, neuroscience, and experimental or imaging
equipment. Try the other library when the first result set has no suitable
match.

From the drawing workspace, use the Node executable resolved during
[MCP setup](setup.md). Replace `<skill-dir>` with the installed skill's
absolute directory. Search for a concrete object using a short English query.

```sh
node "<skill-dir>/scripts/bioicons.mjs" search "beaker water"
node "<skill-dir>/scripts/bioicons.mjs" fetch "<candidate-id>"
node "<skill-dir>/scripts/scidraw.mjs" search "confocal microscope"
node "<skill-dir>/scripts/scidraw.mjs" fetch "<candidate-id>"
```

Bioicons uses a workspace-cached catalog. SciDraw searches its public API and
returns up to five licensed SVG candidates. Check that a plausible candidate
represents the intended object, then fetch the selected ID with the same
helper that returned it. The helpers save the original SVGs under
`assets/bioicons/` or `assets/scidraw/` and report their paths. Use the SciDraw
fetch result for credits. It has the full author list, artwork page, license
link, and DOI when available. Credit Bioicons assets under the license of
the specific entry, including the recorded version for a Servier asset.

When the sources are unavailable or there is no scientifically suitable match,
use native shapes through the same local draw.io MCP and record the brief
reason in the evidence note.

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
[SciDraw API](https://scidraw.io/api/schema/) · [SciDraw licensing](https://scidraw.io/licensing) ·
[Editing imported images in draw.io](https://www.drawio.com/docs/manual/insert/add-images/)
