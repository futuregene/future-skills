# Check group coordinates and page bounds

Use the `mxGraphModel` returned by `get_page` after saving. For a read-only check,
use the saved source when its page XML is available. Resolve each point in the
coordinate system stored in the file.

- A normal child vertex uses `x` and `y` as pixel offsets from the parent
  origin. Add the origins of nested groups. Use normal child vertices for
  labels and shapes placed at explicit pixel positions inside a group.
- For a relative vertex inside a shape or group, multiply `x` by the parent's
  width and `y` by its height. Add the parent's resolved origin and any
  `mxPoint as="offset"` in pixels. A child with `x=120` and a parent width
  of 100 would be placed 12,000 pixels to the right of the parent origin.
  Use pixel mode if the intended displacement is 120 pixels.
- Keep the coordinate mode of edges and labels attached to edges. A label
  attached to an edge is positioned along its path. Edge waypoints and
  unbound source or target points use pixel offsets from the edge parent's
  origin. For bound endpoints, verify the source and target object IDs.

Compare the resolved extent of the visible objects, including labels and
fixed connector points, with the intended drawing area. For a single-page
layout, the page dimensions are `pageWidth × pageScale` and
`pageHeight × pageScale`. Inspect both the outliers and how much of the page
the content spans. An errant child can expand the content extent and shrink the
whole figure when fitted to view. In a continuous or deliberately multi-sheet
layout, compare with the intended content area and account for the objects
designed to cross an individual sheet boundary.

If Python 3 is available, run the standard-library checker on the saved page
XML. An uncompressed `.drawio` file can also be checked directly.

```sh
python3 "<skill-dir>/scripts/check-page-layout.py" "<saved-page.xml>"
```

The checker reports content bounds, page spans, and IDs of objects and fixed
points outside a declared single page. It measures XML geometry before style
transforms and text painting. Use the same calculation with the available
tools if Python is unavailable. Account for rotations, special container
offsets, edge-label placement, and automatically routed connectors when those
affect the extent. Check the space allocated for labels against the intended
figure width.

Fix unintended outliers at the affected cell, then save and check the actual
readback again. Preserve legitimate offsets, the connector's geometry mode,
and its source and target IDs. Check for intended margins as well as the
absence of stray objects.

[Official draw.io file format](https://www.drawio.com/docs/reference/file-format/)
