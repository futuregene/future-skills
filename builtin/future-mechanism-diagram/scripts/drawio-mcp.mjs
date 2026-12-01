import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';

const serverName = 'drawio-mechanism';
const packageName = '@drawio/mcp';
const packageVersion = '1.13.1';
const actions = new Set(['status', 'tools', 'describe', 'serve']);
const pageTools = new Set(['list_pages', 'get_page', 'set_page']);

function run([runtime, future, action, ...args]) {
  if (!runtime || !future || !isAbsolute(future) || !actions.has(action)) {
    throw new Error('Usage: node drawio-mcp.mjs <runtime-directory> <absolute-future-executable> <status|tools|describe|serve> [args...]');
  }
  if (action === 'describe' && !pageTools.has(args[0])) {
    throw new Error('Describe requires one of list_pages, get_page, or set_page as its first argument.');
  }

  const runtimeDirectory = resolve(runtime);
  const packageDirectory = join(runtimeDirectory, 'node_modules', '@drawio', 'mcp');
  const entry = join(packageDirectory, 'src', 'index.js');
  try {
    const manifest = JSON.parse(readFileSync(join(packageDirectory, 'package.json'), 'utf8'));
    if (manifest.name !== packageName || manifest.version !== packageVersion || !statSync(entry).isFile()) {
      throw new Error('Package does not match the pinned executable.');
    }
  } catch (error) {
    throw new Error(`Expected ${packageName}@${packageVersion} in ${runtimeDirectory}. Install or repair the locked runtime first. ${error.message}`);
  }

  const privateConfigDirectory = mkdtempSync(join(tmpdir(), 'future-drawio-mcp-'));
  try {
    // FUTURE_HOME is scoped to the CLI subprocess. It only supplies this server configuration.
    const config = {
      servers: {
        [serverName]: {
          command: process.execPath,
          args: [entry],
          env: { DRAWIO_BROWSER: 'off', DRAWIO_ICON_SERVICE_URL: 'off' },
          cwd: runtimeDirectory,
        },
      },
    };
    writeFileSync(join(privateConfigDirectory, 'mcp.json'), JSON.stringify(config), { mode: 0o600 });
    const result = spawnSync(future, ['mcp', action, serverName, ...args], {
      env: { ...process.env, FUTURE_HOME: privateConfigDirectory },
      stdio: 'inherit',
    });
    if (result.error) throw result.error;
    if (result.signal) throw new Error(`FutureOS MCP exited on signal ${result.signal}.`);
    return result.status ?? 1;
  } finally {
    try {
      rmSync(privateConfigDirectory, { recursive: true, force: true });
    } catch (error) {
      console.error(`Could not remove temporary draw.io configuration: ${error.message}`);
    }
  }
}

try {
  process.exitCode = run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
