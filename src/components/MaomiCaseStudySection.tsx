import EditorialCaseStudySection from './EditorialCaseStudySection';
import { MAOMI_CASE_STUDY } from '../data/maomiCaseStudy';

interface MaomiCaseStudySectionProps {
  onRequestSimilar: () => void;
}

export default function MaomiCaseStudySection({
  onRequestSimilar,
}: MaomiCaseStudySectionProps) {
  return (
    <EditorialCaseStudySection
      study={MAOMI_CASE_STUDY}
      onRequestSimilar={onRequestSimilar}
    />
  );
}
