# Start draw.io MCP on this machine

Use the installed `future-mcp` Skill for the common MCP workflow. Reuse a user-approved
local draw.io server when it is ready and offers `list_pages`, `get_page`, and `set_page`.
Otherwise prepare this Skill's private runtime in the current session workspace.
Resolve the actual workspace before creating directories. A Chat workspace may
be inside the FutureOS home, but only that session's directory is in scope.

1. Resolve the existing FutureOS CLI, Node.js, and npm to their actual executable
   paths. Check the OS, CPU architecture, and Node and npm versions. Reuse a working,
   maintained Node release compatible with the lockfile (Node 22 or newer) and its npm.
2. When Node or npm is missing or incompatible, follow `future-software-install`.
   Tell the user which dependency and source you will use, then perform the authorized
   setup yourself. Prefer a maintained Node LTS distribution from
   [Node.js](https://nodejs.org/en/download) under `<workspace>/.future/tools/node/`.
   Use the official archive matching the actual OS and CPU, verify it against the
   release checksums, and resolve Node and npm from that installation. Download and extract
   within the workspace using a versioned directory.
   Use the matched Node/npm pair for the install, including the Node directory on
   that command's PATH when required. Recheck both versions after setup.
3. Use `<workspace>/.future/tools/drawio-mcp/1.13.1` for the runtime and
   `<workspace>/.future/cache/npm` for the npm cache. Only provision if the directory
   lacks the working pinned package. Copy the supplied `assets/runtime/package.json`
   and `assets/runtime/package-lock.json` into the runtime directory. Use the
   selected absolute npm executable or its npm CLI entry point with the selected
   Node. Pass both the install prefix and cache explicitly. npm can otherwise
   write to the user's home even when the install prefix is local.

   ```sh
   npm ci --prefix "<absolute-runtime-dir>" --cache "<workspace-npm-cache>" --omit=dev --ignore-scripts --no-audit --no-fund --registry https://registry.npmjs.org
   ```

   The lockfile pins `@drawio/mcp@1.13.1` and the full dependency set.
   Its optional postinstall only primes an automated routing cache. The page
   operations work with installation scripts skipped.

4. Run the bundled launcher using the selected Node, the runtime directory, and the
   verified absolute path to the existing `future` executable. Substitute actual
   paths before running these examples.

   ```sh
   node "<skill-dir>/scripts/drawio-mcp.mjs" "<runtime-dir>" "<future-executable>" status
   node "<skill-dir>/scripts/drawio-mcp.mjs" "<runtime-dir>" "<future-executable>" tools
   ```

   `status` must handshake successfully. Check that `tools` lists `list_pages`,
   `get_page`, and `set_page`. Proceed with the drawing task once ready. The
   launcher supplies a separate `FUTURE_HOME` only to the CLI subprocess, so the
   user's existing MCP configuration is preserved.

Workspace installations need no shared runtime directory. A reusable user-wide
installation is a separate setup choice. If the user requests it, describe the
exact target and follow the normal approval flow. Keep these dependency and cache
files out of figure deliverables and commits.

If setup fails, use the reported path or error to distinguish file permissions,
network access, and an unavailable runtime. For a denied installation, follow the
approval result. If user action is needed, explain the specific blocker. Until MCP
is ready, keep the author file and continue evidence work or a plain XML draft
when appropriate.

[Official MCP package and tools](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server)
