import base64
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


CHECKER = (
    Path(__file__).resolve().parents[1]
    / "builtin/future-mechanism-diagram/scripts/check-page-layout.py"
)

PAGE = """
<mxGraphModel page="1" pageWidth="150" pageHeight="150" pageScale="2">
  <root>
    <mxCell id="0"/>
    <mxCell id="1" parent="0"/>
    <mxCell id="outer" vertex="1" parent="1">
      <mxGeometry as="geometry" x="100" y="100" width="200" height="200"/>
    </mxCell>
    <mxCell id="inner" vertex="1" parent="outer">
      <mxGeometry as="geometry" x="40" y="30" width="100" height="80"/>
    </mxCell>
    <mxCell id="child" vertex="1" parent="inner" style="{child_style}">
      <mxGeometry as="geometry" x="119.8" y="15" width="10" height="10" {child_mode}/>
    </mxCell>
    <mxCell id="relative" vertex="1" parent="inner">
      <mxGeometry as="geometry" x="0.25" y="0.5" width="10" height="10" relative="1">
        <mxPoint as="offset" x="{offset_x}" y="-3"/>
      </mxGeometry>
    </mxCell>
    <mxCell id="edge" edge="1" parent="inner" target="relative">
      <mxGeometry as="geometry" relative="1">
        <mxPoint as="sourcePoint" x="10" y="10"/>
        <mxPoint as="targetPoint" x="9000" y="9000"/>
        <Array as="points"><mxPoint x="{waypoint}" y="30"/></Array>
      </mxGeometry>
    </mxCell>
    <mxCell id="edge-label" vertex="1" parent="edge">
      <mxGeometry as="geometry" relative="1" x="0.2" y="30"/>
    </mxCell>
  </root>
</mxGraphModel>
"""


class PageLayoutTests(unittest.TestCase):
    def check(self, *, child_mode="", waypoint=40, offset_x=5, child_style="", args=()):
        with tempfile.TemporaryDirectory() as directory:
            page = Path(directory) / "page.xml"
            page.write_text(
                PAGE.format(
                    child_mode=child_mode, waypoint=waypoint,
                    offset_x=offset_x, child_style=child_style,
                ),
                encoding="utf-8",
            )
            return subprocess.run(
                [sys.executable, str(CHECKER), str(page), *args],
                capture_output=True,
                text=True,
                check=False,
            )

    def test_nested_pixel_and_relative_positions_fit_scaled_page(self):
        result = self.check()
        self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        self.assertIn("Content bounds (100.00, 100.00) to (300.00, 300.00)", result.stdout)
        self.assertIn("path-based labels separately: edge-label", result.stdout)

    def test_relative_flag_on_pixel_child_reports_resolved_outlier(self):
        result = self.check(child_mode='relative="1"')
        self.assertEqual(result.returncode, 1, result.stderr + result.stdout)
        self.assertIn("Outside page: child (12120.00, 1330.00)", result.stdout)

    def test_relative_child_adds_pixel_offset_after_parent_size_multiplier(self):
        result = self.check(offset_x=180)
        self.assertEqual(result.returncode, 1, result.stderr + result.stdout)
        self.assertIn("Outside page: relative (345.00, 167.00) to (355.00, 177.00)", result.stdout)

    def test_grouped_connector_waypoint_uses_parent_pixels(self):
        result = self.check(waypoint=200)
        self.assertEqual(result.returncode, 1, result.stderr + result.stdout)
        self.assertIn("Outside page: edge waypoint (340.00, 160.00)", result.stdout)

    def test_comma_form_keeps_image_payload_intact(self):
        svg = b'<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/png;base64,AAAA"/></svg>'
        encoded = base64.b64encode(svg).decode("ascii")
        result = self.check(
            child_style=f"shape=image;image=data:image/svg+xml,{encoded};imageAspect=1;",
            args=("--embedded-image", "child"),
        )
        self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        self.assertIn(f"Embedded image child: image/svg+xml, {len(svg)} bytes", result.stdout)

    def test_browser_marker_splits_saved_image_value(self):
        for media, separator, payload in (
            ("image/svg+xml", ";", b"<svg/>"),
            ("image/png", ";", b"\x89PNG\r\n\x1a\n"),
            ("image/svg+xml", "&#59;", b"<svg/>"),
        ):
            with self.subTest(media=media, separator=separator):
                encoded = base64.b64encode(payload).decode("ascii")
                result = self.check(
                    child_style=f"shape=image;image=data:{media}{separator}base64,{encoded};",
                    args=("--embedded-image", "child"),
                )
                self.assertEqual(result.returncode, 1, result.stderr + result.stdout)
                self.assertIn("Invalid embedded image child: expected a complete image=", result.stderr)

    def test_png_in_comma_form_is_accepted(self):
        png = (
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lE"
            "QVR42mP8/x8AAwMCAO+aKXcAAAAASUVORK5CYII="
        )
        result = self.check(
            child_style=f"shape=image;image=data:image/png,{png};",
            args=("--embedded-image", "child"),
        )
        self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        self.assertIn("Embedded image child: image/png", result.stdout)

    def test_valid_base64_must_decode_to_the_declared_image_format(self):
        encoded = base64.b64encode(b"<not-an-image/>").decode("ascii")
        result = self.check(
            child_style=f"shape=image;image=data:image/svg+xml,{encoded};",
            args=("--embedded-image", "child"),
        )
        self.assertEqual(result.returncode, 1, result.stderr + result.stdout)
        self.assertIn("the decoded SVG has no svg root element", result.stderr)
