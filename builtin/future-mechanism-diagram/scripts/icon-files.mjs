import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative } from 'node:path';

export const timeoutMs = 10_000;

export function normalize(value) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export async function workspaceDirectory(workspace, segments) {
  let directory = workspace;
  for (const segment of segments) {
    const next = join(directory, segment);
    await mkdir(next, { recursive: true });
    directory = await realpath(next);
    const fromWorkspace = relative(workspace, directory);
    if (fromWorkspace === '..' || fromWorkspace.startsWith('../') ||
        fromWorkspace.startsWith('..\\') || isAbsolute(fromWorkspace)) {
      throw new Error('Icon files must stay inside the workspace.');
    }
  }
  return directory;
}

export async function writeAtomically(file, contents) {
  const temporary = file + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, contents, { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}

function validateSvg(bytes, provider) {
  const content = bytes.toString('utf8');
  // Keep the original SVG bytes. Skip files whose visible result would need a browser or remote resource.
  const root = /^(?:\s|<\?xml\s[^?]*\?>|<!--[\s\S]*?-->|<!DOCTYPE\s+svg\s[^>]*>)*<svg(?=\s|>)/i;
  const active = /<\s*(?:[\w.-]+:)?(?:script|foreignObject)\b|\son[\w:.-]*\s*=|<!ENTITY\b|<\?xml-stylesheet\b|@import\b/i;
  const links = [...content.matchAll(/(?:\s(?:xlink:)?href\s*=\s*|\burl\(\s*)(?:["']\s*)?([^"'()\s>]+)/gi)];
  if (!root.test(content) || !/<\/svg\s*>\s*$/i.test(content) || active.test(content) ||
      links.some(([, href]) => !href.startsWith('#') && !/^data:image\//i.test(href))) {
    throw new Error(provider + ' asset is not a self-contained SVG image.');
  }
}

export async function fetchIcon(workspace, selected, provider) {
  const directory = await workspaceDirectory(workspace, ['assets', provider.toLowerCase()]);
  const hash = createHash('sha256').update(selected.id).digest('hex').slice(0, 16);
  const filename = normalize(selected.name).replace(/[^a-z0-9]+/g, '-').slice(0, 48);
  const local = join(directory, (filename || 'icon') + '-' + hash + '.svg');
  let bytes;
  const existing = await lstat(local).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (existing) {
    if (!existing.isFile()) throw new Error(provider + ' asset path is not a file.');
    bytes = await readFile(local);
  } else {
    const response = await fetch(selected.url, {
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      throw new Error(provider + ' SVG returned HTTP ' + response.status);
    }
    if (response.headers.get('content-type')?.split(';', 1)[0] !== 'image/svg+xml') {
      throw new Error(provider + ' asset response is not SVG.');
    }
    bytes = Buffer.from(await response.arrayBuffer());
  }
  validateSvg(bytes, provider);
  if (!existing) await writeAtomically(local, bytes);
  return { ...selected, path: relative(workspace, local).replaceAll('\\', '/') };
}
