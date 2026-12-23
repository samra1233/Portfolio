import test from 'node:test';
import assert from 'node:assert/strict';
import { MAOMI_CASE_STUDY, MAOMI_WALKTHROUGH_STEPS } from '../data/maomiCaseStudy';
import { getNextStepIndex } from '../data/wedrinkCaseStudy';

test('MAOMI_CASE_STUDY preserves grounded project narrative and live Vercel URL', () => {
  assert.equal(MAOMI_CASE_STUDY.kicker, 'Case Study 02');
  assert.equal(MAOMI_CASE_STUDY.title, 'Maomi Chinese');
  assert.equal(MAOMI_CASE_STUDY.liveUrl, 'https://maomi-chinese.vercel.app');
  assert.equal(MAOMI_CASE_STUDY.solutionItems.length, 3);
  assert.equal(MAOMI_CASE_STUDY.primaryActionMode, 'detail-modal');
});

test('MAOMI_WALKTHROUGH_STEPS includes required tabs and local screenshot paths', () => {
  assert.deepEqual(
    MAOMI_WALKTHROUGH_STEPS.map((s) => s.tabLabel),
    ['01 Gameplay Loop', '02 HSK 1–4 Tiers', '03 UI & Feedback'],
  );
  for (const step of MAOMI_WALKTHROUGH_STEPS) {
    assert.ok(step.image.startsWith('/assets/aistudio/'));
    assert.equal(step.highlights.length, 3);
  }
  assert.equal(getNextStepIndex(2, 'next', MAOMI_WALKTHROUGH_STEPS.length), 0);
});
