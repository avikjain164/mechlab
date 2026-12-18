import { Calculator, Download, Plus, Settings, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { PageTitle } from '@/components/layout/PageTitle';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from '@/components/ui/Dialog';
import { Field, Input } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { Kbd } from '@/components/ui/Kbd';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/Menu';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { Readout } from '@/components/ui/Readout';
import { Slider } from '@/components/ui/Slider';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/toast-context';
import { Tooltip } from '@/components/ui/Tooltip';

/**
 * Living style guide (development builds only; excluded from production routes).
 * Every component in every state, for visual QA at each breakpoint.
 */

const SWATCHES: { group: string; tokens: string[] }[] = [
  { group: 'Surfaces', tokens: ['canvas', 'surface', 'panel', 'raised', 'raised-hover', 'well'] },
  { group: 'Lines', tokens: ['line', 'line-strong', 'control', 'control-hover'] },
  { group: 'Ink', tokens: ['fg', 'fg-muted', 'fg-subtle', 'fg-disabled'] },
  {
    group: 'Brand',
    tokens: [
      'primary',
      'primary-fg',
      'primary-fill',
      'primary-fill-hover',
      'primary-fill-active',
      'accent',
      'focus',
    ],
  },
  { group: 'Status', tokens: ['success', 'warning', 'danger', 'danger-fill', 'info'] },
  {
    group: 'Data series (fixed order)',
    tokens: [
      'series-1',
      'series-2',
      'series-3',
      'series-4',
      'series-5',
      'series-6',
      'series-7',
      'series-8',
    ],
  },
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel>
      <PanelHeader title={title} />
      <PanelBody>{children}</PanelBody>
    </Panel>
  );
}

export function DesignSystemPage() {
  const { notify } = useToast();
  const [slider, setSlider] = useState(42);
  const [value, setValue] = useState('-3');
  const invalid = Number(value) < 0 ? 'Mass must be greater than 0 kg.' : null;

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Design system" />
      <PageHeader
        eyebrow={<Badge variant="warning">Development only</Badge>}
        title="Design system"
        description="Tokens and components from design-system/mechlab/MASTER.md, in every state."
      />

      <Block title="Color tokens">
        <div className="flex flex-col gap-5">
          {SWATCHES.map(({ group, tokens }) => (
            <div key={group}>
              <p className="mb-2 eyebrow">{group}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                {tokens.map((t) => (
                  <div key={t} className="overflow-hidden rounded-md border border-line">
                    <div className="h-10" style={{ background: `var(--color-${t})` }} />
                    <p className="truncate bg-well px-2 py-1 font-mono text-[11px] text-fg-muted">
                      {t}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Typography">
        <div className="flex flex-col gap-3">
          <p className="text-display">Display: Engineering starts here.</p>
          <p className="text-3xl font-semibold tracking-[-0.02em]">Section title (30)</p>
          <p className="text-2xl font-semibold tracking-[-0.015em]">Page title H1 (24)</p>
          <p className="text-[15px] font-semibold">Panel title (15)</p>
          <p className="text-lg text-fg-muted">
            Lead paragraph (18): MechLab is an interactive workspace.
          </p>
          <p className="text-base">
            Body (16): The restoring force of a linear spring is proportional to its displacement.
          </p>
          <p className="text-sm text-fg-muted">Small (14): Labels, nav, secondary text.</p>
          <p className="eyebrow">Overline (12)</p>
          <p className="font-mono text-lg">Mono readout: 40.77 m · 2.883 s · 1.000 × 10⁶ W</p>
        </div>
      </Block>

      <div className="grid gap-6 lg:grid-cols-2">
        <Block title="Buttons">
          <div className="flex flex-col gap-4">
            {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v) => (
              <div key={v} className="flex flex-wrap items-center gap-2">
                <Button variant={v} size="sm">
                  Small
                </Button>
                <Button variant={v}>Medium</Button>
                <Button variant={v} size="lg">
                  Large
                </Button>
                <Button variant={v} disabled>
                  Disabled
                </Button>
                <Button variant={v} loading>
                  Saving
                </Button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2">
              <Button leadingIcon={<Plus aria-hidden="true" />}>With icon</Button>
              <IconButton label="Settings" icon={<Settings />} />
              <IconButton label="Download" icon={<Download />} variant="secondary" />
              <IconButton label="Delete" icon={<Trash2 />} disabled />
            </div>
          </div>
        </Block>

        <Block title="Inputs">
          <div className="flex flex-col gap-4">
            <Field label="Launch speed (m/s)" hint="Between 0 and 300 m/s." required>
              {(control) => (
                <Input {...control} inputMode="decimal" defaultValue="18" suffix="m/s" />
              )}
            </Field>
            <Field label="Mass (kg)" error={invalid}>
              {(control) => (
                <Input
                  {...control}
                  inputMode="decimal"
                  value={value}
                  onChange={(e) => setValue(e.currentTarget.value)}
                  suffix="kg"
                />
              )}
            </Field>
            <Field label="Disabled">
              {(control) => <Input {...control} disabled defaultValue="9.81" suffix="m/s²" />}
            </Field>
            <Slider
              label="Launch angle θ"
              value={slider}
              min={0}
              max={90}
              step={1}
              unit="°"
              onChange={setSlider}
            />
          </div>
        </Block>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Block title="Badges, readouts, keys">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              {(['neutral', 'primary', 'success', 'warning', 'danger', 'accent'] as const).map(
                (v) => (
                  <Badge key={v} variant={v}>
                    {v}
                  </Badge>
                ),
              )}
            </div>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Readout label="Range" symbol="R" value={40.77472} unit="m" />
              <Readout label="Angle" value={63.2161} unit="°" sigFigs={3} />
              <Readout label="Power" value={2_500_000} unit="W" />
            </dl>
            <p className="flex items-center gap-2 text-sm text-fg-muted">
              Search <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </p>
          </div>
        </Block>

        <Block title="Overlays & feedback">
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">Open dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader
                  title="Delete saved calculation?"
                  description="This removes “Projectile, 18 m/s at 52°” from your saved work."
                />
                <div className="flex justify-end gap-2 p-5">
                  <DialogClose asChild>
                    <Button variant="ghost">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="danger">Delete</Button>
                  </DialogClose>
                </div>
              </DialogContent>
            </Dialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary">Open menu</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Calculation</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Calculator aria-hidden="true" /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download aria-hidden="true" /> Export CSV
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive>
                  <Trash2 aria-hidden="true" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Tooltip content="Tooltips appear on hover and keyboard focus">
              <Button variant="secondary">Tooltip</Button>
            </Tooltip>
            <Button
              variant="secondary"
              onClick={() => notify({ title: 'Calculation saved', variant: 'success' })}
            >
              Success toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                notify({
                  title: 'Could not save',
                  description: 'Check your connection and try again.',
                  variant: 'error',
                })
              }
            >
              Error toast
            </Button>
          </div>
          <div className="mt-5 flex flex-col gap-3">
            <Callout title="Assumptions">No air resistance; constant g = 9.81 m/s².</Callout>
            <Callout variant="warning" title="Check your input">
              An angle above 90° reverses the force direction.
            </Callout>
            <Callout variant="success" title="Saved">
              Your calculation was saved.
            </Callout>
            <Callout variant="danger" title="Couldn’t load">
              The server didn’t respond.
            </Callout>
          </div>
        </Block>
      </div>

      <Block title="Tabs">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Work</TabsTrigger>
            <TabsTrigger value="b">Kinetic energy</TabsTrigger>
            <TabsTrigger value="c">Potential energy</TabsTrigger>
          </TabsList>
          <TabsContent value="a" className="pt-4 text-sm text-fg-muted">
            W = F · d · cos θ
          </TabsContent>
          <TabsContent value="b" className="pt-4 text-sm text-fg-muted">
            KE = ½ m v²
          </TabsContent>
          <TabsContent value="c" className="pt-4 text-sm text-fg-muted">
            PE = m g h
          </TabsContent>
        </Tabs>
        <Tabs defaultValue="x" className="mt-5">
          <TabsList variant="segmented">
            <TabsTrigger variant="segmented" value="x">
              SI
            </TabsTrigger>
            <TabsTrigger variant="segmented" value="y">
              Imperial
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Block>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel>
          <PanelHeader title="Empty state" />
          <EmptyState
            compact
            icon={<Calculator />}
            title="No calculations yet"
            description="Calculators you use appear here."
            action={
              <Button size="sm" variant="secondary">
                Browse calculators
              </Button>
            }
          />
        </Panel>
        <Panel>
          <PanelHeader title="Error state" />
          <ErrorState
            description="Saved work couldn’t load."
            onRetry={() => undefined}
            detail="TypeError: Failed to fetch"
          />
        </Panel>
        <Panel>
          <PanelHeader title="Loading state" />
          <PanelBody className="flex flex-col gap-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-24 w-full" />
          </PanelBody>
        </Panel>
      </div>
    </div>
  );
}
