# Set up the official local draw.io MCP

Follow `future-mcp` for registration and calls. Start with
`future mcp list --json`. Reuse a ready local draw.io server that provides
`list_pages`, `get_page`, and `set_page`. Use its configured name in the
commands below. The hosted draw.io endpoint cannot read and update files in
the user's local workspace.

## Register the npx command on first use

Resolve the existing `future` CLI, Node.js, and matching npm and npx. If these
are missing or incompatible, load `future-software-install` to carry out the
authorized Node setup using a maintained release. Resolve the stable npx
executable from that installation. On Windows, if the npx wrapper cannot be
spawned, register the matching Node executable and pass npm's `npx-cli.js` path
as the first argument. The child PATH must include the matching Node directory,
including when FutureOS runs without an interactive shell.

Create an owner-private temporary directory using the platform's standard
temporary-directory API. Use it as the server's working directory and the npm
cache. This gives npm a writable location and keeps package resolution out of
the current project. For example, with shell-appropriate quoting:

```sh
future mcp add drawio-mechanism --command "<absolute-npx-executable>" \
  --arg --yes --arg --ignore-scripts --arg --prefer-offline --arg "@drawio/mcp@1.13.1" \
  --cwd "<absolute-private-temp-dir>" \
  --env "PATH=<matching-Node-bin-on-the-effective-PATH>" \
  --env "npm_config_cache=<absolute-private-temp-dir>" \
  --env "npm_config_registry=https://registry.npmjs.org" \
  --env "npm_config_audit=false" --env "npm_config_update_notifier=false" \
  --env "DRAWIO_BROWSER=off" --env "DRAWIO_ICON_SERVICE_URL=off"
```

Register through the normal approval flow for the user-level MCP configuration.
This pins the top-level package version. npm resolves its dependencies and
caches them at first launch, which needs network access. Reuse the registration
and cache on later runs. If the temporary directory was removed, inspect the
registered path and restore the private directory or repair the registration
through `future-mcp`. If execution or registration fails, give the actual
reason and continue with native XML or evidence when practical.

## Verify the server and check the version

```sh
future mcp status drawio-mechanism
future mcp tools drawio-mechanism --query page
npm view "@drawio/mcp@latest" version --json --registry https://registry.npmjs.org --cache "<absolute-private-temp-dir>" --fetch-retries=0 --fetch-timeout=5000 --no-update-notifier
```

Verify that the local page tools are available before starting a revision.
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

[Official draw.io MCP installation and tools](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server)
