import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFluidState,
  stepFluidPhysics,
  buildFluidBlobPath,
  buildFluidCompositePath,
  maskStudioBackground,
  computeAdaptiveSpotRadius,
} from './fluidReveal';

test('stepFluidPhysics moves position toward target and expands radius cleanly', () => {
  let state = createFluidState(100, 100, 0);
  for (let i = 0; i < 20; i++) {
    state = stepFluidPhysics(state, { x: 400, y: 260, radius: 180 }, 0.016);
  }
  assert.ok(state.x > 350 && state.x <= 400.5);
  assert.ok(state.y > 220 && state.y <= 260.5);
  assert.ok(state.radius > 140);
  assert.equal(state.trail.length, 3);
});

test('buildFluidBlobPath outputs closed SVG cubic Bezier loop when radius > 0', () => {
  const path = buildFluidBlobPath(320, 240, 140, 280, -90, 1.2, 14, false);
  assert.ok(path.startsWith('M '));
  assert.ok(path.includes(' C '));
  assert.ok(path.endsWith('Z'));
  assert.equal(buildFluidBlobPath(320, 240, 0), '');
});

test('buildFluidBlobPath uses clean circular arc in reducedMotion mode', () => {
  const path = buildFluidBlobPath(200, 150, 100, 500, 0, 2.0, 14, true);
  assert.ok(path.includes(' A 100.00 100.00 '));
  assert.equal(path.includes(' C '), false);
});

test('buildFluidCompositePath emits trailing satellite drops during fast sweeps', () => {
  let state = createFluidState(100, 200, 160);
  for (let i = 0; i < 6; i++) {
    state = stepFluidPhysics(state, { x: 100 + (i + 1) * 90, y: 200, radius: 160 }, 0.016);
  }
  const composite = buildFluidCompositePath(state, false);
  const subPathCount = (composite.match(/M /g) || []).length;
  assert.ok(subPathCount >= 2, `Expected trailing drop subpath, got ${subPathCount}`);
});

test('maskStudioBackground removes border-connected light backdrop while preserving interior highlights', () => {
  // 5x5 grayscale RGBA grid: outer ring is #dadada (218), interior 3x3 has a dark ring (50) around a bright center highlight (215)
  const w = 5;
  const h = 5;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const isInteriorHighlight = x === 2 && y === 2;
      const val = isBorder ? 218 : isInteriorHighlight ? 215 : 50;
      rgba[idx] = val;
      rgba[idx + 1] = val;
      rgba[idx + 2] = val;
      rgba[idx + 3] = 255;
    }
  }

  maskStudioBackground(rgba, w, h, 196, 24);
  // Top-left border pixel must become transparent
  assert.equal(rgba[3], 0);
  // Interior bright center pixel (2,2) surrounded by dark border must stay 100% opaque
  assert.equal(rgba[(2 * w + 2) * 4 + 3], 255);
});

test('computeAdaptiveSpotRadius keeps black spot small in empty space and expands smoothly via proximity', () => {
  const emptySpace = computeAdaptiveSpotRadius({
    overPortrait: false,
    overContent: false,
    isPressed: false,
    isCompact: false,
  });
  const halfApproach = computeAdaptiveSpotRadius({
    overPortrait: false,
    overContent: false,
    contentProximity: 0.5,
    isPressed: false,
    isCompact: false,
  });
  const overCopy = computeAdaptiveSpotRadius({
    overPortrait: false,
    overContent: true,
    isPressed: false,
    isCompact: false,
  });
  const overPortrait = computeAdaptiveSpotRadius({
    overPortrait: true,
    overContent: false,
    isPressed: false,
    isCompact: false,
  });
  assert.ok(emptySpace <= 45);
  assert.ok(halfApproach > emptySpace && halfApproach < overCopy);
  assert.ok(overCopy > emptySpace * 2);
  assert.ok(overPortrait >= overCopy);
});

test('stepFluidPhysics shrinks and expands radius without overshoot', () => {
  let state = createFluidState(200, 200, 42);
  let maxRadius = 42;
  for (let i = 0; i < 45; i++) {
    state = stepFluidPhysics(state, { x: 200, y: 200, radius: 176 }, 0.016);
    if (state.radius > maxRadius) maxRadius = state.radius;
  }
  assert.ok(maxRadius <= 178, `Expected smooth non-overshooting expand, max was ${maxRadius}`);
  assert.ok(Math.abs(state.radius - 176) < 6);
});
