---
version: 0.1.1
name: future-mechanism-diagram
description: >
  Create, revise, and check editable scientific mechanism diagrams and biological pathways
  in draw.io. Use for .drawio drafts from papers or notes, or to continue revising a
  researcher's hand-edited mechanism figure. Set up and start the local draw.io MCP on first use.
category: docs
---

# Scientific Mechanism Diagrams

## Prepare the drawing tools

Load the installed `future-mcp` Skill for MCP server discovery, status checks, tool
schemas, calls, and error handling. On a drawing or revision request, use
[the setup reference](references/setup.md) for draw.io-specific setup. If Node.js or
the pinned draw.io server is missing, carry out the authorized setup and continue
the diagram task after the server is ready. The private launcher uses the existing
FutureOS MCP client. If a prerequisite is blocked, explain the specific failure and keep
working on evidence or a plain XML draft when that still serves the request.

## Draft from evidence

1. Inspect the supplied papers or notes. Use `future-paper` when retrieving public
   literature is useful. Separate direct evidence, cited mechanisms, and hypotheses.
   Record the organism, cell type, or experimental condition when it changes what a
   relationship means. Mark unverified claims and leave unsupported causal arrows
   out of a confirmed figure.
2. Create a native `.drawio` in the workspace following the
   [official file format](https://www.drawio.com/docs/reference/file-format/).
   Give each page, entity, and connector a stable ID. Use native shapes, text, and
   connectors with source and target IDs so the researcher can keep editing them.
3. Save an accompanying Markdown evidence table keyed by page and connector ID.
   Give each key relationship a source and locator such as a DOI and figure number,
   or a local document and section. Attach the figure and evidence table for review.

## Continue from a hand-edited file

1. Treat the latest `.drawio` saved by the researcher as the current artwork. Use
   `list_pages` and `get_page` to find the intended page and object. Confirm its
   label, type, or endpoints when similar objects could be confused.
2. Make a workspace review copy of the source, then change only the requested cells.
   For `set_page`, pass the complete XML of the target page with the scoped edit
   applied. Update the evidence table only for relationships whose meaning or evidence
   changed. Follow [the revision reference](references/revision.md) for the JSONL
   calls and verification.
3. Present the review copy and the changed objects. Keep the editable source. Use the
   installed draw.io Desktop CLI for an explicitly requested SVG or PDF export when
   available, or hand back the editable file for export in draw.io.
