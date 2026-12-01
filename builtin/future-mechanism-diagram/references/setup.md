# Start draw.io MCP on this machine

Use the installed `future-mcp` Skill for the common MCP workflow. Reuse a
user-approved local draw.io server when it matches the chosen scope, is ready,
and offers `list_pages`, `get_page`, and `set_page`.

## Check for updates before using a server

On each drawing or revision task, compare the local `@drawio/mcp` version with npm's
official `latest` tag before reusing or installing a server. For the shared or workspace
runtime, use its `node_modules/@drawio/mcp/package.json`. For a configured local server,
use the manifest of the package its configuration actually runs. The `future mcp status`
handshake does not establish the installed version. When the actual package cannot be
located, report that its version could not be verified.

```sh
node "<skill-dir>/scripts/drawio-mcp.mjs" check-update "<absolute-installed-package-json>"
```

Use the chosen Node executable. Omit the manifest argument for first setup or when
only the bundled and upstream versions are known. The command reads npm registry
metadata with a short timeout. It reports `installedVersion`, `bundledVersion`,
`latestVersion`, and the results of both comparisons without running npm or writing
to the runtime or FutureOS configuration.

- If a newer compatible version is already pinned in this skill's lockfile, use it
  through the normal install and verification flow for a Skill-managed runtime.
- If `upstreamAheadOfBundle` is true, report the available upstream version and that
  this skill has no compatibility-verified lock for it yet. Use the bundled pin
  for managed setup and keep any ready user-configured server available. User-managed
  servers are upgraded through their own installation method.
- If the registry check fails, use the [official npm package page](https://www.npmjs.com/package/@drawio/mcp)
  to verify `latest` when possible. Otherwise report that the update check was
  unavailable and continue with the working server or locked setup. Use the
  existing pinned lockfile when a first install is still possible.

## Reuse an installed runtime

Resolve the existing `future` CLI, a maintained Node.js (Node 22 or newer), and
the active FutureOS home from the session's absolute `FUTURE_HOME` override or
the default `~/.future`. Check `<FutureOS home>/tools/drawio-mcp/1.13.1` for
the shared runtime. A ready shared runtime can be reused from any workspace
without writing to it or running npm.

Check `<workspace>/.future/tools/drawio-mcp/1.13.1` when the user chooses
workspace scope or has allowed it as a fallback. An existing workspace copy does
not satisfy a shared install.
Use the launcher below to verify the package and handshake for the chosen scope.

## Install missing dependencies

Resolve the actual session workspace before creating directories. A Chat workspace
may be inside the FutureOS home. Its writable scope is the session's own directory.

1. Default to the user-level shared tools directory `<FutureOS home>/tools`.
   Follow the normal approval flow when the install needs access outside the
   workspace. Use `<workspace>/.future/tools` when the user chooses workspace
   scope or allows it as a fallback if shared setup is unavailable. Explain an
   unavailable shared install before falling back.
   Install draw.io MCP under `drawio-mcp/1.13.1` within the chosen tools
   directory, and report the actual scope and path after verification.
2. For an install, verify both Node and the matching npm. If either is missing or
   incompatible, follow `future-software-install`. Tell the user which dependency
   and source you will use, then perform the authorized setup. Use a maintained LTS
   archive from [Node.js](https://nodejs.org/en/download) matching the OS and CPU,
   verify release checksums, and extract under the selected tools directory in a
   versioned `node` subdirectory. Resolve the matching Node/npm pair and pass that
   Node directory on the install command's PATH when required.
3. Copy the supplied `assets/runtime/package.json` and
   `assets/runtime/package-lock.json` into the selected runtime directory. Run
   the selected absolute npm executable or its npm CLI entry point with the
   selected Node. Set the cache explicitly, using `<workspace>/.future/cache/npm`
   or an approved temporary cache for shared setup. This avoids npm writes to
   the default home cache.

   ```sh
   npm ci --prefix "<absolute-runtime-dir>" --cache "<absolute-npm-cache>" --omit=dev --ignore-scripts --no-audit --no-fund --registry https://registry.npmjs.org
   ```

   The lockfile pins `@drawio/mcp@1.13.1` and the full dependency set. The page
   operations work with installation scripts skipped. Keep dependency and cache
   files out of figure deliverables and commits.

## Verify and use

Run the bundled launcher using the selected Node, the verified runtime directory,
and the absolute path to the existing `future` executable.

```sh
node "<skill-dir>/scripts/drawio-mcp.mjs" "<runtime-dir>" "<future-executable>" status
node "<skill-dir>/scripts/drawio-mcp.mjs" "<runtime-dir>" "<future-executable>" tools
```

Check for a successful handshake and the `list_pages`, `get_page`, and `set_page`
tools, then continue the task. The launcher supplies a separate temporary
`FUTURE_HOME` only to the CLI subprocess. The chosen runtime stays in its original
directory and the user's existing MCP configuration is preserved.

If setup fails, diagnose the reported source, permissions, or runtime error. For
a denied installation, follow the approval result. Until MCP is ready, keep the
author file and continue evidence work or a plain XML draft when appropriate.

[Official MCP package and tools](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server)
