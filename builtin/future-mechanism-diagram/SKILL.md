---
version: 0.7.1
name: future-mechanism-diagram
description: >
  Create, revise, and check editable draw.io mechanism diagrams for research across
  disciplines. Use for diagrams of processes, interactions, and causal mechanisms
  based on papers, notes, sketches, supplied artwork, or a hand-edited figure.
  Deliver the editable file and traceable evidence.
metadata:
  requires:
    bins: [future]
    mcp:
      - package: "@drawio/mcp"
        tools: [list_pages, get_page, set_page]
  orchestrates:
    - future-mcp
    - future-software-install
    - future-paper
category: docs
---

# Scientific Mechanism Diagrams

Deliver the editable `.drawio` and its evidence table. Skip preview generation
for both delivery and internal layout checks. This includes rendering, PNG or
SVG export, screenshots, preview links, and launching draw.io Desktop or a
browser to inspect the diagram. Validate the layout from the saved diagram XML.
Apply the [external material rules](#external-material) to every drawing and
revision that uses reference figures or third-party assets.

## Score or compare saved figures

When the researcher asks for a score or a version comparison, use the fixed
[mechanism diagram scoring rubric](references/scoring.md). For a read-only
review, inspect the saved `.drawio` XML and the companion evidence files
directly when available. Use the [page bounds check](references/page-layout.md)
when assessing layout. Use the drawing setup for requests that create or modify
the figure.

## Dependencies

- **Drawing requires** the FutureOS `future mcp` CLI and the official local draw.io MCP
  (`@drawio/mcp`) with `list_pages`, `get_page`, and `set_page`. Use the
  `future-mcp` skill for MCP discovery, registration, and tool calls.
- **The standard local MCP launch** uses Node.js, npm, and npx. Reuse a
  compatible runtime. Load `future-software-install`
  when a compatible runtime must be set up or repaired.
- **Literature checks** use `future-paper` when the supplied material leaves a
  mechanism uncertain or a paper, figure, or citation needs to be retrieved.
- **Optional library illustrations** come from the FutureOS asset mirror,
  which serves Bioicons, SciDraw, and Sciicons. Use the Node runtime already
  resolved for draw.io setup.
- **Manual editing** uses draw.io Desktop or the draw.io web editor when the
  researcher opens the delivered file.

## Prepare the drawing tools

Follow [the setup reference](references/setup.md) to verify the local draw.io
MCP. Reuse a working server. If MCP is missing or broken, set it up or repair
it automatically through the shared FutureOS registry. If a compatible Node.js
and npm pair is missing, prepare a portable Node LTS runtime first. Verify the
MCP handshake and the three local page tools before creating or editing a
figure. If setup or verification fails, end the drawing task and report the
specific blockage and how to resolve it. Report the versions used after a
successful setup.

## Draft from evidence

1. Start with the researcher's supplied assets and sketches. Use a sketch as
   the first reference for layout, grouping, sequence, and visual emphasis.
   State the question the figure answers. Lay out the shortest supported path
   from the trigger or input through intermediate changes to the outcome. Add
   branches and experimental context where they explain that path. Use separate
   panels for contrasting conditions when that makes the comparison clearer.
   Align comparable objects across panels and reuse color and line meanings.
2. Inspect the accompanying papers or notes. Use `future-paper` to resolve gaps
   in the evidence. Find the relevant passage, figure, or dataset by its citation,
   DOI, or another stable identifier. For each key relationship, name what the
   connector carries or does, such as particle transport, a reaction, or a
   feedback signal. Check the arrow's direction and exact destination. Where
   applicable, check identities, equations, conserved quantities, and units.
   Keep conditions that qualify a claim visible in its label or the caption.
   Label abstract-only evidence and distinguish observed results, model-based
   or indirect inferences, and proposed mechanisms.
   Ask the researcher a focused question when their answer would change the model
   or a key relationship. Continue with the supported parts. Mark unresolved
   relationships as tentative or omit them from the confirmed path. For
   tentative relationships shown in the diagram, use a distinct line style
   or note beside the relationship and explain it in the legend if needed.
3. Prefer suitable assets supplied by the researcher. For physical objects
   where an illustration helps identify a structure or explain a step, use the
   [icon lookup workflow](references/icons.md) before placing the artwork.
   Retrieve the search index first and download an archive only after selecting
   a suitable icon. Keep the illustration style consistent across the figure,
   following any style direction the researcher gives. Use native shapes where
   they give the exact geometry, labels, or symbols the researcher needs to
   edit, such as circuit symbols and plot annotations. A native-only request
   or a diagram of abstract relationships can proceed directly to native shapes.
4. Prepare a workspace `.drawio` draft with empty pages and stable IDs using the
   [official file format](https://www.drawio.com/docs/reference/file-format/).
   Write each complete page through the local MCP's `set_page` tool. Give each
   entity and connector a stable ID. Group parts that are likely to move
   together, such as a device, region, or inset. Keep scientific labels as
   independent text objects. Bind key connectors at both ends to the objects
   they connect so they follow those objects during edits. Use fixed coordinates
   for intentionally geometric elements such as axis ticks and plotted curves.
   Keep an embedded SVG independently selectable for moving or replacement.
   Use native shapes for parts the researcher needs to edit individually inside
   draw.io.
5. Save a companion Markdown evidence table keyed by page and object or connector
   ID. Give each key relationship, and each significant claim in a node, equation,
   or legend, a source and a locator such as a figure or section number.
   Include a **Needs researcher review** section for remaining questions. Identify
   the affected object or connector, what is unresolved, and how the figure
   handles it.
   Include a deduplicated **References cited** section for the papers actually cited.
   Verify the author or issuing organization, title, year, and publication
   venue. Include a stable link or identifier, such as a DOI or report number,
   and connect each source to the claims it supports.

## External material

- **Researcher-supplied material.** Identify original work as
  researcher-supplied in the evidence note. Apply the asset credit rules to
  third-party material that the researcher supplied.
- **Reference figures.** Credit the original source with a link, figure or
  panel number, and the parts that informed the drawing. Save the source
  figure in the workspace when the provider makes it available for download,
  and link the local copy in the evidence note. Record the license when stated.
  If download is unavailable, link to the figure or its location in the paper.
- **Assets used in the figure.** Before embedding or adapting an external
  icon, photograph, illustration, or figure panel, confirm the terms for that
  specific asset from its source or documented permission. Check that they
  cover the intended reuse and any modification. If the terms are unclear
  or unsuitable, use a suitable licensed asset or create an original graphic
  with native draw.io shapes.
- **Credits and source files.** In the evidence note, record every reused
  asset's title, author or rights holder, source URL, license or permission,
  figure location, and changes. Include the required credit and give the
  researcher copy-ready caption wording when the license calls for it. Keep
  source copies for later editing when their terms allow. On revision, carry
  forward existing credits and update entries for assets added, replaced,
  modified, or removed.

## Continue from a hand-edited file

1. Treat the latest `.drawio` saved by the researcher as the current artwork.
   Follow [the revision reference](references/revision.md) to find the intended
   page and object through MCP. Confirm its label, type, or endpoints when
   similar objects could be confused.
2. Make a workspace review copy of the source, then change only the requested
   objects or connectors. Update the evidence table for relationships whose
   meaning or evidence changed, including the affected citations and review
   questions.
3. Present the editable review copy and identify the changed objects.

## Verify and deliver

Read the final saved page through the local draw.io MCP before delivery.
Follow the main path in the saved XML. Confirm that arrowheads reach the
intended structures and that labels, equations, legends, and evidence rows
agree on each claim and its scope. Inspect endpoint bindings, page bounds,
and overlaps detectable from object geometry and connector waypoints. Follow
the [page bounds check](references/page-layout.md) on every changed page. Resolve
grouped objects using the saved coordinate mode, then compare the full content
extent with the intended page. Correct unintended outliers and read back the
page again before delivery. Check that key labels fit their available space,
using the intended figure width when known. Match the embedded assets to
their credits. Summarize any questions the researcher still needs to resolve.

Link to the editable file, the evidence note, and any saved reference figures
or source assets.
Add a short **How to edit** note specific to this drawing. Name the page to
edit when there are several, explain how to update labels or move connected
objects, and describe any groups the researcher can move together. Note any
fixed lines that need manual adjustment when a related object moves, and how
to replace any embedded illustration likely to be revised. For the
opening instructions, follow [the file association reference](references/opening.md).
Recommend double-click only when the user's desktop resolves this `.drawio`
file to draw.io Desktop.
