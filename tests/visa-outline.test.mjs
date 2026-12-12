import assert from "node:assert/strict";
import test from "node:test";
import { suggestOutline } from "../assets/js/lib/visa-outline.ts";

// Synthetic portrait: an ellipse above a narrower neck, then shoulders.
function photo(draw, w = 200, h = 240) {
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const shade = draw(x, y);
      pixels.set([shade, shade, shade, 255], (y * w + x) * 4);
    }
  }
  return suggestOutline(pixels, w, h);
}

function subject(x, y) {
  return (x / 44) ** 2 + ((y - 90) / 62) ** 2 <= 1 ||
    (y > 120 && Math.abs(x) <= 21) || (y > 178 && Math.abs(x) <= 2 * (y - 165));
}

test("suggests source-pixel crown and chin positions for a clear, off-centre outline", () => {
  for (const [w, h, center, scale] of [[200, 240, 116, 1], [240, 360, 112, 1.5]]) {
    const points = photo((x, y) => subject((x - center) / scale, y / scale)
      ? 60 + (x * y) % 120 : 246 - ((x + y) % 8), w, h);
    assert.ok(points);
    assert.ok(Math.abs(points.crown.x - center) <= 2);
    assert.ok(Math.abs(points.chin.x - center) <= 2);
    assert.ok(Math.abs(points.crown.y / scale - 28) <= 3);
    assert.ok(Math.abs(points.chin.y / scale - 152) <= 10);
  }
});

test("does not guess when a head touches an edge or another subject is visible", () => {
  for (const shape of [
    (x, y) => subject(x - 98, y + 38),
    (x, y) => subject(x - 35, y),
    (x, y) => subject(x - 98, y - 94),
    (x, y) => subject(x - 51, y) || subject(x - 149, y),
    (x, y) => subject(x - 107, y) || ((x - 23) ** 2 + (y - 100) ** 2 < 225),
    (x, y) => subject(x - 107, y) || ((x - 23) ** 2 + (y - 187) ** 2 < 225),
  ]) {
    assert.equal(photo((x, y) => shape(x, y) ? 100 : 255), null);
  }
});

test("declines low-contrast, uneven, noisy and ambiguous silhouettes", () => {
  for (const draw of [
    () => 255,
    (x, y) => subject(x - 98, y) ? 50 : 130,
    (x, y) => subject(x - 98, y) ? 240 : 250,
    (x, y) => subject(x - 98, y) ? 100 : x < 96 ? 195 : 255,
    (x, y) => y < 30 ? 255 : (x * 77 + y * 53) % 256,
    (x, y) => y > 40 && Math.abs(x - 100) < 40 ? 30 : 255,
    (x, y) => (x - 100) ** 2 + (y - 96) ** 2 < 3600 ? 60 : 255,
  ]) assert.equal(photo(draw), null);
});

test("rejects malformed or tiny pixel buffers", () => {
  const empty = new Uint8ClampedArray();
  assert.equal(suggestOutline(empty, 200, 240), null);
  assert.equal(suggestOutline(empty, 0, 0), null);
  assert.equal(suggestOutline(new Uint8ClampedArray(16), 2, 2), null);
});
