import { Activity, Bookmark, Calculator, ExternalLink, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { ButtonLink } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { PageHero } from '@/components/ui/PageHero';
import { Panel, PanelHeader } from '@/components/ui/Panel';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useToast } from '@/components/ui/toast-context';
import { CALCULATORS, SIMULATIONS } from '@/content/catalog';
import { useRepository } from '@/contexts/repository-context';
import {
  useDeleteSavedCalculation,
  useDeleteSavedSimulation,
  useSavedCalculations,
  useSavedSimulations,
} from '@/hooks/useData';
import { formatSig } from '@/lib/format';
import { relativeTime } from '@/lib/time';
import type { SavedCalculation, SavedSimulation } from '@/services/data/types';

/** Deep link that reopens a calculator with the saved inputs and runs it. */
function calculationLink(s: SavedCalculation): string {
  const p = new URLSearchParams({ mode: s.modeId, calc: '1' });
  for (const [field, input] of Object.entries(s.inputs)) {
    p.set(field, input.value);
    if (input.unit) p.set(`${field}.unit`, input.unit);
  }
  return `/calculators/${s.calculatorSlug}?${p.toString()}`;
}

const simulationLink = (s: SavedSimulation) =>
  `/simulations/${s.simulationSlug}?${new URLSearchParams(Object.entries(s.params).map(([k, v]) => [k, String(v)])).toString()}`;

export function SavedPage() {
  const repo = useRepository();
  const calcs = useSavedCalculations();
  const sims = useSavedSimulations();
  const delCalc = useDeleteSavedCalculation();
  const delSim = useDeleteSavedSimulation();
  const { notify } = useToast();
  const total = (calcs.data?.length ?? 0) + (sims.data?.length ?? 0);

  const remove = (kind: 'calc' | 'sim', id: string, title: string) => {
    const m = kind === 'calc' ? delCalc : delSim;
    m.mutate(id, {
      onSuccess: () => notify({ title: 'Deleted', description: title, variant: 'success' }),
      onError: (e) =>
        notify({ title: 'Couldn’t delete', description: (e as Error).message, variant: 'error' }),
    });
  };

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Saved work" />
      <PageHero
        eyebrow="You"
        icon={Bookmark}
        tone="pink"
        title="Saved work"
        description={
          repo.mode === 'account'
            ? 'Calculations and simulation setups saved to your account. Open one to pick up exactly where you left off.'
            : repo.mode === 'local'
              ? 'Calculations and simulation setups saved in this browser only.'
              : 'Sign in to save calculations and simulation setups to your account.'
        }
        facts={repo.mode === 'guest' ? undefined : [{ label: 'Saved items', value: total }]}
        actions={
          repo.mode === 'guest' ? <ButtonLink to="/login?next=/saved">Sign in</ButtonLink> : null
        }
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel aria-labelledby="saved-calcs">
          <PanelHeader
            id="saved-calcs"
            title="Calculations"
            icon={<Calculator />}
            description="Reopen with the same inputs and units."
          />
          <SavedList
            loading={calcs.isPending}
            empty={
              <EmptyState
                compact
                icon={<Calculator />}
                title="No saved calculations"
                description="Use “Save” on any calculator result."
                action={
                  <ButtonLink to="/calculators" variant="secondary" size="sm">
                    Browse calculators
                  </ButtonLink>
                }
              />
            }
            items={(calcs.data ?? []).map((s) => ({
              id: s.id,
              title: s.title,
              kind: CALCULATORS.find((c) => c.slug === s.calculatorSlug)?.name ?? s.calculatorSlug,
              detail: s.results
                .slice(0, 2)
                .map((r) => `${r.label} ${formatSig(r.value, 4)} ${r.unit}`)
                .join(' · '),
              when: s.createdAt,
              to: calculationLink(s),
              onDelete: () => remove('calc', s.id, s.title),
            }))}
          />
        </Panel>
        <Panel aria-labelledby="saved-sims">
          <PanelHeader
            id="saved-sims"
            title="Simulation setups"
            icon={<Activity />}
            description="Reopen with the same parameters."
          />
          <SavedList
            loading={sims.isPending}
            empty={
              <EmptyState
                compact
                icon={<Activity />}
                title="No saved simulations"
                description="Use “Save setup” in any simulation."
                action={
                  <ButtonLink to="/simulations" variant="secondary" size="sm">
                    Browse simulations
                  </ButtonLink>
                }
              />
            }
            items={(sims.data ?? []).map((s) => ({
              id: s.id,
              title: s.title,
              kind: SIMULATIONS.find((x) => x.slug === s.simulationSlug)?.name ?? s.simulationSlug,
              detail: Object.entries(s.params)
                .slice(0, 4)
                .map(([k, v]) => `${k} ${v}`)
                .join(' · '),
              when: s.createdAt,
              to: simulationLink(s),
              onDelete: () => remove('sim', s.id, s.title),
            }))}
          />
        </Panel>
      </div>
    </div>
  );
}

interface Item {
  id: string;
  title: string;
  kind: string;
  detail: string;
  when: string;
  to: string;
  onDelete: () => void;
}

function SavedList({
  items,
  loading,
  empty,
}: {
  items: Item[];
  loading: boolean;
  empty: ReactNode;
}) {
  if (loading)
    return (
      <div className="flex flex-col gap-2 p-5">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    );
  if (!items.length) return <>{empty}</>;
  return (
    <ul className="mt-3 border-t border-line">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 sm:px-5"
        >
          <Link to={item.to} className="group min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm font-medium text-fg group-hover:text-primary-fg">
              <span className="truncate">{item.title}</span>
              <ExternalLink
                aria-hidden="true"
                className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
              />
            </span>
            <span className="block truncate text-xs text-fg-muted">
              {item.kind} · {relativeTime(item.when)}
            </span>
            {item.detail ? (
              <span className="mt-0.5 block truncate font-mono text-xs text-fg-subtle">
                {item.detail}
              </span>
            ) : null}
          </Link>
          <IconButton
            label={`Delete “${item.title}”`}
            icon={<Trash2 />}
            size="sm"
            onClick={item.onDelete}
          />
        </li>
      ))}
    </ul>
  );
}
