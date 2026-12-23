import EditorialCaseStudySection from './EditorialCaseStudySection';
import {
  WEDRINK_CASE_STUDY,
  WEDRINK_WALKTHROUGH_STEPS,
} from '../data/wedrinkCaseStudy';
import type { EditorialCaseStudyData } from '../data/maomiCaseStudy';

interface WeDrinkCaseStudySectionProps {
  onRequestSimilar: () => void;
}

const WEDRINK_EDITORIAL_DATA: EditorialCaseStudyData = {
  id: 'wedrink-case-study',
  sectionIndex: '01',
  kicker: WEDRINK_CASE_STUDY.kicker,
  discipline: WEDRINK_CASE_STUDY.discipline,
  stackLabel: WEDRINK_CASE_STUDY.stackLabel,
  title: WEDRINK_CASE_STUDY.title,
  liveUrl: WEDRINK_CASE_STUDY.liveUrl,
  roleHeading: 'Role & Origin',
  roleText: WEDRINK_CASE_STUDY.roleOrigin,
  challengeHeading: 'The Challenge',
  challengeText: WEDRINK_CASE_STUDY.challenge,
  solutionHeading: 'What Was Built',
  solutionItems: WEDRINK_CASE_STUDY.builtItems,
  architectureLabel: 'Architecture & Delivery',
  stack: WEDRINK_CASE_STUDY.stack,
  primaryActionLabel: 'Explore Walkthrough',
  primaryActionMode: 'walkthrough',
  liveActionLabel: 'Visit Live Platform',
  similarActionLabel: 'Request Similar System',
  walkthroughSteps: WEDRINK_WALKTHROUGH_STEPS,
};

export default function WeDrinkCaseStudySection({
  onRequestSimilar,
}: WeDrinkCaseStudySectionProps) {
  return (
    <EditorialCaseStudySection
      study={WEDRINK_EDITORIAL_DATA}
      onRequestSimilar={onRequestSimilar}
    />
  );
}
