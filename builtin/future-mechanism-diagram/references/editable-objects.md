# Editable objects and connections

Plan an edit the researcher might actually make before constructing each
part of the diagram. The unit selected for that edit is often a group
containing its graphic, object name, parameters, and endpoints. Keep those
components independently selectable inside the group. Keep shared headings
and panel labels at the level they describe.

## Attach a relationship to its objects

- Identify the two objects or ports involved in the relationship. Use those
  IDs for the edge's `source` and `target`. Bind to a meaningful port or
  part within the group when its overall perimeter would put the arrow at
  the wrong scientific location.
- If needed, place an unpainted anchor inside the correct group and keep it
  visible in the graph model so it can serve as a terminal. Route the edge
  with entry and exit positions, local anchor placement, or a limited number
  of waypoints. Preserve terminal bindings while adjusting the route.
- Use the edge's value or a label positioned along the edge path for text
  that should travel with the relationship. Keep object names with their
  objects while giving them independent text cells.
- Give coordinate or reference features the geometry their meaning requires.
  Examples include axes, contours, a symbol's internal strokes, and reference
  arrows tied to a location. If an end represents a free point in a field
  or space, use that geometric location and record any necessary manual
  adjustment. These exceptions depend on what the line represents.

The same distinction applies across disciplines. A circuit wire can attach to
a grouped component's terminal while its internal symbol strokes stay local to
that group. A cross-section can anchor a transfer arrow to the zones it joins
and keep a contour tied to the section geometry. A feedback diagram can attach
each signal to the intended input and place the signal label along the edge.

## Check movement from the saved XML

1. Use the saved page. For each key connection, find the endpoints in the
   model, resolve their parent chains, and verify they belong to the intended
   movable objects. Check the exact location when the figure distinguishes
   ports, regions, or parts within a group. Reconnect relationships within
   the requested scope that unexpectedly use fixed endpoints.
2. Pick a representative edit such as moving a unit or a region. Follow the
   parent chains and edge-label ownership to determine which parts, labels,
   and endpoints move. Inspect fixed waypoints that could distort the route
   after movement. A geometry calculation on a copy can test a tricky case
   without changing the deliverable. XML checks establish binding and grouping.
3. Use these findings in the edit instructions. Identify the group or port
   the researcher should select and any intentionally fixed line that needs
   manual adjustment.
