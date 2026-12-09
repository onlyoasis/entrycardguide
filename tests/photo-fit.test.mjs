import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzePixels,
  byteLimits,
  checkExistingPhoto,
  checkOutput,
  cropRatio,
  densityFor,
  fitBytes,
  inspectImageBytes,
  jpegToPdf,
  outputFormat,
  planPrintSheet,
  planSize,
  setJpegDensity,
  stripJpegMetadata,
} from "../assets/js/lib/photo-fit.ts";

// Stand-in for canvas.toBlob: bytes grow with pixels and quality.
// bpp(q) is bytes per pixel; a "detailed" photo compresses worse than a flat one.
const encoder = (bpp) => async (w, h, q) => ({ size: Math.round(w * h * bpp(q)), w, h, q });
const detailed = encoder((q) => 0.05 + q * 0.5);
const flat = encoder((q) => 0.02 + q * 0.09);

const vietnam = { ratioW: 40, ratioH: 60, outW: 600, outH: 900, kbMax: 2000, mmW: 40, formats: ["jpg"] };
const nzeta = { ratioW: 3, ratioH: 4, outW: 1200, outH: 1600, pxMinW: 900, pxMinH: 1200, pxMaxW: 2250, pxMaxH: 3000, kbMin: 500, kbMax: 3000, formats: ["jpg"] };

test("byteLimits reads KB conservatively in both directions", () => {
  assert.deepEqual(byteLimits({ kbMin: 10, kbMax: 1000 }), { min: 10240, max: 1_000_000 });
  assert.deepEqual(byteLimits({}), { min: 0, max: Infinity });
});

test("outputFormat writes PDF only when PDF is the sole accepted format", () => {
  assert.equal(outputFormat({ formats: ["pdf"] }), "pdf");
  assert.equal(outputFormat({ formats: ["jpg", "pdf"] }), "jpg");
  assert.equal(outputFormat({}), "jpg");
});

test("cropRatio uses the published ratio, then the output size, else free", () => {
  assert.equal(cropRatio({ ratioW: 1, ratioH: 1, outW: 600, outH: 600 }), 1);
  assert.equal(cropRatio({ outW: 900, outH: 1125 }), 0.8);
  assert.equal(cropRatio({ outLong: 1600 }), null);
});

test("planSize keeps a fixed output and raises it to the published minimum", () => {
  assert.deepEqual(planSize(vietnam, 3000, 4500), { w: 600, h: 900 });
  assert.deepEqual(planSize({ outW: 600, outH: 800, pxMinW: 900, pxMinH: 1200 }, 600, 800), { w: 900, h: 1200 });
});

test("planSize scales a free crop down to the long-side cap and never up", () => {
  assert.deepEqual(planSize({ outLong: 1600 }, 4000, 3000), { w: 1600, h: 1200 });
  assert.deepEqual(planSize({ outLong: 1600 }, 800, 600), { w: 800, h: 600 });
});

test("fitBytes accepts the first encoding when it is inside the limits", async () => {
  const r = await fitBytes(detailed, vietnam, { w: 600, h: 900 });
  assert.equal(r.ok, true);
  assert.equal(r.quality, 0.92);
  assert.deepEqual(r.size, { w: 600, h: 900 });
});

test("fitBytes lowers quality, then size, to get under a small cap", async () => {
  const china = { outLong: 1200, kbMax: 100, formats: ["jpg", "png"] };
  const r = await fitBytes(detailed, china, { w: 1200, h: 800 });
  assert.equal(r.ok, true);
  assert.ok(r.out.size <= 100_000, `got ${r.out.size}`);
  assert.ok(r.size.w < 1200, "had to shrink");
  assert.ok(Math.abs(r.size.w / r.size.h - 1.5) < 0.01, "kept the shape");
});

test("fitBytes stops at the published minimum pixels instead of breaking it", async () => {
  const r = await fitBytes(detailed, { ...vietnam, kbMax: 5, pxMinW: 600, pxMinH: 900 }, { w: 600, h: 900 });
  assert.equal(r.ok, false);
  assert.equal(r.reason, "too_big");
  assert.deepEqual(r.size, { w: 600, h: 900 });
});

test("fitBytes grows a flat photo towards the maximum to reach a minimum size", async () => {
  const r = await fitBytes(flat, nzeta, { w: 1200, h: 1600 });
  assert.equal(r.ok, true);
  assert.ok(r.out.size >= 500 * 1024, `got ${r.out.size}`);
  assert.ok(r.size.w > 1200 && r.size.w <= 2250);
  assert.ok(r.size.h <= 3000);
});

test("fitBytes reports too_small when it cannot grow any further", async () => {
  const capped = { ...nzeta, pxMaxW: 1200, pxMaxH: 1600 };
  const r = await fitBytes(flat, capped, { w: 1200, h: 1600 });
  assert.equal(r.ok, false);
  assert.equal(r.reason, "too_small");
});

test("checkOutput flags pixels, ratio, bytes and format against the rules", () => {
  const good = checkOutput(nzeta, { w: 1200, h: 1600, bytes: 600_000, format: "jpg" });
  assert.ok(good.every((c) => c.ok), JSON.stringify(good));
  const bad = Object.fromEntries(checkOutput(nzeta, { w: 800, h: 1000, bytes: 200_000, format: "pdf" }).map((c) => [c.key, c.ok]));
  assert.deepEqual(bad, { format: false, pixels: false, ratio: false, bytes: false });
});

test("densityFor matches printed size, defaulting to 300 dpi", () => {
  assert.equal(densityFor(472, 40), 300);
  assert.equal(densityFor(600, 40), 381);
  assert.equal(densityFor(600, undefined), 300);
});

test("setJpegDensity rewrites an existing JFIF header", () => {
  const jfif = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9]);
  const out = setJpegDensity(jfif, 381);
  assert.equal(out.length, jfif.length);
  assert.deepEqual([...out.subarray(13, 18)], [1, 1, 125, 1, 125]);
  assert.equal(jfif[13], 0, "input untouched");
});

test("setJpegDensity inserts a JFIF header when the encoder wrote none", () => {
  const exif = Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x04, 0x00, 0x00, 0xff, 0xd9]);
  const out = setJpegDensity(exif, 300);
  assert.equal(out.length, exif.length + 18);
  assert.equal(String.fromCharCode(...out.subarray(6, 10)), "JFIF");
  assert.deepEqual([...out.subarray(20, 22)], [0xff, 0xe1], "original segments follow");
});

test("jpegToPdf writes a one-page PDF whose xref offsets point at each object", () => {
  const jpeg = Uint8Array.from([0xff, 0xd8, 1, 2, 3, 4, 5, 0xff, 0xd9]);
  const pdf = jpegToPdf(jpeg, 1600, 1100);
  const text = Buffer.from(pdf).toString("latin1");
  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.endsWith("%%EOF\n"));
  assert.match(text, /\/Width 1600 \/Height 1100 .*\/Filter \/DCTDecode \/Length 9 >>/);

  const startxref = Number(text.match(/startxref\n(\d+)\n/)[1]);
  assert.equal(text.slice(startxref, startxref + 4), "xref");
  const offsets = [...text.slice(startxref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  assert.equal(offsets.length, 5);
  offsets.forEach((o, i) => assert.equal(text.slice(o, o + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`));

  const start = text.indexOf("stream\n") + "stream\n".length;
  assert.deepEqual([...pdf.subarray(start, start + jpeg.length)], [...jpeg], "JPEG embedded unchanged");
});

test("inspectImageBytes uses magic bytes and recognizes filename aliases", () => {
  const cases = [
    ["jpg", [0xff, 0xd8, 0xff], "PHOTO.JPEG"],
    ["png", [0x89, 0x50, 0x4e, 0x47], "photo.png"],
    ["webp", Buffer.from("RIFF\0\0\0\0WEBP"), "photo.webp"],
    ["pdf", Buffer.from("%PDF-"), "passport.pdf"],
    ...["heic", "heix", "mif1"].map((brand) => ["heic", Buffer.from("\0\0\0\x18ftyp" + brand), "photo.heif"]),
  ];
  for (const [format, signature, name] of cases) {
    assert.equal(inspectImageBytes(Uint8Array.from(signature), name).format, format);
    assert.equal(inspectImageBytes(Uint8Array.from(signature), name).extensionMismatch, false);
  }
  const png = Uint8Array.of(0x89, 0x50, 0x4e, 0x47);
  assert.equal(inspectImageBytes(png, "fake.jpg").extensionMismatch, true);
  assert.equal(inspectImageBytes(png, "photo").extensionMismatch, false);
  assert.equal(inspectImageBytes(Uint8Array.of(0xff, 0xd8), "broken.jpg").format, "unknown");
  assert.equal(inspectImageBytes(Buffer.from("RIFFnoneWAVE")).format, "unknown");
});

const jpegSegment = (marker, text) => {
  const body = Buffer.from(text);
  const length = body.length + 2;
  return [0xff, marker, length >> 8, length & 255, ...body];
};

test("inspectImageBytes separates actual JPEG metadata from text and handles truncation", () => {
  const jpeg = Uint8Array.of(
    0xff, 0xd8,
    ...jpegSegment(0xe1, "Exif\0\0"),
    ...jpegSegment(0xe1, "http://ns.adobe.com/xap/1.0/\0<XMP>"),
    ...jpegSegment(0xe2, "ICC_PROFILE\0"),
    ...jpegSegment(0xfe, "<ScRiPt>"),
    0xff, 0xd9,
  );
  assert.deepEqual(inspectImageBytes(jpeg, "photo.jpg"), {
    format: "jpg", extensionMismatch: false, exif: true, xmp: true, icc: true, suspicious: true,
  });
  const comment = Uint8Array.of(0xff, 0xd8, ...jpegSegment(0xfe, "Exif\0\0 <?PHP"), 0xff, 0xd9);
  assert.equal(inspectImageBytes(comment).exif, false);
  assert.equal(inspectImageBytes(comment).suspicious, true);
  assert.equal(inspectImageBytes(Uint8Array.of(0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff)).exif, false);
});

const pixels = (w, h, value) => Uint8ClampedArray.from(
  { length: w * h * 4 },
  (_, i) => i % 4 === 3 ? 255 : value(Math.floor(i / 4) % w, Math.floor(i / (w * 4))),
);

test("analyzePixels separates a neutral light background from dark or uneven borders", () => {
  const w = 60;
  const h = 80;
  const inspect = (value) => analyzePixels(pixels(w, h, value), w, h);
  const flat = inspect(() => 242);
  assert.equal(flat.sharpness, 0);
  assert.equal(flat.blurry, true);
  assert.equal(flat.bgLightness, 242);
  assert.equal(flat.bgStd, 0);
  assert.equal(flat.bgOk, true);
  assert.equal(inspect(() => 60).bgOk, false);
  assert.equal(inspect((x) => x < w / 2 ? 160 : 255).bgOk, false);
  const sharp = inspect((x, y) => x > 10 && x < 50 && y > 10 ? ((x + y) % 2 ? 40 : 190) : 242);
  assert.equal(sharp.blurry, false);
  assert.equal(sharp.bgOk, true);
  assert.equal(analyzePixels(Uint8ClampedArray.of(255, 0, 0, 255), 1, 1).bgOk, false);
});

test("checkExistingPhoto distinguishes file-rule failures from advisory visual and metadata checks", () => {
  const p = { ...vietnam, kind: "face", pxMinW: 600, pxMinH: 900 };
  const png = inspectImageBytes(Uint8Array.of(0x89, 0x50, 0x4e, 0x47), "photo.jpg");
  const visual = { sharpness: 0, blurry: true, bgLightness: 130, bgStd: 25, bgOk: false };
  const input = { inspection: { ...png, suspicious: true }, w: 400, h: 400, bytes: 2_500_000, visual };
  const statuses = (preset, state) => Object.fromEntries(checkExistingPhoto(preset, state).map(({ key, status }) => [key, status]));
  assert.deepEqual(statuses(p, input), {
    format: "fail", extension: "fail", pixels: "fail", ratio: "fail", bytes: "fail",
    sharpness: "warn", background: "warn", metadata: "warn",
  });
  const jpg = { ...png, format: "jpg", extensionMismatch: false };
  assert.deepEqual(statuses(p, { inspection: jpg, w: 600, h: 900, bytes: 80_000 }), {
    format: "ok", pixels: "ok", ratio: "ok", bytes: "ok", metadata: "ok",
  });
  assert.deepEqual(statuses({ kind: "passport", formats: ["pdf"], kbMax: 300 }, {
    inspection: inspectImageBytes(Buffer.from("%PDF-")), bytes: 25_000,
  }), { format: "ok", bytes: "ok" });
  assert.equal(statuses({ ...p, kind: "passport" }, input).background, undefined);
  const square = { ...p, ratioW: 1, ratioH: 1 };
  assert.equal(statuses(square, { inspection: jpg, w: 600, h: 601, bytes: 80_000 }).ratio, "fail");
  assert.equal(statuses(p, { inspection: jpg, w: 667, h: 1000, bytes: 80_000 }).ratio, "ok");
});

test("planPrintSheet centers a 300 dpi grid inside the sheet and yields its cutting lines", () => {
  const sheet = planPrintSheet(40, 60);
  assert.deepEqual(
    [sheet.w, sheet.h, sheet.photoW, sheet.photoH, sheet.cols, sheet.rows, sheet.x, sheet.y],
    [1800, 1200, 472, 709, 3, 1, 192, 245],
  );
  assert.equal(sheet.lines.length, 6);
  assert.deepEqual(sheet.lines[0], { x1: 192, y1: 245, x2: 192, y2: 954 });
  assert.equal(planPrintSheet(50.8, 50.8).rows, 2);
  assert.equal(planPrintSheet(50.8, 50.8).cols, 3);
  assert.equal(planPrintSheet(1000, 60), null);
  assert.equal(planPrintSheet(0, 60), null);
  assert.equal(planPrintSheet(40, 60, 6, 4, Infinity), null);
});

test("stripJpegMetadata removes APP1 and comments while keeping the ICC profile and scan", () => {
  const head = [0xff, 0xd8];
  const icc = jpegSegment(0xe2, "ICC_PROFILE\0");
  const scan = [0xff, 0xda, 0, 3, 0, 0x44, 0xff, 0, 0xe1, 0xff, 0xd9];
  const jpeg = Uint8Array.of(...head, ...jpegSegment(0xe1, "Exif\0\0"), ...icc, ...jpegSegment(0xfe, "<script"), ...scan);
  const expected = Uint8Array.of(...head, ...icc, ...scan);
  assert.deepEqual(stripJpegMetadata(jpeg), expected);
  assert.equal(stripJpegMetadata(expected), expected);
  assert.equal(inspectImageBytes(expected).icc, true);
  assert.equal(inspectImageBytes(expected).exif, false);
});
