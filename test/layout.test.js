const test = require("node:test");
const assert = require("node:assert/strict");
const { zoomSize, buildFilter, boxFor, panOffset } = require("../layout");

test("zoom 1 fills the box, zoom 0 fits the whole video (16:9 into 9:16)", () => {
  assert.deepEqual(zoomSize(1920, 1080, 1080, 1920, 1), { w: 3414, h: 1920 });
  assert.deepEqual(zoomSize(1920, 1080, 1080, 1920, 0), { w: 1080, h: 608 });
});

test("zoom 0.5 is halfway between fit and fill", () => {
  const { w } = zoomSize(1920, 1080, 1080, 1920, 0.5);
  assert.ok(Math.abs(w - (1080 + 3414) / 2) <= 2);
});

test("split top box 1080x960", () => {
  assert.deepEqual(boxFor(true), { w: 1080, h: 960 });
  assert.deepEqual(boxFor(false), { w: 1080, h: 1920 });
  assert.deepEqual(zoomSize(1920, 1080, 1080, 960, 1), { w: 1706, h: 960 });
});

test("vertical source: fit == fill, no crash", () => {
  assert.deepEqual(zoomSize(1080, 1920, 1080, 1920, 0), { w: 1080, h: 1920 });
  assert.deepEqual(zoomSize(1080, 1920, 1080, 1920, 1), { w: 1080, h: 1920 });
});

test("odd source sizes give even output sizes", () => {
  for (const z of [0, 0.33, 0.5, 1]) {
    const { w, h } = zoomSize(1279, 719, 1080, 1920, z);
    assert.equal(w % 2, 0);
    assert.equal(h % 2, 0);
  }
});

test("filter without split: blurred bg, centred fg, subtitles, output [v]", () => {
  const f = buildFilter({ srcW: 1920, srcH: 1080, zoom: 0, split: false, subtitles: "captions-1.ass" });
  assert.match(f, /boxblur/);
  assert.match(f, /scale=1080:608/);
  assert.match(f, /overlay=\(W-w\)\/2:\(H-h\)\/2/);
  assert.match(f, /subtitles=captions-1\.ass\[v\]$/);
  assert.doesNotMatch(f, /\[1:v\]/);
});

test("filter with split: gameplay input stacked below the 1080x960 top", () => {
  const f = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, split: true, subtitles: "captions-2.ass" });
  assert.match(f, /\[1:v\]scale=1080:960:force_original_aspect_ratio=increase,crop=1080:960/);
  assert.match(f, /vstack/);
  assert.match(f, /subtitles=captions-2\.ass\[v\]$/);
});

test("filter with segments trims, concats and feeds the layout", () => {
  const segments = [{ start: 0.9, end: 2.1 }, { start: 2.9, end: 3.5 }];
  const f = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, split: false, subtitles: "c.ass", segments });
  assert.match(f, /trim=start=0\.9:end=2\.1/);
  assert.match(f, /atrim=start=2\.9:end=3\.5/);
  assert.match(f, /concat=n=2:v=1:a=1\[cv\]\[ca\]/);
  assert.match(f, /\[cv\]split\[a\]\[b\]/);
  assert.doesNotMatch(f, /\[0:v\]split/);
});

// --- #16: horizontal pan (-1 = left edge, 0 = centre, 1 = right edge) ---------------------

test("panOffset: left, centre and right edge of a 16:9 video filling the 9:16 box", () => {
  // zoom 1: 3414 px wide in a 1080 px box → 2334 px can move.
  assert.equal(panOffset(3414, 1080, -1), 0);
  assert.equal(panOffset(3414, 1080, 0), 1168);
  assert.equal(panOffset(3414, 1080, 1), 2334);
  assert.equal(panOffset(3414, 1080, 0.5), 1750);
});

test("panOffset: no effect when the scaled video isn't wider than the box (zoom 0)", () => {
  for (const pan of [-1, 0, 1]) assert.equal(panOffset(1080, 1080, pan), 0);
  for (const pan of [-1, 0, 1]) assert.equal(panOffset(900, 1080, pan), 0);
});

test("panOffset: missing or invalid pan = centre, out-of-range pan clamped, always even", () => {
  assert.equal(panOffset(3414, 1080, undefined), 1168);
  assert.equal(panOffset(3414, 1080, "x"), 1168);
  assert.equal(panOffset(3414, 1080, 5), 2334);
  assert.equal(panOffset(3414, 1080, -5), 0);
  for (const pan of [-0.77, -0.3, 0.13, 0.61]) assert.equal(panOffset(3414, 1080, pan) % 2, 0, String(pan));
});

test("filter with pan: the crop starts at the pan offset, centred vertically", () => {
  const left = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, pan: -1, split: false, subtitles: "c.ass" });
  assert.match(left, /scale=3414:1920,crop=1080:1920:0:0\[fg\]/);
  const right = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, pan: 1, split: false, subtitles: "c.ass" });
  assert.match(right, /crop=1080:1920:2334:0\[fg\]/);
  const split = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, pan: 1, split: true, subtitles: "c.ass" });
  assert.match(split, /scale=1706:960,crop=1080:960:626:0\[fg\]/, "split box 1080x960");
});

test("filter without pan is the centred crop (old projects)", () => {
  const f = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, split: false, subtitles: "c.ass" });
  assert.match(f, /crop=1080:1920:1168:0\[fg\]/);
  const fit = buildFilter({ srcW: 1920, srcH: 1080, zoom: 0, pan: 1, split: false, subtitles: "c.ass" });
  assert.match(fit, /scale=1080:608,crop=1080:608:0:0\[fg\]/, "zoom 0: nothing to pan");
});

test("single segment still uses concat n=1", () => {
  const f = buildFilter({ srcW: 1920, srcH: 1080, zoom: 1, split: true, subtitles: "c.ass", segments: [{ start: 1, end: 5 }] });
  assert.match(f, /concat=n=1:v=1:a=1\[cv\]\[ca\]/);
  assert.match(f, /vstack/);
});
