import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEDRINK_CASE_STUDY,
  WEDRINK_WALKTHROUGH_STEPS,
  getNextStepIndex,
} from '../data/wedrinkCaseStudy';

test('getNextStepIndex wraps cleanly in both directions', () => {
  assert.equal(getNextStepIndex(0, 'next', 3), 1);
  assert.equal(getNextStepIndex(2, 'next', 3), 0);
  assert.equal(getNextStepIndex(0, 'prev', 3), 2);
  assert.equal(getNextStepIndex(1, 'prev', 3), 0);
  assert.equal(getNextStepIndex(0, 'next', 0), 0);
});

test('WEDRINK_CASE_STUDY contains grounded facts and live Vercel URL', () => {
  assert.equal(WEDRINK_CASE_STUDY.liveUrl, 'https://wedrink.vercel.app/');
  assert.equal(WEDRINK_CASE_STUDY.title, 'WeDrink Franchise Ordering System');
  assert.equal(WEDRINK_CASE_STUDY.builtItems.length, 3);
  assert.ok(WEDRINK_CASE_STUDY.roleOrigin.includes('5 months'));
});

test('WEDRINK_WALKTHROUGH_STEPS defines the three required interactive screens with local assets', () => {
  assert.deepEqual(
    WEDRINK_WALKTHROUGH_STEPS.map((s) => s.tabLabel),
    ['01 Ordering Flow', '02 Catalog & Pricing', '03 Order Status'],
  );
  for (const step of WEDRINK_WALKTHROUGH_STEPS) {
    assert.ok(step.image.startsWith('/assets/aistudio/'));
    assert.equal(step.highlights.length, 3);
  }
});
