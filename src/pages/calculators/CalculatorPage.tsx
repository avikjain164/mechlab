import { ChevronRight, Info } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { CalculatorWorkspace } from '@/components/calculators/CalculatorWorkspace';
import { getCalculatorSpec } from '@/components/calculators/definitions';
import { RelatedLinks } from '@/components/content/RelatedLinks';
import { PageTitle } from '@/components/layout/PageTitle';
import { Badge } from '@/components/ui/Badge';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { Reveal } from '@/components/ui/Reveal';
import { LIBRARY_SUBJECTS } from '@/content/catalog';
import { NotFoundContent } from '@/pages/NotFoundPage';

export function CalculatorPage() {
  const { slug = '' } = useParams();
  const spec = getCalculatorSpec(slug);
  if (!spec) return <NotFoundContent />;
  const subject = LIBRARY_SUBJECTS.find((s) => s.slug === spec.subject);
  const Icon = spec.icon;

  return (
    <div className="container-app py-6 sm:py-8">
      <PageTitle title={`${spec.name} calculator`} />
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1.5 text-sm text-fg-subtle">
          <li>
            <Link to="/calculators" className="rounded-sm transition-ui hover:text-fg">
              Calculators
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="text-fg-muted">
            {spec.name}
          </li>
        </ol>
      </nav>

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary-fg shadow-[0_8px_24px_-12px_rgb(37_99_235/0.8)]"
          >
            <Icon className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.015em] text-fg">{spec.name}</h1>
            <p className="mt-0.5 text-sm text-fg-muted">{spec.summary}</p>
          </div>
        </div>
        {subject ? <Badge variant="neutral">{subject.name}</Badge> : null}
      </header>

      <CalculatorWorkspace key={spec.slug} spec={spec} />

      <section aria-labelledby="about-heading" className="mt-10">
        <h2 id="about-heading" className="mb-4 text-lg font-semibold text-fg">
          Understanding the result
        </h2>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {spec.about.map((item, i) => (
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
        <Panel aria-labelledby="assumptions-heading">
          <PanelHeader
            id="assumptions-heading"
            title="Assumptions"
            icon={<Info />}
            description="The model behind these results."
          />
          <PanelBody className="pt-3">
            <ul className="flex flex-col gap-2.5">
              {spec.assumptions.map((a) => (
                <li key={a} className="flex gap-3 text-sm leading-6 text-fg-muted">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 size-1.5 shrink-0 rounded-[1px] bg-primary"
                  />
                  {a}
                </li>
              ))}
            </ul>
          </PanelBody>
        </Panel>
        <RelatedLinks
          articles={spec.related.articles}
          simulations={spec.related.simulations}
          title="Keep exploring"
        />
      </div>
    </div>
  );
}
