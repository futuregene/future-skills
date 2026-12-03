import { open } from 'node:fs/promises';
import { promisify } from 'node:util';
import { inflateRaw } from 'node:zlib';

const inflate = promisify(inflateRaw);
const maxDirectoryBytes = 16 * 1024 * 1024;
const maxAssetBytes = 64 * 1024 * 1024;
const endRecordBytes = 22;
const centralHeaderBytes = 46;
const localHeaderBytes = 30;
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) {
    value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  }
  return value;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

async function readExactly(file, offset, length) {
  const buffer = Buffer.allocUnsafe(length);
  for (let filled = 0; filled < length;) {
    const { bytesRead } = await file.read(buffer, filled, length - filled, offset + filled);
    if (bytesRead === 0) throw new Error('ZIP archive is truncated.');
    filled += bytesRead;
  }
  return buffer;
}

async function readDirectory(file, size) {
  if (size < endRecordBytes || size > 0xffffffff) {
    throw new Error('Invalid ZIP size or unsupported ZIP64 archive.');
  }
  const tailSize = Math.min(size, endRecordBytes + 0xffff);
  const tailOffset = size - tailSize;
  const tail = await readExactly(file, tailOffset, tailSize);
  for (let end = tail.length - endRecordBytes; end >= 0; end--) {
    if (tail.readUInt32LE(end) !== 0x06054b50 ||
        end + endRecordBytes + tail.readUInt16LE(end + 20) !== tail.length) continue;

    const entries = tail.readUInt16LE(end + 10);
    const length = tail.readUInt32LE(end + 12);
    const offset = tail.readUInt32LE(end + 16);
    if (tail.readUInt16LE(end + 4) !== 0 || tail.readUInt16LE(end + 6) !== 0 ||
        tail.readUInt16LE(end + 8) !== entries || entries === 0xffff ||
        length === 0xffffffff || offset === 0xffffffff) {
      throw new Error('Unsupported split or ZIP64 archive.');
    }
    if (length > maxDirectoryBytes || length < entries * centralHeaderBytes ||
        offset + length !== tailOffset + end) {
      throw new Error('Invalid or oversized ZIP central directory.');
    }
    return { data: await readExactly(file, offset, length), offset, entries };
  }
  throw new Error('ZIP end-of-directory record is missing.');
}

function findAsset(directory, name, relativePath) {
  let cursor = 0;
  let selected;
  for (let index = 0; index < directory.entries; index++) {
    const data = directory.data;
    if (cursor + centralHeaderBytes > data.length || data.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Invalid ZIP central directory entry.');
    }
    const start = cursor + centralHeaderBytes;
    const end = start + data.readUInt16LE(cursor + 28);
    const next = end + data.readUInt16LE(cursor + 30) + data.readUInt16LE(cursor + 32);
    if (next > data.length) throw new Error('ZIP central directory entry is truncated.');
    if (data.subarray(start, end).equals(name)) {
      if (selected) throw new Error('ZIP contains duplicate entries for ' + relativePath + '.');
      if (data.readUInt16LE(cursor + 34) !== 0) throw new Error('Unsupported split ZIP entry.');
      selected = {
        flags: data.readUInt16LE(cursor + 8),
        method: data.readUInt16LE(cursor + 10),
        crc: data.readUInt32LE(cursor + 16),
        compressedBytes: data.readUInt32LE(cursor + 20),
        bytes: data.readUInt32LE(cursor + 24),
        offset: data.readUInt32LE(cursor + 42),
      };
    }
    cursor = next;
  }
  if (cursor !== directory.data.length) throw new Error('ZIP central directory entry count is incorrect.');
  if (!selected) throw new Error('ZIP asset not found: ' + relativePath);
  return selected;
}

/** Read only the named asset, without extracting the ZIP or resolving its paths on disk. */
export async function readZipAsset(archivePath, relativePath, expectedBytes) {
  if (typeof relativePath !== 'string' || /[\\\0]/.test(relativePath) ||
      /^[a-z]:/i.test(relativePath) ||
      relativePath.split('/').some((part) => !part || part === '.' || part === '..')) {
    throw new Error('Invalid relative ZIP asset path.');
  }
  if (!Number.isSafeInteger(expectedBytes) || expectedBytes < 0 || expectedBytes > maxAssetBytes) {
    throw new Error('Invalid or oversized ZIP asset size.');
  }
  const name = Buffer.from(relativePath, 'utf8');
  const file = await open(archivePath, 'r');
  try {
    const stat = await file.stat();
    if (!stat.isFile()) throw new Error('ZIP archive path is not a file.');
    const directory = await readDirectory(file, stat.size);
    const entry = findAsset(directory, name, relativePath);
    const allowedFlags = entry.method === 8 ? 0x080e : 0x0808;
    if ((entry.flags & ~allowedFlags) || (!(entry.flags & 0x0800) && name.some((byte) => byte > 0x7f)) ||
        (entry.method !== 0 && entry.method !== 8)) {
      throw new Error('Unsupported ZIP asset encoding or compression.');
    }
    if (entry.bytes !== expectedBytes || entry.compressedBytes > maxAssetBytes ||
        entry.offset + localHeaderBytes > directory.offset ||
        (entry.method === 0 && entry.compressedBytes !== entry.bytes)) {
      throw new Error('Invalid or oversized ZIP asset entry.');
    }

    const header = await readExactly(file, entry.offset, localHeaderBytes);
    if (header.readUInt32LE(0) !== 0x04034b50 || header.readUInt16LE(6) !== entry.flags ||
        header.readUInt16LE(8) !== entry.method || header.readUInt16LE(26) !== name.length ||
        (!(entry.flags & 0x08) && (header.readUInt32LE(14) !== entry.crc ||
          header.readUInt32LE(18) !== entry.compressedBytes || header.readUInt32LE(22) !== entry.bytes))) {
      throw new Error('ZIP asset header does not match its central directory entry.');
    }
    const nameOffset = entry.offset + localHeaderBytes;
    const payloadOffset = nameOffset + name.length + header.readUInt16LE(28);
    if (payloadOffset + entry.compressedBytes > directory.offset ||
        !(await readExactly(file, nameOffset, name.length)).equals(name)) {
      throw new Error('Invalid ZIP asset data bounds or filename.');
    }

    const compressed = await readExactly(file, payloadOffset, entry.compressedBytes);
    const bytes = entry.method === 0 ? compressed : await inflate(compressed, { maxOutputLength: expectedBytes || 1 });
    if (bytes.length !== expectedBytes || crc32(bytes) !== entry.crc) {
      throw new Error('ZIP asset failed size or CRC validation.');
    }
    return bytes;
  } finally {
    await file.close();
  }
}
