# Look up and select icons

Use icons for specific objects the reader needs to recognize. Match the
object's scientific meaning first. Start with the objects that contribute
most to the explanation. If an exact technical term returns no match, try a
more general depiction when it would still be accurate. Use native shapes
where the figure needs an exact structure or a standard schematic symbol.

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

## Embed and verify

Embed images used on the figure by default for a portable `.drawio`.
Keep source assets separately when permitted so the researcher can replace
them, and put evidence and asset URLs in the companion note. Prefer a
standalone SVG for vector artwork. For large raster images, choose a
resolution that preserves the details needed at the intended figure size.
For a controlled workspace with large or frequently updated images, a linked
image can be appropriate. Use a stable location the intended editor and
recipients can reach, and document the dependency. A machine-local path
depends on that machine and editor. [Adding images in draw.io](https://www.drawio.com/docs/manual/insert/add-images/)

Give the image cell a stable ID and preserve the asset's aspect ratio.
Keep labels, mechanism geometry, and connectors as separate draw.io objects.
Use a self-contained SVG with its required definitions or an appropriate
raster file. Read the selected file as bytes and Base64-encode it.

Use draw.io's comma form inside an `mxCell` style.

```text
shape=image;imageAspect=1;aspect=fixed;image=data:image/svg+xml,<base64>;
shape=image;imageAspect=1;aspect=fixed;image=data:image/png,<base64>;
```

A standard browser URI like `data:image/svg+xml;base64,<base64>` breaks the
style. draw.io splits `style` on semicolons first, so the value of `image`
ends at `data:image/svg+xml` and the payload falls into another token.
XML-escaping the semicolon has the same result after XML parsing, and changing
SVG to PNG leaves the tokenization error in place. draw.io restores the
`;base64,` marker after parsing the style. Apply the comma form to the
`image` style value only. A data URI inside the decoded SVG follows SVG
and browser conventions. [draw.io cell style syntax](https://github.com/jgraph/drawio/wiki/Styles)

Write the page with MCP `set_page` and read the saved page back with
`get_page`. For each image intended to be embedded, split the saved
`style` on semicolons, isolate the complete `image` token, and strictly
decode the Base64 from that token. Confirm the declared format, compare the
decoded content with the chosen asset or crop, and check that an SVG is
standalone. A payload found somewhere in the raw XML can decode even when
the saved `image` token is broken. Keep payloads out of tool output.

When Python 3 is available, use the saved page checker with a repeatable
`--embedded-image` for the expected object IDs.

```sh
python3 "<skill-dir>/scripts/check-page-layout.py" "<saved-page.xml>" --embedded-image "<image-id>"
```

The checker verifies the token and payload, the SVG root, and the PNG signature.
It checks the saved data as XML. Apply the same checks with the tools available
when Python is unavailable. If a token fails, fix it before trying a different
image format, save with MCP, and check the readback again. Preserve the object's
ID and any connector bindings when replacing an image.

Apply the skill's [external material rules](external-material.md)
to each used icon. Use its draw.io object ID to locate it in the evidence
note and link the saved SVG for later editing.

[Editing imported images in draw.io](https://www.drawio.com/docs/manual/insert/add-images/)
