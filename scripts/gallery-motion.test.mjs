import assert from 'node:assert/strict';
import test from 'node:test';
import { tileMotion, rulerIndex, tickScale, nextZoom } from '../app/gallery/gallery-motion.ts';

test('the dock has three rings and caps its outward push', () => {
  assert.equal(tileMotion(0, 0).scale, 1.65);
  assert.equal(tileMotion(1, 0).scale, 1.37);
  assert.equal(tileMotion(1, 1).scale, 1.37);
  assert.equal(tileMotion(2, 2).scale, 1.1);
  assert.equal(tileMotion(3, 0).opacity, .45);
  const { x, y } = tileMotion(1, -1);
  assert.ok(x > 0 && y < 0 && Math.hypot(x, y) <= 25);
});

test('the ruler reaches both endpoints and the wave falls off symmetrically', () => {
  assert.equal(rulerIndex(-.2, 7), 0);
  assert.equal(rulerIndex(.5, 7), 3);
  assert.equal(rulerIndex(1.2, 7), 6);
  assert.equal(tickScale(0), 40 / 12);
  assert.equal(tickScale(-4), tickScale(4));
  assert.equal(tickScale(10), 1);
});

test('magnification toggles between full-height and detail after entering', () => {
  assert.equal(nextZoom(0), 1);
  assert.equal(nextZoom(1), 2);
  assert.equal(nextZoom(2), 1);
});
