import assert from 'node:assert/strict';
import test from 'node:test';
import { clamp, smooth } from '../src/motion.js';

test('clamp bounds values to the requested interval', () => {
  assert.equal(clamp(-0.2), 0);
  assert.equal(clamp(0.4), 0.4);
  assert.equal(clamp(1.2), 1);
  assert.equal(clamp(5, 2, 4), 4);
});

test('smootherstep preserves endpoints and midpoint', () => {
  assert.equal(smooth(0), 0);
  assert.equal(smooth(0.5), 0.5);
  assert.equal(smooth(1), 1);
});

test('smootherstep clamps input and eases gently into both endpoints', () => {
  assert.equal(smooth(-1), 0);
  assert.equal(smooth(2), 1);
  assert.ok(smooth(0.01) < 0.00001);
  assert.ok(smooth(0.99) > 0.99999);
});

test('smootherstep is monotone over the full scroll range', () => {
  let previous = smooth(0);
  for (let step = 1; step <= 100; step += 1) {
    const current = smooth(step / 100);
    assert.ok(current >= previous);
    previous = current;
  }
});
