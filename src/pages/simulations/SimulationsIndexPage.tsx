import { Activity, ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import {
  GearSchematic,
  InclinedPlaneSchematic,
  ProjectileSchematic,
  SpringSchematic,
} from '@/components/landing/Schematics';
import { PageHero } from '@/components/ui/PageHero';
import { toneVar, type Tone } from '@/content/tones';
import { Reveal } from '@/components/ui/Reveal';
import { SIMULATIONS } from '@/content/catalog';

const TONES: Record<string, Tone> = {
  gears: 'amber',
  projectile: 'blue',
  spring: 'pink',
  'inclined-plane': 'teal',
};

const SCHEMATICS: Record<string, () => ReactNode> = {
  gears: GearSchematic,
  projectile: ProjectileSchematic,
  spring: SpringSchematic,
  'inclined-plane': InclinedPlaneSchematic,
};

export function SimulationsIndexPage() {
  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Simulations" />
      <PageHero
        eyebrow="Tools"
        icon={Activity}
        tone="violet"
        title="Simulations"
        description="Interactive models with live controls. Every frame is computed from the same physics as the calculators."
        facts={[
          { label: 'Simulations', value: SIMULATIONS.length },
          { label: 'Integrator', value: 'RK4' },
          { label: 'Frame rate', value: 'Display-synced' },
        ]}
      />
      <ul className="grid gap-5 md:grid-cols-2">
        {SIMULATIONS.map((sim, i) => {
          const Schematic = SCHEMATICS[sim.slug];
          return (
            <Reveal as="li" key={sim.slug} delay={(i % 2) * 70}>
              <Link
                to={`/simulations/${sim.slug}`}
                className="group card-tone flex h-full flex-col overflow-hidden rounded-xl border border-line surface-panel"
                style={{ '--tone': toneVar(TONES[sim.slug] ?? 'violet') } as CSSProperties}
              >
                <div className="relative border-b border-line bg-well/60 px-6 py-5">
                  <div aria-hidden="true" className="absolute inset-0 bg-blueprint opacity-70" />
                  <div className="relative mx-auto max-w-md">
                    {Schematic ? <Schematic /> : null}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="flex items-center justify-between gap-2 text-lg font-semibold text-fg">
                    {sim.name}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-fg-subtle transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary-fg"
                    />
                  </h2>
                  <p className="mt-1.5 flex-1 text-sm leading-6 text-fg-muted">{sim.summary}</p>
                  <p className="mt-4 text-xs text-fg-subtle">Controls: {sim.controls}</p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
}
