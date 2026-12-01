# Set up the official local draw.io MCP

Follow `future-mcp` for registration and calls. Start with
`future mcp list --json`. Reuse a ready local draw.io server that provides
`list_pages`, `get_page`, and `set_page`. Use its configured name in the
commands below. Choose a local server for files in the user's workspace.

## Choose the registry and check the runtime

Use the registry path shown by `future mcp list --json`. FutureOS stores the
ordinary CLI registry at `<FUTURE_HOME>/mcp/mcp.json`. In an OS-sandboxed
FutureOS shell, `future mcp add` writes to the product-provisioned
`<FUTURE_HOME>/mcp/sandbox/mcp.json` with the default sandbox permissions.
Existing user-configured servers remain callable there. FutureOS handles
registry migration. Use its CLI for registration and repair. In older releases,
use the registry selected by their CLI and follow its ordinary approval flow.

When a server needs setup or repair, look for a compatible Node.js, npm, and npx
from the same installation. Check PATH, a resolved Node installation path, and
versioned Node runtimes already extracted under `runtime/node` beside the
active sandbox registry (`<FUTURE_HOME>/mcp/sandbox/runtime/node` in current
FutureOS). A bundled runtime may be ready even when the interactive shell has
no Node on PATH. Verify the candidate with its absolute Node executable and
npm's `npm-cli.js` and `npx-cli.js` entry points. Confirm their versions and
that the package can run on the selected Node version.

## Prepare portable Node when needed

Load `future-software-install` and carry out authorized setup for an absent or
incompatible runtime. Select a maintained LTS release from the
[official Node.js downloads](https://nodejs.org/en/download), and use a portable
archive matching the OS and CPU architecture. Use the Windows ZIP or the
published macOS and Linux archives. Download the release's `SHASUMS256.txt` from
the same official release directory and verify the exact archive's SHA-256
before extracting.

For an active sandbox MCP registry, stage the extraction in a private temporary
directory under `runtime/node` beside the registry file. Verify the staged Node/npm/npx
versions, then move the verified installation to a versioned platform-specific
directory under the same parent. If another setup already installed that
version, verify the existing directory and use it when valid. With an older
release, use an authorized writable scope for portable Node. Report the
resolved version and path.

## Register or repair the official MCP

Create an owner-private temporary directory using the platform's standard
temporary-directory API. Use it as the server's working directory and the npm
cache. This gives npm a writable location and keeps package resolution out of
the current project. Use the verified absolute Node executable and npx entry
point so the command works across Windows, macOS, and Linux. Keep the matching
Node directory on the child PATH. For example, with shell-appropriate quoting:

```sh
future mcp add drawio-mechanism --command "<absolute-node-executable>" \
  --arg "<absolute-npx-cli.js>" \
  --arg --yes --arg --ignore-scripts --arg --prefer-offline --arg "@drawio/mcp@1.13.1" \
  --cwd "<absolute-private-temp-dir>" \
  --env "PATH=<matching-Node-bin-on-the-effective-PATH>" \
  --env "npm_config_cache=<absolute-private-temp-dir>" \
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
Replace a broken registration only if it is a Skill-managed entry in the active
registry. If the name belongs to an existing user server, keep it and use an
unused name for the official local MCP.

## Verify the server and check the version

```sh
future mcp status drawio-mechanism
future mcp tools drawio-mechanism --query page
"<absolute-node-executable>" "<absolute-npm-cli.js>" view "@drawio/mcp@latest" version --json --registry https://registry.npmjs.org --cache "<absolute-private-temp-dir>" --fetch-retries=0 --fetch-timeout=5000 --no-update-notifier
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
  FutureOS release lacks the writable sandbox registry, explain that updating
  FutureOS is needed for automatic registration in the sandbox.

[Official draw.io MCP installation and tools](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server)
