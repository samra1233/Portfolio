import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_STACK_VIEWPORT_HEIGHT,
  computeBackdropCrimsonAmount,
  computeDeckTargetScrollY,
  computeSheetFadeOpacity,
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
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 900, elementHeight: 900, headerOffset: 0, enabled: true }),
    0,
  );
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 900, elementHeight: 836, headerOffset: 64, enabled: true }),
    64,
  );
  assert.equal(
    computeStickyTopOffset({ viewportHeight: 900, elementHeight: 1450, headerOffset: 64, enabled: true }),
    -550,
  );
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
  assert.equal(computeDeckTargetScrollY(sheets, 'sample-projects'), 1736);
  assert.equal(computeDeckTargetScrollY(sheets, 'wedrink-case-study'), 2572);
  assert.equal(computeDeckTargetScrollY(sheets, 'contact'), 3472);
  assert.equal(computeDeckTargetScrollY(sheets, 'missing'), null);
});

test('computeBackdropCrimsonAmount smoothly interpolates crimson and cream boundaries', () => {
  const sheets = [
    { theme: 'crimson' as const, offsetTop: 0 },
    { theme: 'cream' as const, offsetTop: 900 },
    { theme: 'crimson' as const, offsetTop: 2700 },
  ];

  assert.equal(computeBackdropCrimsonAmount(0, 900, sheets), 1);
  assert.equal(computeBackdropCrimsonAmount(450, 900, sheets), 0.5);
  assert.equal(computeBackdropCrimsonAmount(900, 900, sheets), 0);
  assert.equal(computeBackdropCrimsonAmount(2250, 900, sheets), 0.5);
  assert.equal(computeBackdropCrimsonAmount(2700, 900, sheets), 1);
});

test('computeSheetFadeOpacity matches exact enter/exit scroll dissolve curves', () => {
  const vh = 1000;
  // Middle sheet [1000, 2000]: before entering viewport -> opacity 0
  assert.equal(
    computeSheetFadeOpacity({
      scrollY: 0,
      viewportHeight: vh,
      sheetTop: 1000,
      sheetHeight: 1000,
      applyEnter: true,
      applyExit: true,
    }),
    0,
  );

  // Fully in view when sheetTop aligns cleanly at scrollY = 1000 -> opacity 1
  assert.equal(
    computeSheetFadeOpacity({
      scrollY: 1000,
      viewportHeight: vh,
      sheetTop: 1000,
      sheetHeight: 1000,
      applyEnter: true,
      applyExit: true,
    }),
    1,
  );

  // First sheet (applyEnter = false) starts at full opacity 1
  assert.equal(
    computeSheetFadeOpacity({
      scrollY: 0,
      viewportHeight: vh,
      sheetTop: 0,
      sheetHeight: 1000,
      applyEnter: false,
      applyExit: true,
    }),
    1,
  );

  // Exited above viewport -> opacity 0
  assert.equal(
    computeSheetFadeOpacity({
      scrollY: 2000,
      viewportHeight: vh,
      sheetTop: 1000,
      sheetHeight: 1000,
      applyEnter: true,
      applyExit: true,
    }),
    0,
  );
});

