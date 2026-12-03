import { realpath } from 'node:fs/promises';
import { fetchIcon, timeoutMs } from './icon-files.mjs';

const site = 'https://scidraw.io';
const drawings = new URL('/api/v1/drawings/', site);
const slugPattern = /^[a-z0-9_-]+$/i;
const licenses = new Map([
  ['cc-by', { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }],
  ['cc0', { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }],
]);

async function readJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error('SciDraw API returned HTTP ' + response.status);
  return response.json();
}

function svgUrl(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  const url = new URL(value);
  // The API sometimes gives an HTTP link for an asset served over HTTPS.
  if (url.protocol === 'http:' && url.host === 'scidraw.io') url.protocol = 'https:';
  if (url.origin !== site || url.username || url.password ||
      !url.pathname.startsWith('/files/') || !/\.svg$/i.test(url.pathname)) return null;
  return url.href;
}

function authorName(author) {
  return typeof author?.full_name === 'string' ? author.full_name.trim() : '';
}

function candidate(record, author) {
  const license = licenses.get(record?.license);
  if (!license || typeof record.slug !== 'string' || !slugPattern.test(record.slug) ||
      record.image_type !== 'svg' || typeof record.name !== 'string' || !record.name.trim()) {
    return null;
  }
  const url = svgUrl(record.image_url);
  if (!url || (record.license === 'cc-by' && !author)) return null;
  return {
    id: record.slug,
    name: record.name.trim(),
    category: record.category_name,
    author,
    license: license.name,
    licenseUrl: license.url,
    source: new URL('/drawing/' + record.slug, site).href,
    doi: record.doi || undefined,
    url,
  };
}

async function search(keyword) {
  const url = new URL(drawings);
  url.search = new URLSearchParams({ search: keyword, image_type: 'svg', page_size: '20' });
  const result = await readJson(url);
  if (!Array.isArray(result?.results)) throw new Error('SciDraw returned an unexpected search response.');
  const candidates = result.results
    .map((record) => candidate(record, authorName(record?.primary_author)))
    .filter(Boolean)
    .slice(0, 5);
  return { candidates };
}

async function fetchDrawing(slug) {
  if (!slugPattern.test(slug)) throw new Error('Choose a candidate ID from the SciDraw search result.');
  const record = await readJson(new URL(slug + '/', drawings));
  if (record?.slug !== slug || !Array.isArray(record.authors)) {
    throw new Error('SciDraw returned an unexpected drawing record.');
  }
  const author = record.authors.map(authorName).filter(Boolean).join(', ');
  const selected = candidate(record, author);
  if (!selected) throw new Error('This drawing lacks a supported SVG, license, or author credit.');
  return fetchIcon(await realpath(process.cwd()), selected, 'SciDraw');
}

try {
  const [command, value, ...extra] = process.argv.slice(2);
  if (extra.length || !value?.trim() || !['search', 'fetch'].includes(command)) {
    throw new Error("Usage: scidraw.mjs search '<keywords>' or fetch '<candidate-id>'");
  }
  const result = command === 'search' ? await search(value.trim()) : await fetchDrawing(value.trim());
  console.log(JSON.stringify(result));
} catch (error) {
  console.error('SciDraw: ' + error.message);
  process.exitCode = 1;
}
