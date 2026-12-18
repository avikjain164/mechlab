import { Activity, BookOpen, Calculator, ChevronRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { CALCULATORS, SIMULATIONS } from '@/content/catalog';
import { findArticleMeta } from '@/content/library/registry';
import { getModule } from '@/content/modules';

interface RelatedLinksProps {
  calculators?: string[];
  simulations?: string[];
  articles?: string[];
  title?: string;
}

interface Item {
  kind: string;
  title: string;
  to: string;
  icon: LucideIcon;
}

/**
 * Cross-links between tools and articles. Only destinations that exist and are available are
 * shown, so a related link can never be dead (Master §15).
 */
export function RelatedLinks({
  calculators = [],
  simulations = [],
  articles = [],
  title = 'Related',
}: RelatedLinksProps) {
  const items: Item[] = [
    ...articles.flatMap((slug) => {
      const meta = findArticleMeta(slug);
      return meta
        ? [{ kind: 'Article', title: meta.title, to: `/learn/${slug}`, icon: BookOpen }]
        : [];
    }),
    ...(getModule('simulations').status === 'available'
      ? simulations.flatMap((slug) => {
          const sim = SIMULATIONS.find((s) => s.slug === slug);
          return sim
            ? [{ kind: 'Simulation', title: sim.name, to: `/simulations/${slug}`, icon: Activity }]
            : [];
        })
      : []),
    ...calculators.flatMap((slug) => {
      const calc = CALCULATORS.find((c) => c.slug === slug);
      return calc
        ? [{ kind: 'Calculator', title: calc.name, to: `/calculators/${slug}`, icon: Calculator }]
        : [];
    }),
  ];
  if (!items.length) return null;

  return (
    <Panel aria-labelledby="related-heading">
      <PanelHeader id="related-heading" title={title} />
      <PanelBody className="pt-3">
        <ul className="-mx-2 flex flex-col">
          {items.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="group flex items-center gap-3 rounded-md px-2 py-2 transition-ui hover:bg-raised"
              >
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-well text-fg-subtle group-hover:text-primary-fg"
                >
                  <item.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-fg">{item.title}</span>
                  <span className="block text-xs text-fg-subtle">{item.kind}</span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
                />
              </Link>
            </li>
          ))}
        </ul>
      </PanelBody>
    </Panel>
  );
}
