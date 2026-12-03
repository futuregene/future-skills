import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative } from 'node:path';

const iconRoot = 'https://bioicons.com/icons/';
const maxAgeMs = 600_000;
const timeoutMs = 10_000;
const cacheFile = 'catalog.json';
const fields = ['license', 'category', 'author', 'name'];
const allowedLicenses = /^cc-(?:0|by-\d+\.\d+)$/;

function assetId(record) {
  return fields.map((field) => record[field]).join('/');
}

function candidate(record) {
  // The Bioicons index displays underscores in author directory names as spaces.
  const authorDirectory = record.author.replaceAll(' ', '_');
  const pathSegments = [record.license, record.category, authorDirectory, record.name];
  const encodedName = pathSegments.map(encodeURIComponent).join('/');
  return {
    id: assetId(record),
    name: record.name,
    category: record.category,
    author: record.author,
    license: record.license,
    url: new URL(encodedName + '.svg', iconRoot).href,
  };
}

function validCatalog(records) {
  return Array.isArray(records) && records.length > 0 && records.every((record) =>
    record && fields.every((field) => {
      const value = record[field];
      return typeof value === 'string' && value.length > 0 && value !== '.' &&
        value !== '..' && !(/[\/\\\x00-\x1f\x7f]/.test(value));
    }),
  );
}

async function workspaceDirectory(workspace, segments) {
  let directory = workspace;
  for (const segment of segments) {
    const next = join(directory, segment);
    await mkdir(next, { recursive: true });
    directory = await realpath(next);
    const fromWorkspace = relative(workspace, directory);
    if (fromWorkspace === '..' || fromWorkspace.startsWith('../') ||
        fromWorkspace.startsWith('..\\') || isAbsolute(fromWorkspace)) {
      throw new Error('Bioicons files must stay inside the workspace.');
    }
  }
  return directory;
}

async function writeAtomically(file, contents) {
  const temporary = file + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, contents, { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}

async function loadCatalog(workspace) {
  let location;
  let saved;
  try {
    const directory = await workspaceDirectory(workspace, ['.cache', 'bioicons']);
    location = join(directory, cacheFile);
    if ((await lstat(location)).isFile()) {
      const cached = JSON.parse(await readFile(location, 'utf8'));
      if (validCatalog(cached.records) && Number.isFinite(cached.expiresAt)) {
        saved = cached;
      }
    }
  } catch {
    // Cache availability should not decide whether an online lookup can proceed.
  }

  if (saved && saved.expiresAt > Date.now()) {
    return { cache: 'fresh', records: saved.records };
  }

  let records;
  let etag;
  let cache;
  try {
    const headers = typeof saved?.etag === 'string' ? { 'If-None-Match': saved.etag } : {};
    const response = await fetch(new URL('icons.json', iconRoot), {
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.status === 304 && saved) {
      records = saved.records;
      etag = saved.etag;
      cache = 'revalidated';
    } else {
      if (!response.ok) {
        throw new Error('Bioicons catalog returned HTTP ' + response.status);
      }
      records = await response.json();
      if (!validCatalog(records)) {
        throw new Error('Bioicons returned an unexpected catalog format.');
      }
      etag = response.headers.get('etag');
      cache = 'downloaded';
    }
  } catch (error) {
    if (saved) {
      return { cache: 'stale', records: saved.records };
    }
    throw error;
  }

  if (location) {
    const entry = { records, etag, expiresAt: Date.now() + maxAgeMs };
    await writeAtomically(location, JSON.stringify(entry)).catch(() => {});
  }
  return { cache, records };
}

function normalize(value) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function relevance(record, query, words) {
  const name = normalize(record.name);
  const category = normalize(record.category);
  if (name === query) return 3;
  if ((' ' + name + ' ').includes(' ' + query + ' ')) return 2;
  if (words.every((word) => name.includes(word))) return 1;
  if (words.every((word) => name.includes(word) || category.includes(word))) return 0;
  return -1;
}

function search(records, keyword, category) {
  const query = normalize(keyword);
  if (!query) throw new Error('Search requires at least one keyword.');
  const words = query.split(' ');
  return records.filter((record) =>
    allowedLicenses.test(record.license) && (!category || normalize(record.category) === category),
  ).map((record) => ({ record, score: relevance(record, query, words) }))
    .filter(({ score }) => score >= 0)
    .sort((left, right) => right.score - left.score ||
      Number(right.record.license === 'cc-0') - Number(left.record.license === 'cc-0') ||
      assetId(left.record).localeCompare(assetId(right.record)))
    .slice(0, 5)
    .map(({ record }) => candidate(record));
}

function validateSvg(bytes) {
  const content = bytes.toString('utf8');
  // Keep the original SVG bytes. Skip files whose visible result would need a browser or remote resource.
  const root = /^(?:\s|<\?xml\s[^?]*\?>|<!--[\s\S]*?-->|<!DOCTYPE\s+svg\s[^>]*>)*<svg(?=\s|>)/i;
  const active = /<\s*(?:[\w.-]+:)?(?:script|foreignObject)\b|\son[\w:.-]*\s*=|<!ENTITY\b|<\?xml-stylesheet\b|@import\b/i;
  const links = [...content.matchAll(/(?:\s(?:xlink:)?href\s*=\s*|\burl\(\s*)(?:["']\s*)?([^"'()\s>]+)/gi)];
  if (!root.test(content) || !/<\/svg\s*>\s*$/i.test(content) || active.test(content) ||
      links.some(([, href]) => !href.startsWith('#') && !/^data:image\//i.test(href))) {
    throw new Error('Bioicons asset is not a self-contained SVG image.');
  }
}

async function fetchIcon(workspace, record) {
  const selected = candidate(record);
  const directory = await workspaceDirectory(workspace, ['assets', 'bioicons']);
  const hash = createHash('sha256').update(selected.id).digest('hex').slice(0, 16);
  const filename = normalize(selected.name).replace(/[^a-z0-9]+/g, '-').slice(0, 48);
  const local = join(directory, (filename || 'icon') + '-' + hash + '.svg');
  let bytes;
  const existing = await lstat(local).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (existing) {
    if (!existing.isFile()) throw new Error('The Bioicons asset path is not a file.');
    bytes = await readFile(local);
  } else {
    const response = await fetch(selected.url, {
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      throw new Error('Bioicons SVG returned HTTP ' + response.status);
    }
    if (response.headers.get('content-type')?.split(';', 1)[0] !== 'image/svg+xml') {
      throw new Error('Bioicons asset response is not SVG.');
    }
    bytes = Buffer.from(await response.arrayBuffer());
  }
  validateSvg(bytes);
  if (!existing) await writeAtomically(local, bytes);
  return { ...selected, path: relative(workspace, local).replaceAll('\\', '/') };
}

try {
  const args = process.argv.slice(2);
  const [command, value, flag, category] = args;
  const isSearch = command === 'search' &&
    (args.length === 2 || (args.length === 4 && flag === '--category' && normalize(category)));
  const isFetch = command === 'fetch' && args.length === 2;
  if (!value || (!isSearch && !isFetch)) {
    throw new Error("Usage: bioicons.mjs search '<keywords>' [--category '<category>'] or fetch '<candidate-id>'");
  }
  const workspace = await realpath(process.cwd());
  const { cache, records } = await loadCatalog(workspace);
  if (isSearch) {
    console.log(JSON.stringify({ cache, candidates: search(records, value, category && normalize(category)) }));
  } else {
    const record = records.find((item) => allowedLicenses.test(item.license) && assetId(item) === value);
    if (!record) throw new Error('Choose a candidate ID from the Bioicons search result.');
    console.log(JSON.stringify(await fetchIcon(workspace, record)));
  }
} catch (error) {
  console.error('Bioicons: ' + error.message);
  process.exitCode = 1;
}
