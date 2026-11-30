import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyCursorIntent,
  computeMagneticPull,
  computeParallaxOffset,
  computeScrollPercentage,
} from './cursorAndScroll';

test('classifyCursorIntent suppresses reticle over hero portrait stage and respects inspect/external/text targets', () => {
  assert.equal(
    classifyCursorIntent({ tagName: 'div', isHeroStage: true, isInteractive: true }),
    'hidden'
  );
  assert.equal(
    classifyCursorIntent({ tagName: 'button', isInspectSurface: true }),
    'inspect'
  );
  assert.equal(
    classifyCursorIntent({ tagName: 'a', isExternalLink: true }),
    'external'
  );
  assert.equal(
    classifyCursorIntent({ tagName: 'input' }),
    'text'
  );
  assert.equal(
    classifyCursorIntent({ tagName: 'button', role: 'tab' }),
    'pointer'
  );
  assert.equal(
    classifyCursorIntent({ tagName: 'h2' }),
    'heading'
  );
  assert.equal(
    classifyCursorIntent({ tagName: 'section' }),
    'default'
  );
});

test('computeMagneticPull smoothly bounds displacement within maxDisplacement', () => {
  assert.deepEqual(computeMagneticPull(0, 0, 50, 20, 7), { x: 0, y: 0 });
  assert.deepEqual(computeMagneticPull(50, -20, 50, 20, 7), { x: 7, y: -7 });
  assert.deepEqual(computeMagneticPull(200, -200, 50, 20, 7), { x: 7, y: -7 });
  assert.deepEqual(computeMagneticPull(25, 10, 50, 20, 6), { x: 3, y: 3 });
});

test('computeScrollPercentage clamps scroll depth cleanly between 0 and 100', () => {
  assert.equal(computeScrollPercentage(0, 3000, 900), 0);
  assert.equal(computeScrollPercentage(1050, 3000, 900), 50);
  assert.equal(computeScrollPercentage(2100, 3000, 900), 100);
  assert.equal(computeScrollPercentage(5000, 3000, 900), 100);
  assert.equal(computeScrollPercentage(100, 900, 900), 0);
});

test('computeParallaxOffset centers range smoothly around midpoint', () => {
  assert.equal(computeParallaxOffset(0, 40), 20);
  assert.equal(computeParallaxOffset(0.5, 40), 0);
  assert.equal(computeParallaxOffset(1, 40), -20);
});
