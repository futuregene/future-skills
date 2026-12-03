import { lstat, readFile, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { fetchIcon, normalize, timeoutMs, workspaceDirectory, writeAtomically } from './icon-files.mjs';

const iconRoot = 'https://bioicons.com/icons/';
const maxAgeMs = 600_000;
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
    console.log(JSON.stringify(await fetchIcon(workspace, candidate(record), 'Bioicons')));
  }
} catch (error) {
  console.error('Bioicons: ' + error.message);
  process.exitCode = 1;
}
