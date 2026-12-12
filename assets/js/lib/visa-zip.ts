// JPEG and PDF files are already compressed. ZIP's STORE method needs only
// their lengths and CRC-32, so the files never leave the current tab.
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
  return n;
});

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const b of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ b) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

/** Bundle generated files under fixed, flat ASCII names. No timestamps from the source files. */
export function visaZip(files: { name: string; bytes: Uint8Array }[]): Uint8Array {
  if (!files.length || files.length > 8) throw new RangeError('Expected 1 to 8 files');
  const names = new Set<string>();
  let payload = 0;
  let nameBytes = 0;
  for (const { name, bytes } of files) {
    if (name.length > 255 || !/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/i.test(name) ||
        /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name) || names.has(name.toLowerCase())) {
      throw new Error('Unsafe or duplicate ZIP file name');
    }
    names.add(name.toLowerCase());
    nameBytes += name.length;
    payload += bytes.length;
  }
  if (payload > 30_000_000) throw new RangeError('ZIP payload exceeds 30 MB');

  // No extra fields, comments, data descriptors or split volumes.
  const directory = files.length * 30 + nameBytes + payload;
  const end = directory + files.length * 46 + nameBytes;
  const out = new Uint8Array(end + 22);
  const view = new DataView(out.buffer);
  const u16 = (offset: number, n: number) => view.setUint16(offset, n, true);
  const u32 = (offset: number, n: number) => view.setUint32(offset, n, true);
  const encoder = new TextEncoder();
  let local = 0;
  let central = directory;
  for (const { name, bytes } of files) {
    const filename = encoder.encode(name);
    u32(local, 0x04034b50);
    u32(central, 0x02014b50);
    u16(central + 4, 20); // made by ZIP 2.0, DOS
    const crc = crc32(bytes);
    // Both headers share the fields from version needed through extra length.
    for (const offset of [local + 4, central + 6]) {
      u16(offset, 10); // STORE requires ZIP 1.0
      u16(offset + 8, 0x21); // 1980-01-01, the earliest valid DOS date
      u32(offset + 10, crc);
      u32(offset + 14, bytes.length);
      u32(offset + 18, bytes.length);
      u16(offset + 22, filename.length);
    }
    u32(central + 42, local);
    out.set(filename, central + 46);
    out.set(filename, local + 30);
    out.set(bytes, local + 30 + filename.length);
    central += 46 + filename.length;
    local += 30 + filename.length + bytes.length;
  }
  u32(end, 0x06054b50);
  u16(end + 8, files.length);
  u16(end + 10, files.length);
  u32(end + 12, end - directory);
  u32(end + 16, directory);
  return out;
}
