---
version: 0.8.1
name: future-mechanism-diagram
description: >
  Create, revise, or review editable draw.io figures that explain research
  mechanisms across disciplines. Use papers, data, notes, sketches, or a
  researcher-edited figure to build a legible mechanism with traceable
  evidence and objects the researcher can move and edit.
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

For drawing and revision requests, deliver an editable `.drawio` file, a
companion evidence note, and a short explanation of how to edit this figure.
Inspect page XML for layout. Skip rendering, previews, image export, and
launching an editor to check the figure.

## Choose the workflow

- **Create or revise.** Verify the official local draw.io MCP before writing the
  figure. Follow [setup](references/setup.md) to reuse or repair the server
  through `future-mcp` and the shared FutureOS registry. Use
  `future-software-install` to prepare a compatible Node.js, npm, and npx if
  needed. Verify the handshake and `list_pages`, `get_page`, and `set_page`.
  If setup or verification fails, stop the drawing work and report the
  blockage and how to resolve it. Report the versions used when setup succeeds.
- **Review.** Inspect the saved XML and evidence directly when available. Use
  the relevant verification steps below. When the input is a screenshot,
  assess the visible content and state the scope of the check. When asked
  for scores or a version comparison, use [scoring rubric v1](references/scoring.md).

## Plan the mechanism and its evidence

1. Establish the question, intended audience, and conditions the figure
   represents. Start from the researcher's sketch, existing layout, data,
   or source material. Select the relationships needed to answer the question.
   When a mechanism is requested, include setup and procedural details where
   they explain a relationship or delimit its scope.
2. Trace the supported mechanism from the initiating event or input through the
   necessary states or interactions to the outcome. A loop, spatial section,
   or side-by-side comparison can express a relationship better than a sequence.
   Decide which connections form the main explanation and which add context.
   Use consistent direction, position, and visual meanings across comparable
   panels.
3. For each key connection, identify the actual source and destination and
   what the link means, such as transfer, feedback, a transition, or an observed
   association. Decide which claims require evidence before writing labels.
   Check identities, directions, units, reference conditions and, where
   relevant, balance or conservation. Omit quantitative detail that the
   evidence and the figure's purpose do not justify.
4. Use `future-paper` to close meaningful evidence gaps. Check the relevant
   passage, figure, dataset, or derivation and whether it supports the claim
   under the conditions shown. Check the publication status of key sources.
   Distinguish observations, derived or modeled results, and proposed
   mechanisms. Use a line style or nearby note to distinguish a tentative
   relationship and explain the convention in the legend if needed. Ask a
   focused question if the answer would change a key relationship. Continue
   with the supported parts and record the unresolved point.

## Build the editable source

Before placing objects, decide what the researcher should be able to move
together, edit independently, or replace. Keep a stable ID for each significant
object and connector. Use the [editable objects and connections
reference](references/editable-objects.md) for group construction, anchors,
labels, and a movement check.

- Group each diagram unit with the parts and labels that should move with it.
  Keep its text and component shapes individually editable within the group.
  Attach a relationship label to its edge when it should follow that edge.
- Give each key relationship between two editable objects a connector with
  both endpoints bound to the actual objects or their ports. Plan those
  endpoint IDs as part of the relationship. Refine the route with entry and
  exit points or appropriate waypoints while keeping the bindings. Use fixed
  geometry when its position represents a scale, a local part of a symbol, or
  a reference tied to page coordinates.
- Place the main mechanism first. Give necessary labels and connectors space.
  Reuse visual conventions for corresponding states and pathways, and reserve
  emphasis for the relationships the audience needs to follow.
- Prefer suitable researcher-supplied artwork. For an object whose appearance
  helps explain or identify it, follow the [icon lookup
  workflow](references/icons.md). Search the index before downloading the
  selected asset archive. Choose a consistent style and keep embedded SVGs
  individually replaceable. Use native geometry for symbols or parts that
  require precise editing inside draw.io. Apply the
  [external material rules](references/external-material.md) to references
  and reused artwork.

Create the needed pages using the [draw.io file
format](https://www.drawio.com/docs/reference/file-format/) and write each
complete page through the local MCP's `set_page` tool.

## Revise a saved figure

Use the latest file saved by the researcher as the source. Locate the actual
page and objects by ID, label, or endpoints following [the revision
reference](references/revision.md). Make a workspace review copy and apply
the requested changes there. Preserve existing object IDs, bindings, page
structure, and artwork outside the requested changes. Update affected claims
and credits. Verify the changed portions and any relationships they touch.

## Save the evidence note

Key the Markdown evidence table by page and saved object or connector ID.
For each key relationship, include what its endpoints represent, the claim,
and a source locator such as a figure, table, section, dataset, or checkable
derivation. Link important claims in nodes, equations, and legends too.
Record what was verified, such as a full passage, an abstract, a derivation,
or a condition supplied by the researcher. Document how the figure handles
each issue under **Needs researcher review**.

Give a deduplicated **References cited** list with verified author or issuing
organization, title, year, venue, and stable identifier or link. Record the
source, use, and credit information for actual reference figures and assets
using the [external material rules](references/external-material.md).

## Verify the saved drawing

Read back each changed page through the local MCP. Apply the five checks to
the actual saved page and companion evidence.

| Check | What to verify |
| --- | --- |
| Scientific accuracy | Check that the saved labels, structures, equations, directions, and legend express the supported conditions and claims. |
| Mechanism expression | Follow the main explanation through the saved diagram. Check actual arrow destinations, the intermediate state needed to understand each transition, and the distinction between the main explanation and supporting relationships. |
| Manual editability | Compare the saved `source` and `target` of each key connector to the planned objects or ports. Check group membership and which labels and connectors follow a representative author edit. Use the [movement check](references/editable-objects.md). |
| Evidence and asset traceability | Resolve the evidence rows back to the saved IDs. For newly embedded or replaced images, verify the saved `image` style and payload using the [image embedding check](references/icons.md). Match the verified assets to their credits. Update claims, references, licenses, and review items affected by the final edit. |
| Layout and visual consistency | Apply the [page bounds check](references/page-layout.md). Resolve nested coordinates, compare the content extent and intended page, and check label space and interference with important paths. |

Correct unintended outliers, broken bindings, and mismatches introduced by
the work. Read back affected pages again before delivery. In a scoped
revision, flag a relevant existing problem outside the requested change
when it affects the result.

## Deliver the figure

Link the editable file, the evidence note, and any saved references or
assets used. Identify affected pages or objects in a revision. In a short
**How to edit** note, explain what the researcher can move as a unit,
which connectors follow, which lines need manual adjustment, and how to
replace an illustration if relevant. Surface remaining questions that
affect interpretation.

Follow [file association checks](references/opening.md) for opening
instructions. Recommend double-click only when this desktop associates
`.drawio` with draw.io Desktop.
