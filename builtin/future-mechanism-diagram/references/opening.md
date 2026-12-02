# Opening an editable draw.io file

Check the desktop session and user who will open the delivered `.drawio` file.
A remote host, WSL, or another account does not establish the user's default.
Read the association without opening the file, launching the app, or changing
system settings.

## Find the effective default

- **macOS.** Ask Launch Services through `NSWorkspace.urlForApplication(toOpen:)`
  using the saved file's absolute URL. Confirm the returned bundle identifier
  is `com.jgraph.drawio.desktop`. To check installation independently, query
  `NSWorkspace.urlForApplication(withBundleIdentifier:)` for that identifier.
  Finder uses the same file-specific association. [Apple documentation](https://developer.apple.com/documentation/appkit/nsworkspace/urlforapplication(toopen:)-7qkzf?language=objc)
- **Windows.** Resolve `.drawio` in the current user session using
  `IApplicationAssociationRegistration::QueryCurrentDefault` with
  `AT_FILEEXTENSION` and `AL_EFFECTIVE`, or query the default verb using
  `AssocQueryStringW` with `ASSOCSTR_EXECUTABLE`. Verify that the resolved
  executable belongs to draw.io Desktop. For a packaged app, resolve
  `ASSOCSTR_APPID` to the installed draw.io package. An installation path,
  `assoc`, or `ftype` alone does not confirm the effective default.
  [Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/api/shobjidl_core/nf-shobjidl_core-iapplicationassociationregistration-querycurrentdefault)
- **Linux.** Use the user's desktop session. On a GIO desktop, query the actual
  file with `Gio.File.new_for_path(path).query_default_handler(None)`. With
  XDG tools, use `xdg-mime query filetype "$drawio_file"`, then
  `xdg-mime query default "$mime"` for the returned type. Check that the
  effective desktop entry resolves to the installed draw.io executable or
  package, including Flatpak, Snap, or a registered AppImage when applicable.
  If the desktop's handler cannot be resolved or queries disagree, treat the
  association as unconfirmed. [GIO documentation](https://docs.gtk.org/gio/method.File.query_default_handler.html) · [XDG documentation](https://portland.freedesktop.org/doc/xdg-mime.html)

An example of the macOS check using the system's JavaScript for Automation.
Set `drawio_file` to the absolute path of the delivered file.

```bash
/usr/bin/osascript -l JavaScript - "$drawio_file" <<'JXA'
ObjC.import('AppKit');
function run(argv) {
  const workspace = $.NSWorkspace.sharedWorkspace;
  const file = $.NSURL.fileURLWithPath(argv[0]);
  const handler = workspace.URLForApplicationToOpenURL(file);
  const installed = workspace.URLForApplicationWithBundleIdentifier('com.jgraph.drawio.desktop');
  return JSON.stringify({
    defaultBundleId: handler.isNil() ? null : ObjC.unwrap($.NSBundle.bundleWithURL(handler).bundleIdentifier),
    installedApp: installed.isNil() ? null : ObjC.unwrap(installed.path)
  });
}
JXA
```

## Tell the researcher how to open the file

- **Default is draw.io Desktop.** Say the delivered file can be double-clicked
  on that desktop.
- **Desktop is installed and the default is different or unconfirmed.** Tell
  the researcher to open draw.io Desktop and use **File → Open**,
  or choose draw.io Desktop from the system's **Open With** menu when available.
- **Desktop is missing or cannot be confirmed.** Link the
  [web editor in Device mode](https://app.diagrams.net/?local=1) and give
  **File → Open From → Device** as the steps for a local file. Include the
  [official desktop download](https://github.com/jgraph/drawio-desktop/releases/latest)
  for users who want offline editing.
