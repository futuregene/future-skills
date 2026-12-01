# Check draw.io Desktop and export a preview

After saving the final workspace `.drawio` or review copy, look for draw.io
Desktop and try to export a preview of that exact file. Keep the `.drawio` as
the editable source. The Desktop application is separate from the draw.io MCP.

## Find the Desktop executable

- **macOS** — Check `drawio` on PATH, then the executable at
  `/Applications/draw.io.app/Contents/MacOS/draw.io` or in the user's
  `Applications` directory. For other install locations, search with
  `mdfind "kMDItemCFBundleIdentifier == 'com.jgraph.drawio.desktop'"` and use the
  executable inside the bundle.
- **Windows** — Check `Get-Command draw.io.exe`, then `draw.io\draw.io.exe`
  under `$env:ProgramFiles` and `Programs\draw.io\draw.io.exe` under
  `$env:LOCALAPPDATA`. Check installed-app registry entries for a custom
  installation location. In PowerShell, invoke a quoted executable path with `&`.
- **Linux** — Check `command -v drawio` and the local application launcher or
  installed AppImage path. In WSL, look for the Windows executable and pass
  Windows paths for the input and output using `wslpath -w`.

## Render and check the saved figure

Pass absolute paths for both files. Use SVG if its text renders clearly in the
target viewer. Use PNG if labels or symbols render incorrectly in the SVG or
the viewer cannot display it. Pick a distinct output file for the current revision.

```sh
drawio -x -f svg -b 10 -o "<absolute-preview.svg>" "<absolute-source.drawio>"
drawio -x -f png -s 2 -b 10 -o "<absolute-preview.png>" "<absolute-source.drawio>"
```

Use the resolved executable in place of `drawio` when it is outside PATH. For
multiple pages, use `-p <1-based-page-number>` to export each new or revised page.
Export the saved layout as-is. Open the output, confirm it is the intended page,
and review label readability, arrowheads, overlaps, and clipping. If you change the
layout after inspection, export again from the updated `.drawio`.

If the CLI cannot run but Desktop is accessible, use its **File → Export As →
SVG** or **PNG** action. If the Desktop app is missing, include the official
download link and tell the user to choose the installer for their platform and
architecture, then open the `.drawio` and export it from the File menu. When a
preview cannot be generated, report the specific reason and still deliver the
editable `.drawio` and its evidence table.

[Official Desktop downloads](https://github.com/jgraph/drawio-desktop/releases/latest) ·
[Desktop export command](https://github.com/jgraph/drawio/wiki/Desktop-App) ·
[Export help](https://www.drawio.com/docs/manual/export/export-diagram/)
