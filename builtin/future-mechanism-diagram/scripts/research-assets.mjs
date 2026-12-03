import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { lstat, readFile, realpath, rename, unlink } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { readZipAsset } from './icon-archive.mjs';
import { normalize, validateSvg, workspaceDirectory, writeAtomically } from './icon-files.mjs';

const base = new URL('https://dl.future-os.cn/draw/');
const libraries = new Set(['bioicons', 'scidraw', 'sciicons']);
const cacheAgeMs = 600_000;
const sha256 = /^[a-f0-9]{64}$/;

async function fileStatus(path) {
  return lstat(path).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
}

async function download(file, timeoutMs) {
  const response = await fetch(new URL(file, base), {
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(file + ' returned HTTP ' + response.status);
  }
  return response;
}

function parseIndex(text, library) {
  const index = JSON.parse(text);
  const archive = index?.archive;
  if (index?.schema_version !== 1 || index.library !== library ||
      archive?.file !== library + '.zip' || !Number.isSafeInteger(archive.bytes) ||
      archive.bytes <= 0 || !sha256.test(archive.sha256) || !Array.isArray(index.assets)) {
    throw new Error('Invalid index for ' + library + '.');
  }
  return index;
}

async function loadIndex(library, cache) {
  const path = join(cache, 'index.json');
  const status = await fileStatus(path);
  let saved;
  if (status?.isFile()) {
    try {
      saved = parseIndex(await readFile(path, 'utf8'), library);
    } catch {
      // Redownload a missing or invalid index.
    }
  }
  if (saved && Date.now() - status.mtimeMs < cacheAgeMs) {
    return { index: saved, cache: 'fresh' };
  }
  let index, text;
  try {
    text = await (await download(library + '.index.json', 30_000)).text();
    index = parseIndex(text, library);
  } catch (error) {
    if (saved) return { index: saved, cache: 'stale' };
    throw error;
  }
  await writeAtomically(path, text);
  return { index, cache: 'downloaded' };
}

function usable(asset) {
  return asset?.format === 'svg' && typeof asset.id === 'string' &&
    typeof asset.title === 'string' && typeof asset.relative_path === 'string' &&
    Number.isSafeInteger(asset.bytes) && asset.bytes > 0 && sha256.test(asset.sha256) &&
    typeof asset.license === 'string' && !asset.license.includes('-NC-') &&
    !asset.validation_warning && !asset.attribution_review_required &&
    !asset.contains_script && !asset.contains_foreign_object && !asset.contains_xml_entities;
}

function describe(asset) {
  return {
    id: asset.id,
    title: asset.title,
    category: asset.category,
    author: asset.author,
    source_library: asset.source_library,
    source_url: asset.source_url,
    license: asset.license,
    license_url: asset.license_url,
    credit: asset.credit,
    doi: asset.doi,
    license_notice_path: asset.license_notice_path,
  };
}

function search(assets, query, style) {
  const words = query.split(' ');
  return assets.filter(usable).map((asset) => {
    const name = normalize(asset.title);
    const text = normalize([asset.title, asset.keywords, asset.category, asset.categories].join(' '));
    const styleText = normalize([asset.author, asset.source_library].join(' '));
    let score = -1;
    if (!style || styleText.includes(style)) {
      if (name === query) score = 3;
      else if ((' ' + name + ' ').includes(' ' + query + ' ')) score = 2;
      else if (words.every((word) => name.includes(word))) score = 1;
      else if (words.every((word) => text.includes(word))) score = 0;
    }
    return { asset, score };
  }).filter(({ score }) => score >= 0).sort((a, b) =>
    b.score - a.score || a.asset.title.localeCompare(b.asset.title) || a.asset.id.localeCompare(b.asset.id),
  ).slice(0, 8).map(({ asset }) => describe(asset));
}

async function verifiedArchive(cache, archive) {
  const path = join(cache, archive.sha256 + '.zip');
  const status = await fileStatus(path);
  if (status?.isFile() && status.size === archive.bytes) {
    const hash = createHash('sha256');
    for await (const chunk of createReadStream(path)) hash.update(chunk);
    if (hash.digest('hex') === archive.sha256) return path;
  }

  const response = await download(archive.file, 300_000);
  const temporary = path + '.' + randomUUID() + '.tmp';
  const hash = createHash('sha256');
  let bytes = 0;
  const check = new Transform({
    transform(chunk, encoding, done) {
      bytes += chunk.length;
      if (bytes > archive.bytes) return done(new Error('ZIP is larger than the index declares.'));
      hash.update(chunk);
      done(null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(response.body), check, createWriteStream(temporary, { flags: 'wx' }));
    if (bytes !== archive.bytes || hash.digest('hex') !== archive.sha256) {
      throw new Error('ZIP size or SHA-256 differs from the index.');
    }
    await rename(temporary, path);
  } finally {
    await unlink(temporary).catch(() => {});
  }
  return path;
}

function verifiedSvg(bytes, asset) {
  if (bytes.length !== asset.bytes || createHash('sha256').update(bytes).digest('hex') !== asset.sha256) {
    throw new Error('SVG size or SHA-256 differs from the index for ' + asset.id + '.');
  }
  validateSvg(bytes);
}

async function fetchSelection(workspace, cache, library, index, ids) {
  const selected = [...new Set(ids)].map((id) => {
    const asset = index.assets.find((row) => row.id === id);
    if (!usable(asset)) throw new Error('Choose a usable SVG ID from the search results: ' + id);
    return asset;
  });
  const directory = await workspaceDirectory(workspace, ['assets', library]);
  const result = [];
  let archive;
  for (const asset of selected) {
    const name = normalize(asset.title).replace(/[^a-z0-9]+/g, '-').slice(0, 48);
    const path = join(directory, (name || 'icon') + '-' + asset.sha256.slice(0, 16) + '.svg');
    const status = await fileStatus(path);
    if (status) {
      if (!status.isFile()) throw new Error('The selected SVG path is not a file.');
      verifiedSvg(await readFile(path), asset);
    } else {
      archive ??= await verifiedArchive(cache, index.archive);
      const svg = await readZipAsset(archive, asset.relative_path, asset.bytes);
      verifiedSvg(svg, asset);
      await writeAtomically(path, svg);
    }
    result.push({ ...describe(asset), path: relative(workspace, path).replaceAll('\\', '/'), sha256: asset.sha256 });
  }
  return result;
}

try {
  const [command, library, value, ...options] = process.argv.slice(2);
  const style = options.length === 2 && options[0] === '--style' && normalize(options[1]);
  const query = command === 'search' && normalize(value || '');
  const isSearch = command === 'search' && query && (options.length === 0 || style);
  const isFetch = command === 'fetch' && value && ![value, ...options].some((id) => id.startsWith('--'));
  if (!libraries.has(library) || (!isSearch && !isFetch)) {
    throw new Error("Usage: research-assets.mjs search <bioicons|scidraw|sciicons> '<keywords>' [--style '<author or library>'] or fetch <library> '<id>' [...]");
  }
  const workspace = await realpath(process.cwd());
  const cacheDirectory = await workspaceDirectory(workspace, ['.cache', 'mechanism-diagram-assets', library]);
  const { index, cache } = await loadIndex(library, cacheDirectory);
  const output = isSearch
    ? { library, cache, candidates: search(index.assets, query, style) }
    : { library, cache, assets: await fetchSelection(workspace, cacheDirectory, library, index, [value, ...options]) };
  console.log(JSON.stringify(output));
} catch (error) {
  console.error('Research assets: ' + error.message);
  process.exitCode = 1;
}
