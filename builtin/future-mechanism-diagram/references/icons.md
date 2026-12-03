# Look up and select icons

Use icons for specific objects the reader needs to recognize. Match the
object's scientific meaning first. Select up to three concrete objects for
the first lookup. If an exact technical term returns no match, try the
corresponding generic structure when it would still be accurate. For example,
a generic membrane can help orient a diagram even when the named transporter
has no matching icon. Use native shapes for named molecules unless a matching
illustration exists, or when the figure needs an explicit schematic symbol.

## Search and download

Use suitable artwork supplied by the researcher first. Let their sketch or
existing figure guide the composition and illustration style. For objects
still missing, choose the library likely to depict the object accurately.
Bioicons covers cells, tissues, organs, and common lab supplies. SciDraw
covers model organisms, neuroscience, and experimental or imaging equipment.
Sciicons can add circuit symbols, materials and physics illustrations,
analytical chemistry, and machine learning.

Prefer assets from the same original collection, artist, or series within
one figure. Check line weight, palette, and whether they are flat icons or
detailed illustrations. Some libraries aggregate multiple artists, so use the
returned author and source library to keep a style together. Look in another
library for a missing object if the candidate fits the figure. Follow an
explicit request for mixed styles or a particular illustration.

From the drawing workspace, use the Node executable resolved during
[MCP setup](setup.md). Replace `<skill-dir>` with the installed skill's
absolute directory. Search for a concrete object using a short English query.

```sh
node "<skill-dir>/scripts/research-assets.mjs" search bioicons "stomach" --style "Servier"
node "<skill-dir>/scripts/research-assets.mjs" search scidraw "confocal microscope"
node "<skill-dir>/scripts/research-assets.mjs" search sciicons "HPLC chromatogram"
node "<skill-dir>/scripts/research-assets.mjs" fetch bioicons "<candidate-id>" "<another-id-from-the-same-library>"
```

Search downloads or reuses the selected library's JSON index from
`https://dl.future-os.cn/draw/` and returns matching SVG candidates. Check
what a candidate depicts, then fetch selected IDs using the library that
returned them. Fetch uses the index to validate IDs before downloading the
matching ZIP. The helper verifies the ZIP and selected file against the
index, caches the ZIP in the workspace, and saves only selected SVGs under
`assets/<library>/`. It returns each local file path and the source, author,
license, credit, and DOI when available. The mirror supplies the file bytes
and the original source supplies the artwork credit.

If a selected SVG fails validation, try another scientifically suitable
candidate. If the mirror is unavailable or no suitable icon exists, use
researcher-supplied assets or native shapes through the same local draw.io
MCP. Record the brief reason in the evidence note.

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

[Editing imported images in draw.io](https://www.drawio.com/docs/manual/insert/add-images/)
