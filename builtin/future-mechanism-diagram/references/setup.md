# Set up the official local draw.io MCP

Follow `future-mcp` for registration and calls. Start with
`future mcp list --json`. Reuse a ready local draw.io server that provides
`list_pages`, `get_page`, and `set_page`. Use its configured name in the
commands below. Choose a local server for files in the user's workspace.

## Find the shared registry and check the runtime

Use the `configPath` shown by `future mcp list --json`. The current FutureOS
shares `<FUTURE_HOME>/mcp/mcp.json` across ordinary terminals and sandboxed
sessions and migrates legacy registries automatically. Use `future mcp add`
and `future mcp remove` for registration and repair. In an OS-sandboxed
FutureOS session, these commands use built-in registration without a saved
user rule or approval prompt. A server marked `sandboxManaged: true` can
only run in an active FutureOS OS sandbox for this home. In older FutureOS
releases, follow their CLI and ordinary approval flow.

In an OS-sandboxed FutureOS session, use the path supplied by FutureOS in
`FUTURE_SANDBOX_MCP_DIR` for runtime files and caches. Its usual location is
`<FUTURE_HOME>/mcp/sandbox/`. In an ordinary terminal, use the protected
`<FUTURE_HOME>/mcp/` directory that contains the registry. Use this directory
or a trusted system installation for all runtime and cache paths in a
registration made outside a sandbox. Keep sandbox-writable directories out
of the server's effective PATH when it will run in an ordinary terminal.

When a server needs setup or repair, look for a compatible Node.js, npm, and npx
from the same installation. Check PATH, a resolved Node installation path, and
versioned Node runtimes already extracted under `runtime/node/` in the
applicable directory above. A portable runtime may be ready even when the
interactive shell has no Node on PATH. Verify the candidate with its absolute
Node executable and npm's `npm-cli.js` and `npx-cli.js` entry points. Confirm
their versions and that the package can run on the selected Node version.

## Prepare portable Node when needed

Load `future-software-install` and carry out authorized setup for an absent or
incompatible runtime. Select a maintained LTS release from the
[official Node.js downloads](https://nodejs.org/en/download), and use a portable
archive matching the OS and CPU architecture. Use the Windows ZIP or the
published macOS and Linux archives. Download the release's `SHASUMS256.txt` from
the same official release directory and verify the exact archive's SHA-256
before extracting.

Stage extraction in a private temporary directory under `runtime/node/` in
the applicable directory. Verify the staged Node/npm/npx versions, then move
the installation to a versioned platform-specific directory under the same
parent. If another setup already installed that version, verify and reuse the
existing directory. With an older release, use an authorized writable scope
for portable Node. Report the resolved version and path.

## Register or repair the official MCP

Create an owner-private directory under `cache/` in the applicable directory
above. Use it as the server's working directory and npm cache. This gives npm
a writable location and keeps package resolution out of the current project.
Use the verified absolute Node executable and npx entry point so the command
works across Windows, macOS, and Linux. Keep the matching Node directory on
the child PATH. Use quoting appropriate to the current shell.

```sh
future mcp add drawio-mechanism --command "<absolute-node-executable>" \
  --arg "<absolute-npx-cli.js>" \
  --arg --yes --arg --ignore-scripts --arg --prefer-offline --arg "@drawio/mcp@1.13.1" \
  --cwd "<absolute-private-cache-dir>" \
  --env "PATH=<matching-Node-bin-on-the-effective-PATH>" \
  --env "npm_config_cache=<absolute-private-cache-dir>" \
  --env "npm_config_registry=https://registry.npmjs.org" \
  --env "npm_config_audit=false" --env "npm_config_update_notifier=false" \
  --env "DRAWIO_BROWSER=off" --env "DRAWIO_ICON_SERVICE_URL=off"
```

This pins the top-level package version. npm resolves its dependencies and
caches them at first launch, which needs network access. Reuse the registration
and cache on later runs. If another session has registered the name, list the
servers again and verify the existing entry. For a failed handshake, inspect the
failure and correct the specific issue. Restore a missing private cache directory
or use a fresh one, and repair an obsolete Node or npx path after verifying the
replacement.
Repair a broken registration in place only if it belongs to this Skill and
the current session can both manage and launch it. Remove that entry before
adding the corrected configuration. Use an unused name if the existing
entry belongs to the user or can only run inside a sandbox and this session
is outside it.

## Verify the server and check the version

```sh
future mcp status drawio-mechanism
future mcp tools drawio-mechanism --query page
"<absolute-node-executable>" "<absolute-npm-cli.js>" view "@drawio/mcp@latest" version --json --registry https://registry.npmjs.org --cache "<absolute-private-cache-dir>" --fetch-retries=0 --fetch-timeout=5000 --no-update-notifier
```

Verify that the handshake succeeds and all three local page tools are available.
Pass absolute paths to user-selected workspace files. Keep a single
`future mcp serve` session for reading and writing multiple pages.

Check the official latest version on drawing and revision requests, including
when reusing a configured server. For a pinned npx registration, read the
package version from its args in `future mcp list --json`. For a separately
installed server, check the package manifest if available. If either lookup is
unavailable, report which version could not be confirmed. Report a newer
upstream release when found and use the verified pin for new registrations
until the newer release has been tested with the page tools. Use the user's
existing registration when it works, and change it only with their authorization.

A successful handshake and availability of `list_pages`, `get_page`, and
`set_page` are required before drawing. If authorized setup or verification
fails, explain why draw.io drawing could not be completed and give the next
action specific to the error. Stop before creating, editing, or delivering
an image, an independent XML draft, or a drawing made with another tool.

- If the Node archive cannot be downloaded or verified, give the official
  download for this OS and architecture and explain how to resume with the
  installed Node and matching npm.
- If npm cannot fetch the package, name the registry or network error and
  explain how to restore access before retrying the same pinned package.
- If the registration or handshake fails, report the registry path or server
  error and identify the specific configuration to repair. If the installed
  FutureOS release lacks built-in sandbox registration, explain how to update
  FutureOS and retry.

[Official draw.io MCP installation and tools](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server)
