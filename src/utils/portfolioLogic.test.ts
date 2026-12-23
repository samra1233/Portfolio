import test from 'node:test';
import assert from 'node:assert/strict';
import { CASE_STUDIES, CONTACT_INFO, SERVICE_OPTIONS, BUDGET_OPTIONS } from '../data/portfolioData';
import {
  filterCaseStudies,
  validateInquiryForm,
  buildInquiryMailto,
  buildInquiryWhatsAppUrl,
  buildConsultationMessage,
  getUpcomingConsultationDays,
  computeScrollPose,
  type InquiryFormValues,
} from './portfolioLogic';

test('filterCaseStudies returns all six studies when category is all', () => {
  const result = filterCaseStudies(CASE_STUDIES, 'all');
  assert.equal(result.length, 6);
});

test('filterCaseStudies filters accurately by category', () => {
  const ecommerce = filterCaseStudies(CASE_STUDIES, 'ecommerce');
  assert.deepEqual(
    ecommerce.map((c) => c.id),
    ['rutba', 'bananawear'],
  );

  const fullstack = filterCaseStudies(CASE_STUDIES, 'fullstack');
  assert.deepEqual(
    fullstack.map((c) => c.id),
    ['wedrink', 'pakway'],
  );

  const salesDesktop = filterCaseStudies(CASE_STUDIES, 'sales-desktop');
  assert.deepEqual(
    salesDesktop.map((c) => c.id),
    ['muhasba', 'musico'],
  );
});

test('validateInquiryForm flags missing and invalid fields', () => {
  const empty: InquiryFormValues = {
    name: '',
    email: 'invalid-email',
    company: 'A',
    service: 'App Development',
    budget: BUDGET_OPTIONS[2],
    goal: 'Too short',
  };

  const result = validateInquiryForm(empty);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.company);
  assert.ok(result.errors.goal);
});

test('validateInquiryForm passes for complete valid B2B inquiry', () => {
  const valid: InquiryFormValues = {
    name: 'Ayesha Malik',
    email: 'ayesha@northstarretail.com',
    company: 'Northstar Retail',
    service: 'Software Development',
    budget: BUDGET_OPTIONS[3],
    goal: 'Build custom Windows inventory and distributor pricing software for our regional branches.',
  };

  const result = validateInquiryForm(valid);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('buildInquiryMailto and buildInquiryWhatsAppUrl encode recipient and message cleanly', () => {
  const valid: InquiryFormValues = {
    name: 'Tariq Hassan',
    email: 'tariq@acme.co',
    company: 'Acme Group',
    service: 'B2B Sales & Operations',
    budget: BUDGET_OPTIONS[5],
    goal: 'Set up outbound pipeline operations and target tracking across 4 sales reps.',
  };

  const mailto = buildInquiryMailto(valid);
  assert.ok(mailto.startsWith('mailto:bussinessworkpk@gmail.com?subject='));
  assert.ok(mailto.includes(encodeURIComponent('Acme Group')));
  assert.ok(mailto.includes(encodeURIComponent('B2B Sales & Operations')));

  const waUrl = buildInquiryWhatsAppUrl(valid);
  assert.ok(waUrl.startsWith('https://wa.me/923066003307?text='));
  assert.ok(waUrl.includes(encodeURIComponent('Acme Group')));
});

test('getUpcomingConsultationDays skips Sundays and returns requested count', () => {
  // Start on Saturday 2026-12-26 -> next day Sunday Dec 27 must be skipped
  const days = getUpcomingConsultationDays(4, new Date(2026, 11, 26));
  assert.equal(days.length, 4);
  assert.equal(days[0].iso, '2026-12-28');
  const msg = buildConsultationMessage({
    dateIso: days[0].iso,
    dateLabel: days[0].fullLabel,
    timeSlot: '3:00 PM',
    service: 'App Development',
    name: 'Zainab',
    company: 'Peak Commerce',
  });
  assert.ok(msg.includes('3:00 PM PKT'));
  assert.ok(msg.includes('App Development'));
});

test('portfolio metadata includes verified social links, email, WhatsApp, app/software services, and structured price tiers', () => {
  assert.equal(CONTACT_INFO.email, 'bussinessworkpk@gmail.com');
  assert.equal(CONTACT_INFO.whatsappNumber, '923066003307');
  assert.equal(CONTACT_INFO.githubUrl, 'https://github.com/samra1233');
  assert.equal(CONTACT_INFO.linkedinUrl, 'https://www.linkedin.com/in/samra-razzaq-226623312');
  assert.ok(SERVICE_OPTIONS.includes('App Development'));
  assert.ok(SERVICE_OPTIONS.includes('Software Development'));
  assert.equal(SERVICE_OPTIONS.length, 6);
  assert.ok(BUDGET_OPTIONS.length >= 5);
});

test('computeScrollPose clamps out-of-range inputs and scales down for mobile', () => {
  const under = computeScrollPose(-5, false);
  const start = computeScrollPose(0, false);
  assert.deepEqual(under, start);

  const over = computeScrollPose(99, false);
  const end = computeScrollPose(1, false);
  assert.deepEqual(over, end);

  const desktopMid = computeScrollPose(0.48, false);
  const mobileMid = computeScrollPose(0.48, true);
  assert.ok(desktopMid.explode > 0.9);
  assert.ok(mobileMid.scale < desktopMid.scale);
  assert.ok(Math.abs(mobileMid.posX) < Math.abs(desktopMid.posX));
});
