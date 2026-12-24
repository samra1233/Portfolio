import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_STACK_VIEWPORT_HEIGHT,
  computeDeckTargetScrollY,
  computeStickyTopOffset,
  shouldEnableStackedDeck,
} from './editorialDeck';

test('shouldEnableStackedDeck disables stacking on reduced motion or very short viewports', () => {
  assert.equal(
    shouldEnableStackedDeck({ viewportHeight: 900, prefersReducedMotion: false }),
    true,
  );
  assert.equal(
    shouldEnableStackedDeck({ viewportHeight: MIN_STACK_VIEWPORT_HEIGHT, prefersReducedMotion: false }),
    true,
  );
  assert.equal(
    shouldEnableStackedDeck({ viewportHeight: MIN_STACK_VIEWPORT_HEIGHT - 1, prefersReducedMotion: false }),
    false,
  );
  assert.equal(
    shouldEnableStackedDeck({ viewportHeight: 900, prefersReducedMotion: true }),
    false,
  );
});

test('computeStickyTopOffset keeps tall sheets scrollable before pinning at bottom edge', () => {
  // Exact 100svh sheet pins at top 0
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 900, elementHeight: 900, headerOffset: 0, enabled: true }),
    0,
  );

  // Fullscreen showcase below 64px navbar pins cleanly at 64
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 900, elementHeight: 836, headerOffset: 64, enabled: true }),
    64,
  );

  // Tall multi-card sheet (1450px) stays scrollable until bottom aligns with 900px viewport -> -550px
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 900, elementHeight: 1450, headerOffset: 64, enabled: true }),
    -550,
  );

  // Disabled stack returns 0
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 500, elementHeight: 1450, headerOffset: 64, enabled: false }),
    0,
  );
});

test('computeDeckTargetScrollY resolves un-stuck layout positions across chained sheets', () => {
  const sheets = [
    { id: 'top', height: 900, headerOffset: 0 },
    { id: 'about', height: 900, headerOffset: 0 },
    { id: 'sample-projects', height: 836, headerOffset: 64 },
    { id: 'wedrink-case-study', height: 836, headerOffset: 64 },
    { id: 'contact', height: 980, headerOffset: 0 },
  ];

  assert.equal(computeDeckTargetScrollY(sheets, 'top'), 0);
  assert.equal(computeDeckTargetScrollY(sheets, 'about'), 900);
  // 900 + 900 - 64 = 1736 so Sample Projects aligns neatly below 64px navbar
  assert.equal(computeDeckTargetScrollY(sheets, 'sample-projects'), 1736);
  // 900 + 900 + 836 - 64 = 2572
  assert.equal(computeDeckTargetScrollY(sheets, 'wedrink-case-study'), 2572);
  // 900 + 900 + 836 + 836 = 3472
  assert.equal(computeDeckTargetScrollY(sheets, 'contact'), 3472);
  assert.equal(computeDeckTargetScrollY(sheets, 'missing'), null);
});
