#!/usr/bin/env python3
"""Measure draw.io bounds from a saved page without rendering it."""

import argparse
from functools import lru_cache
import math
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


def number(element, key, default=0.0):
    value = float(element.get(key, default)) if element is not None else default
    if not math.isfinite(value):
        raise ValueError(f"Non-finite {key}: {value}")
    return value


def read_pages(path):
    document = ET.parse(path).getroot()
    if document.tag == "mxGraphModel":
        return [(path.name, document)]
    if document.tag == "mxfile":
        pages = []
        for diagram in document.findall("diagram"):
            title = diagram.get("name") or diagram.get("id") or "diagram"
            model = diagram.find("mxGraphModel")
            if model is None:
                raise ValueError(f"{title}: pass the page XML returned by MCP get_page")
            pages.append((title, model))
        if pages:
            return pages
    raise ValueError("Expected an mxGraphModel or an uncompressed .drawio file")


def measure(model):
    root = model.find("root")
    if root is None:
        raise ValueError("Missing mxGraphModel root")
    cells = {}
    for element in root:
        cell = element if element.tag == "mxCell" else element.find("mxCell")
        if cell is None:
            continue
        cell_id = element.get("id") or cell.get("id")
        if not cell_id or cell_id in cells:
            raise ValueError(f"Missing or duplicate cell ID: {cell_id}")
        cells[cell_id] = cell

    @lru_cache(maxsize=None)
    def visible(cell_id):
        cell = cells[cell_id]
        parent_id = cell.get("parent")
        return cell.get("visible") != "0" and (
            not parent_id
            or (cells[parent_id].get("collapsed") != "1" and visible(parent_id))
        )

    @lru_cache(maxsize=None)
    def edge_label(cell_id):
        parent_id = cells[cell_id].get("parent")
        if parent_id is None:
            return None
        if cells[parent_id].get("edge") == "1":
            return cell_id
        return edge_label(parent_id)

    @lru_cache(maxsize=None)
    def vertex_box(cell_id):
        cell = cells[cell_id]
        parent_id = cell.get("parent")
        parent_x, parent_y, parent_width, parent_height = (
            vertex_box(parent_id) if parent_id else (0.0, 0.0, 0.0, 0.0)
        )
        geometry = cell.find("mxGeometry")
        x = number(geometry, "x")
        y = number(geometry, "y")
        if geometry is not None and geometry.get("relative") == "1":
            offset = geometry.find("mxPoint[@as='offset']")
            x = x * parent_width + number(offset, "x")
            y = y * parent_height + number(offset, "y")
        return (
            parent_x + x,
            parent_y + y,
            number(geometry, "width"),
            number(geometry, "height"),
        )

    measured = []
    edge_labels = set()
    for cell_id, cell in cells.items():
        if not visible(cell_id):
            continue
        label_id = edge_label(cell_id)
        if label_id is not None:
            edge_labels.add(label_id)
            continue
        parent_id = cell.get("parent")
        if cell.get("vertex") == "1":
            x, y, width, height = vertex_box(cell_id)
            measured.append((cell_id, x, y, x + width, y + height))
        elif cell.get("edge") == "1":
            parent_x, parent_y, _, _ = (
                vertex_box(parent_id) if parent_id else (0.0, 0.0, 0.0, 0.0)
            )
            geometry = cell.find("mxGeometry")
            if geometry is None:
                continue
            points = [
                (point.get("as", "point"), point)
                for point in geometry.findall("mxPoint")
                if (point.get("as") == "sourcePoint" and not cell.get("source"))
                or (point.get("as") == "targetPoint" and not cell.get("target"))
            ]
            points.extend(("waypoint", point) for point in geometry.findall("Array[@as='points']/mxPoint"))
            for label, point in points:
                x = parent_x + number(point, "x")
                y = parent_y + number(point, "y")
                measured.append((f"{cell_id} {label}", x, y, x, y))
    return measured, sorted(edge_labels)


def check_page(name, model):
    measured, edge_labels = measure(model)
    print(name)
    if not measured:
        print("  No visible objects to measure")
        return True
    left = min(box[1] for box in measured)
    top = min(box[2] for box in measured)
    right = max(box[3] for box in measured)
    bottom = max(box[4] for box in measured)
    print(f"  Content bounds ({left:.2f}, {top:.2f}) to ({right:.2f}, {bottom:.2f})")
    if edge_labels:
        print(f"  Check positions of path-based labels separately: {', '.join(edge_labels)}")
    scale = number(model, "pageScale", 1.0)
    width = number(model, "pageWidth") * scale
    height = number(model, "pageHeight") * scale
    if model.get("page") == "0" or width <= 0 or height <= 0:
        print("  Compare content with the intended area because page bounds are unavailable")
        return True
    print(f"  Single-page bounds {width:g} × {height:g}")
    print(f"  Content span {(right - left) / width:.1%} of page width, {(bottom - top) / height:.1%} of page height")
    outside = [box for box in measured if box[1] < 0 or box[2] < 0 or box[3] > width or box[4] > height]
    for cell_id, x1, y1, x2, y2 in outside:
        print(f"  Outside page: {cell_id} ({x1:.2f}, {y1:.2f}) to ({x2:.2f}, {y2:.2f})")
    return not outside


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, help="saved mxGraphModel or uncompressed .drawio")
    args = parser.parse_args()
    try:
        reports = [check_page(name, model) for name, model in read_pages(args.file)]
    except (OSError, ET.ParseError, ValueError, KeyError, RecursionError) as error:
        print(f"Layout check could not read the model: {error}", file=sys.stderr)
        return 2
    return 0 if all(reports) else 1


if __name__ == "__main__":
    sys.exit(main())
