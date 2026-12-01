---
version: 0.3.1
name: future-mechanism-diagram
description: >
  Create, revise, and check editable scientific mechanism diagrams and biological pathways
  in draw.io. Use for .drawio drafts from papers or notes, or to continue revising a
  researcher's hand-edited mechanism figure. Deliver the editable file and traceable evidence.
category: docs
---

# Scientific Mechanism Diagrams

Deliver the editable `.drawio` and its evidence table. Skip preview generation
for both delivery and internal layout checks. This includes rendering, PNG or
SVG export, screenshots, preview links, and launching draw.io Desktop or a
browser to inspect the diagram. Validate the layout from the saved diagram XML.

## Prepare the drawing tools

Follow [the setup reference](references/setup.md) to verify the local draw.io
MCP. Reuse a working server. If MCP is missing or broken, set it up or repair
it through the registry selected by FutureOS. If a compatible Node.js and npm
pair is missing, prepare a portable Node LTS runtime first. Verify the MCP
handshake and the three local page tools before creating or editing a figure.
If authorized setup or verification fails, end the drawing task and report the
specific blockage and how to resolve it. Report the versions used after a
successful setup.

## Draft from evidence

1. Inspect the supplied papers or notes. Use the installed `future-paper` Skill
   to search unresolved scientific questions. Retrieve the relevant passage by DOI
   or PMID and check whether the result supports the specific arrow, direction,
   organism, cell type, and experimental conditions. Label abstract-only evidence
   and distinguish hypotheses and cross-species inference from direct evidence.
   Ask the researcher a focused question when their answer would change the model
   or a key relationship. Continue with the supported parts. Mark unresolved
   relationships as tentative or omit them from the confirmed path.
2. Prepare a workspace `.drawio` draft with empty pages and stable IDs using the
   [official file format](https://www.drawio.com/docs/reference/file-format/).
   Write each complete page through the local MCP's `set_page` tool. Give each
   entity and connector a stable ID. Use native shapes, text, and connectors
   with source and target IDs so the researcher can keep editing them.
3. Save a companion Markdown evidence table keyed by page and connector ID. Give
   each key relationship a source and a locator such as a figure or section number.
   Include a **Needs researcher review** section for remaining questions. Identify
   the affected cell, what is unresolved, and how the figure currently handles it.
   Include a deduplicated **References cited** section for the papers actually cited.
   Verify authors, title, year, venue, and DOI or PMID with a link. Link each paper
   to the claims it supports so the researcher can reuse the bibliography in a manuscript.

## Continue from a hand-edited file

1. Treat the latest `.drawio` saved by the researcher as the current artwork.
   Follow [the revision reference](references/revision.md) to find the intended
   page and object through MCP. Confirm its label, type, or endpoints when
   similar objects could be confused.
2. Make a workspace review copy of the source, then change only the requested
   cells. Update the evidence table for relationships whose meaning or evidence
   changed, including the affected citations and review questions.
3. Present the editable review copy and identify the changed objects.

## Verify and deliver

Verify that evidence rows describe what the final connectors actually link.
Read the final saved page through the local draw.io MCP before delivery.
Inspect its XML for valid endpoints, page bounds, and overlaps detectable from
cell geometry and edge waypoints. Summarize any questions the researcher still
needs to resolve.

Check for draw.io Desktop using file or installation metadata. Detect it on the
local machine being inspected, without launching the app. Use the result only
to decide which manual editing guidance to include with the files.

- **macOS:** Look for `drawio` on PATH and `draw.io.app` in `/Applications` or
  the user's Applications folder. For custom locations, query Spotlight for
  bundle ID `com.jgraph.drawio.desktop` and confirm the bundle executable exists.
- **Windows:** Look for `draw.io.exe` on PATH, in the `draw.io` directories
  under Program Files, and under `%LOCALAPPDATA%\Programs\draw.io`. Check
  installed app or Start menu records for Store and custom installs.
- **Linux:** Look for `drawio` on PATH and in application launchers. When
  available, check installed Flatpak ID `com.jgraph.drawio.desktop` and Snap
  package `drawio`. An AppImage may be registered by a desktop launcher.

If Desktop is missing or cannot be confirmed on the user's machine, include the
[official draw.io web editor in Device mode](https://app.diagrams.net/?local=1).
Tell the researcher to open their downloaded `.drawio` using **File → Open From
→ Device**. Also provide the
[official Desktop download](https://github.com/jgraph/drawio-desktop/releases/latest)
for offline editing. A remote agent's app inventory applies to that host. Treat
custom or portable installs outside the checked locations as unconfirmed.
