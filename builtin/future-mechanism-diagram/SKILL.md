---
version: 0.5.0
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
   Inspect the accompanying papers or notes. Use `future-paper` to resolve gaps
   in the evidence. Find the relevant passage, figure, or dataset by its citation,
   DOI, or another stable identifier. For each key relationship, use the field's
   terminology to state what the connector means, such as transport, reaction,
   feedback, or causal influence. Verify its direction and whether the evidence
   applies to the system and conditions shown. Record any scale, assumptions,
   or experimental, observational, or modeling context that affects the claim. Label
   abstract-only evidence and distinguish observed results, model-based or
   indirect inferences, and proposed mechanisms.
   Ask the researcher a focused question when their answer would change the model
   or a key relationship. Continue with the supported parts. Mark unresolved
   relationships as tentative or omit them from the confirmed path.
2. Prefer suitable assets supplied by the researcher. For remaining physical
   objects in new or redrawn figures, use the [icon lookup workflow](references/icons.md)
   before laying out the page. Retrieve the search index first and download an
   archive only after selecting a suitable icon. Keep the illustration style
   consistent across the figure, following any style direction the researcher
   gives. A native-only request or a diagram of abstract relationships can
   proceed directly to native shapes.
3. Prepare a workspace `.drawio` draft with empty pages and stable IDs using the
   [official file format](https://www.drawio.com/docs/reference/file-format/).
   Write each complete page through the local MCP's `set_page` tool. Give each
   entity and connector a stable ID. Use native shapes, text, and connectors
   with source and target IDs so the researcher can keep editing them.
4. Save a companion Markdown evidence table keyed by page and connector ID. Give
   each key relationship a source and a locator such as a figure or section number.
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

Verify that evidence rows describe what the final connectors actually link.
Read the final saved page through the local draw.io MCP before delivery.
Inspect its XML for valid endpoints, page bounds, and overlaps detectable from
object geometry and connector waypoints. Summarize any questions the
researcher still needs to resolve.

Link to the editable file, the evidence note, and any saved reference figures
or source assets. Check the credits against the assets in the final file.
Add a short **How to edit** note specific to this drawing. Name the page to
edit when there are several, explain how to update labels or move connected
objects, and describe any groups the researcher can move together. For the
opening instructions, follow [the file association reference](references/opening.md).
Recommend double-click only when the user's desktop resolves this `.drawio`
file to draw.io Desktop.
