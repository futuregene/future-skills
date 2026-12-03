import { randomUUID } from 'node:crypto';
import { mkdir, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative } from 'node:path';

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

export function validateSvg(bytes) {
  const content = bytes.toString('utf8');
  // Keep the original SVG bytes. Skip files whose visible result would need a browser or remote resource.
  const root = /^(?:\s|<\?xml\s[^?]*\?>|<!--[\s\S]*?-->|<!DOCTYPE\s+svg\s[^>]*>)*<((?:[\w.-]+:)?svg)(?=\s|>)/i.exec(content);
  const closing = /<\/((?:[\w.-]+:)?svg)\s*>\s*$/i.exec(content);
  const active = /<\s*(?:[\w.-]+:)?(?:script|foreignObject)\b|\son[\w:.-]*\s*=|<!ENTITY\b|<\?xml-stylesheet\b|@import\b/i;
  const links = [...content.matchAll(/(?:\s(?:xlink:)?href\s*=\s*|\burl\(\s*)(?:["']\s*)?([^"'()\s>]+)/gi)];
  if (!root || closing?.[1] !== root[1] || active.test(content) ||
      links.some(([, href]) => !href.startsWith('#') && !/^data:image\//i.test(href))) {
    throw new Error('Selected asset is not a self-contained SVG image.');
  }
}
