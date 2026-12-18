import { Bookmark, BookmarkCheck, ChevronRight, Info, LogIn, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { RelatedLinks } from '@/components/content/RelatedLinks';
import { PageTitle } from '@/components/layout/PageTitle';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { Reveal } from '@/components/ui/Reveal';
import { useToast } from '@/components/ui/toast-context';
import { useRepository } from '@/contexts/repository-context';
import { useSaveSimulation } from '@/hooks/useData';

interface SimulationShellProps {
  slug: string;
  title: string;
  summary: string;
  icon: LucideIcon;
  /** Live status shown on the stage (e.g. "Sliding"). */
  status?: ReactNode;
  stage: ReactNode;
  /** Live readouts under the stage (a <dl> grid). */
  readouts: ReactNode;
  controls: ReactNode;
  charts?: ReactNode;
  about: { title: string; body: ReactNode }[];
  assumptions: string[];
  related: { calculators?: string[]; articles?: string[] };
  /** Current setup to save (title and parameters). */
  snapshot: () => { title: string; params: Record<string, number | string> };
}

/** Shared layout for every simulation: stage, controls, live data, teaching content. */
export function SimulationShell({
  slug,
  title,
  summary,
  icon: Icon,
  status,
  stage,
  readouts,
  controls,
  charts,
  about,
  assumptions,
  related,
  snapshot,
}: SimulationShellProps) {
  const repo = useRepository();
  const save = useSaveSimulation();
  const { notify } = useToast();
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const onSave = () => {
    const { title: setupTitle, params } = snapshot();
    const key = JSON.stringify(params);
    save.mutate(
      { simulationSlug: slug, title: setupTitle, params },
      {
        onSuccess: () => {
          setSavedAt(key);
          notify({
            title: 'Setup saved',
            description:
              repo.mode === 'local'
                ? 'Stored in this browser only. Find it in Saved work.'
                : 'Find it in Saved work.',
            variant: 'success',
          });
        },
        onError: (e) =>
          notify({ title: 'Couldn’t save the setup', description: e.message, variant: 'error' }),
      },
    );
  };
  const currentKey = JSON.stringify(snapshot().params);

  return (
    <div className="container-app py-6 sm:py-8">
      <PageTitle title={`${title} simulation`} />
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1.5 text-sm text-fg-subtle">
          <li>
            <Link to="/simulations" className="rounded-sm transition-ui hover:text-fg">
              Simulations
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="text-fg-muted">
            {title}
          </li>
        </ol>
      </nav>

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent shadow-[0_8px_24px_-12px_rgb(34_211_238/0.6)]"
          >
            <Icon className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.015em] text-fg">{title}</h1>
            <p className="mt-0.5 text-sm text-fg-muted">{summary}</p>
          </div>
        </div>
        {repo.mode === 'guest' ? (
          <ButtonLink
            to="/login"
            variant="secondary"
            size="sm"
            leadingIcon={<LogIn aria-hidden="true" />}
          >
            Sign in to save
          </ButtonLink>
        ) : savedAt === currentKey ? (
          <Button
            variant="secondary"
            size="sm"
            disabled
            leadingIcon={<BookmarkCheck aria-hidden="true" />}
          >
            Setup saved
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={onSave}
            loading={save.isPending}
            leadingIcon={<Bookmark aria-hidden="true" />}
          >
            Save setup
          </Button>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section
          aria-label={`${title} stage`}
          className="relative min-w-0 overflow-hidden rounded-xl border border-line-strong surface-raised"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-blueprint opacity-60"
          />
          {status ? <div className="absolute top-3 left-3 z-10">{status}</div> : null}
          <div className="relative px-3 pt-12 pb-3 sm:px-5">{stage}</div>
          <dl className="relative grid grid-cols-2 gap-4 border-t border-line bg-panel/80 px-4 py-4 sm:grid-cols-3 sm:px-5 xl:grid-cols-4">
            {readouts}
          </dl>
        </section>

        <aside aria-label="Controls" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <Panel>
            <PanelHeader title="Controls" description="Changes apply instantly." />
            <PanelBody className="flex flex-col gap-5">{controls}</PanelBody>
          </Panel>
        </aside>
      </div>

      {charts ? (
        <Reveal className="mt-6">
          <Panel aria-labelledby="live-data-heading">
            <PanelHeader
              id="live-data-heading"
              title="Live data"
              description="Computed from the same model that drives the animation."
            />
            <PanelBody className="pt-4">{charts}</PanelBody>
          </Panel>
        </Reveal>
      ) : null}

      <section aria-labelledby="sim-about-heading" className="mt-10">
        <h2 id="sim-about-heading" className="mb-4 text-lg font-semibold text-fg">
          What you are seeing
        </h2>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {about.map((item, i) => (
            <Reveal key={item.title} delay={i * 60}>
              <Panel className="h-full">
                <PanelHeader title={item.title} titleAs="h3" />
                <PanelBody className="pt-2 text-sm leading-6 text-fg-muted [&_p+p]:mt-3">
                  {item.body}
                </PanelBody>
              </Panel>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel aria-labelledby="sim-assumptions-heading">
          <PanelHeader id="sim-assumptions-heading" title="Model and assumptions" icon={<Info />} />
          <PanelBody className="pt-3">
            <ul className="flex flex-col gap-2.5">
              {assumptions.map((a) => (
                <li key={a} className="flex gap-3 text-sm leading-6 text-fg-muted">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 size-1.5 shrink-0 rounded-[1px] bg-accent"
                  />
                  {a}
                </li>
              ))}
            </ul>
          </PanelBody>
        </Panel>
        <RelatedLinks
          calculators={related.calculators}
          articles={related.articles}
          title="Keep exploring"
        />
      </div>
    </div>
  );
}
