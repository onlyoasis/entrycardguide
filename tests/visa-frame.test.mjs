import test from "node:test";
import assert from "node:assert/strict";
import { framePortrait } from "../assets/js/lib/visa-frame.ts";

const square = { ratio: 1, min: 50, max: 69 };
const portrait = { w: 900, h: 1200 };

test("uses the range midpoint and centres between the two marks", () => {
  const crop = framePortrait(portrait, { x: 400, y: 200 }, { x: 430, y: 557 }, square);
  assert.equal(crop.w, 600);
  assert.equal(crop.h, 600);
  assert.equal(crop.x + crop.w / 2, 415);
  assert.ok(crop.y > 0 && crop.y < 200);
  assert.equal(crop.headPercent, 59.5);
  assert.equal(crop.meetsRange, true);
});

test("uses the requested aspect and never certifies an unpublished range", () => {
  const crop = framePortrait(portrait, { x: 100, y: 10 }, { x: 90, y: 370 }, { ratio: 2 / 3 });
  assert.deepEqual(crop, { x: 0, y: 0, w: 400, h: 600, headPercent: 60, meetsRange: null });
});

test("a fractional crop at the exact requested percentage stays in range", () => {
  const crop = framePortrait(portrait, { x: 310, y: 100 }, { x: 310, y: 455 }, { ratio: 1, min: 60, max: 60 });
  assert.equal(crop.meetsRange, true);
  assert.equal(crop.headPercent, 60);
});

test("moves a crop inwards at the lower and right edges of a landscape image", () => {
  const crop = framePortrait({ w: 1200, h: 900 }, { x: 1150, y: 580 }, { x: 1200, y: 880 }, { ratio: 1 });
  assert.deepEqual(crop, { x: 700, y: 400, w: 500, h: 500, headPercent: 60, meetsRange: null });
});

test("reports actual head share when image width limits the crop", () => {
  const image = { w: 500, h: 1000 };
  const crown = { x: 250, y: 200 };
  const crop = framePortrait(image, crown, { x: 250, y: 600 }, square);
  assert.equal(crop.h, 500);
  assert.equal(crop.headPercent, 80);
  assert.equal(crop.meetsRange, false);
  assert.equal(framePortrait(image, crown, { x: 250, y: 545 }, square).meetsRange, true);
  assert.equal(framePortrait(image, crown, { x: 250, y: 545.1 }, square).meetsRange, false);
});

test("keeps both horizontal positions in view even if the head becomes too small", () => {
  const crop = framePortrait(portrait, { x: 50, y: 300 }, { x: 850, y: 500 }, square);
  assert.equal(crop.x, 50);
  assert.equal(crop.w, 800);
  assert.equal(crop.headPercent, 25);
  assert.equal(crop.meetsRange, false);
});

test("rejects impossible aspect, invalid dimensions, range or misplaced marks", () => {
  const crown = { x: 200, y: 100 };
  const chin = { x: 210, y: 500 };
  for (const opts of [{ ratio: 3 }, { ratio: 0 }, { ratio: NaN }, { ...square, max: 40 }, { ...square, max: Infinity }]) {
    assert.equal(framePortrait(portrait, crown, chin, opts), null);
  }
  assert.equal(framePortrait({ w: 0, h: 1000 }, crown, chin, square), null);
  assert.equal(framePortrait(portrait, chin, crown, square), null);
  assert.equal(framePortrait(portrait, chin, chin, square), null);
  assert.equal(framePortrait(portrait, { x: -1, y: 100 }, chin, square), null);
  assert.equal(framePortrait(portrait, crown, { x: 210, y: 1201 }, square), null);
  assert.equal(framePortrait(portrait, crown, { x: NaN, y: 500 }, square), null);
  assert.equal(framePortrait({ w: 1200, h: 500 }, crown, { x: 950, y: 400 }, square), null);
});
