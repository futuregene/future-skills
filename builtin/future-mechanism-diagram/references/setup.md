# Start draw.io MCP on this machine

Use the installed `future-mcp` Skill for the common MCP workflow. Reuse a user-approved
local draw.io server when it is ready and offers `list_pages`, `get_page`, and `set_page`.
Otherwise prepare this Skill's private runtime.

1. Resolve the existing FutureOS CLI, Node.js, and npm to their actual executable
   paths. Check the OS, CPU architecture, and Node and npm versions. Reuse a working,
   maintained Node release compatible with the lockfile (Node 22 or newer) and its npm.
2. When Node or npm is missing or incompatible, follow `future-software-install`.
   Tell the user which dependency and source you will use, then perform the authorized
   setup yourself. Prefer a maintained Node LTS distribution from
   [Node.js](https://nodejs.org/en/download) in a user-writable FutureOS tools directory.
   Use the official package matching the actual OS and CPU, verify it against the
   release checksums, and resolve Node and npm from that installation. A user-local
   archive avoids admin privileges, system PATH changes, and shell profile edits.
   Use the matched Node/npm pair for the install, including the Node directory on
   that command's PATH when required. Recheck both versions after setup.
3. Use a versioned directory outside the installed Skill, for example
   `<FutureOS home>/tools/drawio-mcp/1.13.1` (FutureOS defaults to `~/.future`).
   Only provision if this directory lacks the working pinned package. Copy the
   supplied `assets/runtime/package.json` and `assets/runtime/package-lock.json`
   into the runtime directory and run npm there. Use the selected absolute npm
   executable or its npm CLI entry point with the selected Node. Keep dependency
   files in the runtime directory so a Skill upgrade can reuse them.

   ```sh
   npm ci --prefix "<absolute-runtime-dir>" --omit=dev --ignore-scripts --no-audit --no-fund --registry https://registry.npmjs.org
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

If a download or install fails, diagnose the reported source, permissions, or
runtime error. If user action is required by the OS or permissions, explain that
specific step instead of handing off the whole setup. Until MCP is ready, preserve
the current author file and complete evidence work or create a plain XML draft as
appropriate.

[Official MCP package and tools](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server)
