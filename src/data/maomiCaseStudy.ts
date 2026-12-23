import type { WalkthroughStep } from './wedrinkCaseStudy';

export interface EditorialCaseStudyData {
  id: string;
  sectionIndex: string;
  kicker: string;
  discipline: string;
  stackLabel: string;
  title: string;
  liveUrl: string;
  roleHeading: string;
  roleText: string;
  challengeHeading: string;
  challengeText: string;
  solutionHeading: string;
  solutionItems: readonly string[];
  architectureLabel: string;
  stack: readonly string[];
  primaryActionLabel: string;
  primaryActionMode: 'walkthrough' | 'detail-modal';
  liveActionLabel: string;
  similarActionLabel: string;
  walkthroughSteps: WalkthroughStep[];
}

export const MAOMI_WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 'ordering-flow',
    stepNumber: '01',
    tabLabel: '01 Gameplay Loop',
    shortTitle: '5-Step Practice Loop',
    screenUrlLabel: 'maomi-chinese.vercel.app/lesson/1',
    image: '/assets/aistudio/image_ddeba6d7.png',
    imageAlt:
      'Maomi Chinese lesson practice view showing five learning steps from Vocab Memorizer and Dialogues Reading to Match Word Game, Character Quiz, and Sentence Builder',
    headline: 'Five-Stage Interactive Vocabulary & Recall Loop',
    caption:
      'Learners cycle through Vocab Memorizer, Dialogues Reading, Match Word Game, Character Quiz, and Sentence Builder inside structured HSK lessons with adjustable playback pacing.',
    highlights: [
      {
        label: 'Match Word & Quiz Flow',
        detail: 'Pairs Hanzi characters with meanings and tests word-by-word recall directly after card review.',
      },
      {
        label: 'Multi-Speed Audio Pacing',
        detail: 'Includes 0.65x (Slow), 0.85x (Steady), and 1.0x (Normal) modes for clear tone listening.',
      },
      {
        label: 'Lesson-Scoped Word Bank',
        detail: 'Organizes 320 core HSK 1 terms cleanly across 15 progressive lessons without cluttered lists.',
      },
    ],
  },
  {
    id: 'catalog-pricing',
    stepNumber: '02',
    tabLabel: '02 HSK 1–4 Tiers',
    shortTitle: 'HSK Level Progression',
    screenUrlLabel: 'maomi-chinese.vercel.app/levels',
    image: '/assets/aistudio/image_af1e0fc0.png',
    imageAlt:
      'Maomi Chinese HSK pathway overview screen highlighting progression from HSK 1 to higher HSK tiers alongside Pinyin foundation navigation',
    headline: 'Structured HSK 1–4 Progression & Pinyin Foundation',
    caption:
      'Clear level architecture guiding early-stage learners from foundational Pinyin (L0) and HSK 1 into progressive character mastery tiers.',
    highlights: [
      {
        label: 'Pinyin & Tone Foundation',
        detail: 'Dedicated Pinyin (L0) entry anchors pronunciation and tone recognition before character drills.',
      },
      {
        label: 'Tiered Level Switcher',
        detail: 'Top-bar HSK Levels explorer and learner level indicator keep progression transparent.',
      },
      {
        label: 'Guided Course Entry',
        detail: 'Direct Start Course and All Levels actions let learners resume or browse tiers in one click.',
      },
    ],
  },
  {
    id: 'order-status',
    stepNumber: '03',
    tabLabel: '03 UI & Feedback',
    shortTitle: 'Calm Visual Identity',
    screenUrlLabel: 'maomi-chinese.vercel.app',
    image: '/assets/aistudio/image_7c5a7b93.png',
    imageAlt:
      'Maomi Chinese branded launch view with calico cat emblem, bilingual Hanzi and Pinyin wordmark, and quick skip control on a warm cream surface',
    headline: 'Distraction-Free Cream Interface & Instant Visual Feedback',
    caption:
      'A calm warm-paper aesthetic paired with clean visual cues, memorization progress pills, and zero visual noise so learners stay focused on character shape and tone recall.',
    highlights: [
      {
        label: 'Focused Reading Surface',
        detail: 'Soft warm-ivory canvas eliminates harsh screen glare during sustained character study.',
      },
      {
        label: 'Instant Progress Signals',
        detail: 'Clear memorized word counters and interactive feedback highlight recognition accuracy right away.',
      },
      {
        label: 'Fast Vercel Delivery',
        detail: 'Lightweight frontend bundle loads rapidly in any desktop or mobile browser with skip support.',
      },
    ],
  },
];

export const MAOMI_CASE_STUDY: EditorialCaseStudyData = {
  id: 'maomi-case-study',
  sectionIndex: '02',
  kicker: 'Case Study 02',
  discipline: 'EdTech & Gamified Learning',
  stackLabel: 'Vercel Web App',
  title: 'Maomi Chinese',
  liveUrl: 'https://maomi-chinese.vercel.app',
  roleHeading: 'Role & Scope',
  roleText:
    'Product Concept, Frontend Engineering & Deployment (Gamified HSK 1–4 Mandarin learning web app).',
  challengeHeading: 'The Challenge',
  challengeText:
    'Early-stage Mandarin learners often struggle with character recognition, Pinyin mapping, and four-tone recall when using static word lists or cluttered flashcards.',
  solutionHeading: 'The Solution & Architecture',
  solutionItems: [
    'Gamified character-matching gameplay structured around HSK 1–4 progression',
    'Immediate visual feedback for recognition speed and accuracy',
    'Lightweight web architecture deployed on Vercel for instant browser access',
  ],
  architectureLabel: 'Architecture & Delivery',
  stack: ['React', 'Frontend Gameplay State', 'HSK 1–4 Curriculum', 'Responsive UI', 'Vercel'],
  primaryActionLabel: 'Read Full Case Study',
  primaryActionMode: 'detail-modal',
  liveActionLabel: 'Visit Live App',
  similarActionLabel: 'Request Similar Product',
  walkthroughSteps: MAOMI_WALKTHROUGH_STEPS,
};
