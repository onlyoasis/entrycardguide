import test from "node:test";
import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { visaZip } from "../assets/js/lib/visa-zip.ts";

test("visaZip stores exact file contents with matching local headers and central directory", () => {
  const files = [
    { name: "portrait.jpg", bytes: Uint8Array.of(1, 255, 216, 0, 255, 217, 2).subarray(1, 6) },
    { name: "passport-page.pdf", bytes: Buffer.from("%PDF-1.4\n%%EOF\n") },
    { name: "checklist_1.txt", bytes: Buffer.from("逐项核对文件") },
  ];
  const zip = Buffer.from(visaZip(files));
  const end = zip.length - 22;
  assert.equal(zip.readUInt32LE(end), 0x06054b50);
  assert.equal(zip.readUInt16LE(end + 8), files.length);
  assert.equal(zip.readUInt16LE(end + 10), files.length);
  const start = zip.readUInt32LE(end + 16);
  assert.equal(zip.readUInt32LE(end + 12), end - start);
  let local = 0;
  let central = start;
  for (const { name, bytes } of files) {
    assert.equal(zip.readUInt32LE(local), 0x04034b50);
    assert.equal(zip.readUInt32LE(central), 0x02014b50);
    assert.equal(zip.readUInt32LE(central + 42), local);
    for (const [base, header] of [[local + 8, local + 30], [central + 10, central + 46]]) {
      assert.equal(zip.readUInt16LE(base), 0, "stored without compression");
      assert.equal(zip.readUInt32LE(base + 6), crc32(bytes));
      assert.equal(zip.readUInt32LE(base + 10), bytes.length);
      assert.equal(zip.readUInt32LE(base + 14), bytes.length);
      assert.equal(zip.readUInt16LE(base + 18), name.length);
      assert.equal(zip.toString("ascii", header, header + name.length), name);
    }
    const data = local + 30 + name.length;
    assert.deepEqual(zip.subarray(data, data + bytes.length), Buffer.from(bytes));
    local = data + bytes.length;
    central += 46 + name.length;
  }
  assert.equal(local, start);
  assert.equal(central, end);
});

test("visaZip rejects paths, unsafe names and names that collide on extraction", () => {
  const entry = (name) => ({ name, bytes: Uint8Array.of(1) });
  for (const name of ["", ".", "..", ".photo", "../p.jpg", "a/b", "c:\\p.jpg", "NUL.pdf", "a. ", "a\0b", "人.jpg", "a".repeat(256)]) {
    assert.throws(() => visaZip([entry(name)]), /name/);
  }
  for (const name of ["photo.jpg", "PHOTO.JPG"]) {
    assert.throws(() => visaZip([entry("photo.jpg"), entry(name)]), /name/);
  }
});

test("visaZip bounds file count and total payload before allocating the archive", () => {
  const entries = Array.from({ length: 9 }, (_, i) => ({ name: `${i}.jpg`, bytes: Uint8Array.of(i) }));
  assert.throws(() => visaZip([]), RangeError);
  assert.throws(() => visaZip(entries), RangeError);
  assert.ok(visaZip(entries.slice(0, 8)).length > 0);
  const bytes = new Uint8Array(4_000_000);
  assert.throws(() => visaZip(entries.slice(0, 8).map(({ name }) => ({ name, bytes }))), RangeError);
});
