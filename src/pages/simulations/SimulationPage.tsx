import { useParams } from 'react-router';
import { NotFoundContent } from '@/pages/NotFoundPage';
import { GearSimulationPage } from './GearSimulationPage';
import { InclinedPlaneSimulationPage } from './InclinedPlaneSimulationPage';
import { ProjectileSimulationPage } from './ProjectileSimulationPage';
import { SpringSimulationPage } from './SpringSimulationPage';

const PAGES = {
  gears: GearSimulationPage,
  projectile: ProjectileSimulationPage,
  spring: SpringSimulationPage,
  'inclined-plane': InclinedPlaneSimulationPage,
} as const;

/** Resolves /simulations/:slug; unknown slugs render the 404 state. */
export function SimulationPage() {
  const { slug = '' } = useParams();
  const Page = PAGES[slug as keyof typeof PAGES];
  return Page ? <Page key={slug} /> : <NotFoundContent />;
}
