import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';

const serverName = 'drawio-mechanism';
const packageName = '@drawio/mcp';
const packageVersion = '1.13.1';
const latestMetadata = 'https://registry.npmjs.org/@drawio%2Fmcp/latest';
const stableVersion = /^\d+\.\d+\.\d+$/;
const actions = new Set(['status', 'tools', 'describe', 'serve']);
const pageTools = new Set(['list_pages', 'get_page', 'set_page']);

function getPackageVersion(manifest) {
  if (manifest?.name !== packageName || typeof manifest.version !== 'string' || !stableVersion.test(manifest.version)) {
    throw new Error(`Expected an official ${packageName} manifest with a stable version.`);
  }
  return manifest.version;
}

async function checkUpdate([manifestPath, ...extra]) {
  if (extra.length || (manifestPath !== undefined && !isAbsolute(manifestPath))) {
    throw new Error('Usage: node drawio-mcp.mjs check-update [absolute-installed-package-json]');
  }
  const installedVersion = manifestPath
    ? getPackageVersion(JSON.parse(readFileSync(manifestPath, 'utf8')))
    : null;
  const report = { package: packageName, installedVersion, bundledVersion: packageVersion };
  try {
    const response = await fetch(latestMetadata, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const latestVersion = getPackageVersion(await response.json());
    const isNewer = (candidate, current) => candidate.localeCompare(current, 'en', { numeric: true }) > 0;
    console.log(JSON.stringify({
      ...report,
      latestVersion,
      installedUpdateAvailable: installedVersion === null ? null : isNewer(latestVersion, installedVersion),
      upstreamAheadOfBundle: isNewer(latestVersion, packageVersion),
    }));
    return 0;
  } catch (error) {
    console.log(JSON.stringify({ ...report, latestVersion: null, error: error.cause?.message ?? error.message }));
    return 1;
  }
}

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
    if (getPackageVersion(manifest) !== packageVersion || !statSync(entry).isFile()) {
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
  const args = process.argv.slice(2);
  process.exitCode = args[0] === 'check-update' ? await checkUpdate(args.slice(1)) : run(args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
