---
version: 0.3.7
name: future-mechanism-diagram
description: >
  Create, revise, and check editable draw.io mechanism diagrams for research across
  disciplines. Use for diagrams of processes, interactions, and causal mechanisms
  based on papers, notes, or a researcher's hand-edited figure. Deliver the editable
  file and traceable evidence.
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

## Dependencies

- **Drawing requires** the FutureOS `future mcp` CLI and the official local draw.io MCP
  (`@drawio/mcp`) with `list_pages`, `get_page`, and `set_page`. Use the
  `future-mcp` skill for MCP discovery, registration, and tool calls.
- **The standard local MCP launch** uses Node.js, npm, and npx. Reuse a
  compatible runtime. Load `future-software-install`
  when a compatible runtime must be set up or repaired.
- **Literature checks** use `future-paper` when the supplied material leaves a
  mechanism uncertain or a paper, figure, or citation needs to be retrieved.
- **Optional illustrations** use the public Bioicons catalog when it has a
  useful representation of a specific object in the figure.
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

1. Inspect the supplied papers or notes. Use `future-paper` to resolve gaps in
   the evidence. Find the relevant passage, figure, or dataset by its citation,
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
2. Prepare a workspace `.drawio` draft with empty pages and stable IDs using the
   [official file format](https://www.drawio.com/docs/reference/file-format/).
   When an icon can make a specific object clearer, follow
   [the optional icon workflow](references/icons.md) to select a matching asset.
   Write each complete page through the local MCP's `set_page` tool. Give each
   entity and connector a stable ID. Use native shapes, text, and connectors
   with source and target IDs so the researcher can keep editing them.
3. Save a companion Markdown evidence table keyed by page and connector ID. Give
   each key relationship a source and a locator such as a figure or section number.
   Include a **Needs researcher review** section for remaining questions. Identify
   the affected object or connector, what is unresolved, and how the figure
   handles it.
   Include a deduplicated **References cited** section for the papers actually cited.
   Verify the author or issuing organization, title, year, and publication
   venue. Include a stable link or identifier, such as a DOI or report number,
   and connect each source to the claims it supports.
   When an original figure is directly used as a reference and the source makes
   the image available for download, save a local copy in the workspace. Link
   it from the evidence note with the original URL, figure or panel number,
   and credit. Record the license when stated and which parts informed the new
   drawing. If it cannot be downloaded, link to the figure or its location in
   the paper.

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

Link to the editable file, the evidence note, and any downloaded source figures.
When the diagram uses icons, put the icon credits in the evidence note and
include the source SVGs for later editing.
Add a short **How to edit** note specific to this drawing. Name the page to
edit when there are several, explain how to update labels or move connected
objects, and describe any groups the researcher can move together. For the
opening instructions, follow [the file association reference](references/opening.md).
Recommend double-click only when the user's desktop resolves this `.drawio`
file to draw.io Desktop.
