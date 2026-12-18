import { PageTitle } from '@/components/layout/PageTitle';
import { Hero } from '@/components/landing/Hero';
import {
  CalculatorsSection,
  ChallengesSection,
  ClosingCta,
  LibrarySection,
  SimulationsSection,
  WorkflowsSection,
} from '@/components/landing/Sections';

/**
 * Public landing page. Pattern: Hero + Product Demo + Features + CTA
 * (design-system/mechlab/pages/landing.md).
 */
export function LandingPage() {
  return (
    <>
      <PageTitle />
      <Hero />
      <WorkflowsSection />
      <CalculatorsSection />
      <SimulationsSection />
      <LibrarySection />
      <ChallengesSection />
      <ClosingCta />
    </>
  );
}
