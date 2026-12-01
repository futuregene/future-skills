---
version: 0.1.5
name: future-mechanism-diagram
description: >
  Create, revise, and check editable scientific mechanism diagrams and biological pathways
  in draw.io. Use for .drawio drafts from papers or notes, or to continue revising a
  researcher's hand-edited mechanism figure. Deliver a rendered preview and traceable evidence.
category: docs
---

# Scientific Mechanism Diagrams

## Prepare the drawing tools

Load the installed `future-mcp` Skill for MCP server discovery, status checks, tool
schemas, calls, and error handling. On a drawing or revision request, follow
[the setup reference](references/setup.md) to check for a newer official draw.io MCP
release even when an installed server works. Default to a shared installation
under the active FutureOS home so new workspaces can reuse it. Follow the
requested scope and report the actual runtime path. If a prerequisite is blocked,
explain the specific failure and continue with evidence or native draw.io XML
when useful.

## Draft from evidence

1. Inspect the supplied papers or notes. Use the installed `future-paper` Skill
   to search unresolved scientific questions. Retrieve the relevant passage by DOI
   or PMID and check whether the result supports the specific arrow, direction,
   organism, cell type, and experimental conditions. Label abstract-only evidence
   and distinguish hypotheses and cross-species inference from direct evidence.
   Ask the researcher a focused question when their answer would change the model
   or a key relationship. Continue with the supported parts. Mark unresolved
   relationships as tentative or omit them from the confirmed path.
2. Create a native `.drawio` in the workspace following the
   [official file format](https://www.drawio.com/docs/reference/file-format/).
   Give each page, entity, and connector a stable ID. Use native shapes, text, and
   connectors with source and target IDs so the researcher can keep editing them.
3. Save a companion Markdown evidence table keyed by page and connector ID. Give
   each key relationship a source and a locator such as a figure or section number.
   Include a **Needs researcher review** section for remaining questions. Identify
   the affected cell, what is unresolved, and how the figure currently handles it.
   Include a deduplicated **References cited** section for the papers actually cited.
   Verify authors, title, year, venue, and DOI or PMID with a link. Link each paper
   to the claims it supports so the researcher can reuse the bibliography in a manuscript.

## Continue from a hand-edited file

1. Treat the latest `.drawio` saved by the researcher as the current artwork. Use
   `list_pages` and `get_page` to find the intended page and object. Confirm its
   label, type, or endpoints when similar objects could be confused.
2. Make a workspace review copy of the source, then change only the requested cells.
   For `set_page`, pass the complete XML of the target page with the scoped edit
   applied. Update the evidence table only for relationships whose meaning or evidence
   changed, including the affected citations and review questions. Follow
   [the revision reference](references/revision.md) for the JSONL calls and verification.
3. Present the editable review copy and identify the changed objects.

## Verify and deliver

Verify that evidence rows describe what the final connectors actually link. Check
for draw.io Desktop and follow [the preview reference](references/preview.md) to
export the final draft or revision as SVG or PNG. Inspect the rendered labels and
arrows for overlap. If Desktop is missing, give the official download link and
manual export guidance. Deliver the editable file, preview when available, and
evidence table. Summarize any questions the researcher still needs to resolve.
