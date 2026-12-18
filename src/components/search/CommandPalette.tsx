import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  CornerDownLeft,
  FileQuestion,
  FileText,
  Search,
  Target,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { MODULES } from '@/content/modules';
import {
  buildSearchIndex,
  searchContent,
  SEARCH_TYPE_LABELS,
  SEARCH_TYPE_ORDER,
  type SearchEntry,
  type SearchEntryType,
} from '@/content/search';
import { Dialog, DialogContent } from '@/components/ui/Dialog';
import { IconButton } from '@/components/ui/IconButton';
import { Kbd } from '@/components/ui/Kbd';
import { cn } from '@/lib/cn';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Global search (Master §11 Search). Opened with ⌘K / Ctrl+K, "/" or the top-bar trigger. */
export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideClose
        aria-describedby={undefined}
        className="top-[10dvh] max-h-[80dvh] translate-y-0 overflow-hidden"
      >
        <DialogPrimitive.Title className="sr-only">Search MechLab</DialogPrimitive.Title>
        {/* Content unmounts on close, so query state resets every time the palette opens. */}
        <PaletteBody onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

const SUGGESTED_IDS = [
  'page:calculators',
  'page:simulations',
  'page:library',
  'page:challenges',
  'calculator:projectile-motion',
  'calculator:gear-ratio',
  'simulation:inclined-plane',
  'article:newtons-laws-of-motion',
];
const QUERY_IDEAS = ['torque', 'friction', 'buoyancy', 'entropy'];
const PALETTE_LIMIT = 15;

/** Static content, so the index is built once per session. */
const SEARCH_INDEX = buildSearchIndex();
const SUGGESTED = SUGGESTED_IDS.map((id) => SEARCH_INDEX.find((e) => e.id === id)).filter(
  (e): e is SearchEntry => Boolean(e),
);

interface IndexedGroup {
  label: string;
  entries: { entry: SearchEntry; index: number }[];
}

const TYPE_ICONS: Record<Exclude<SearchEntryType, 'page'>, LucideIcon> = {
  calculator: Calculator,
  simulation: Activity,
  article: FileText,
  challenge: Target,
  subject: BookOpen,
};

function iconFor(entry: SearchEntry): LucideIcon {
  if (entry.type !== 'page') return TYPE_ICONS[entry.type];
  return MODULES.find((m) => `page:${m.id}` === entry.id)?.icon ?? FileQuestion;
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();
  const optionId = (i: number) => `${listId}-option-${i}`;

  const trimmed = query.trim();
  // Group for display, then number options in display order (the flat index drives keyboard focus).
  const { groups, flat } = useMemo(() => {
    const results = trimmed ? searchContent(trimmed, SEARCH_INDEX, { limit: PALETTE_LIMIT }) : [];
    const raw: { label: string; entries: SearchEntry[] }[] = trimmed
      ? SEARCH_TYPE_ORDER.map((type) => ({
          label: SEARCH_TYPE_LABELS[type],
          entries: results.filter((e) => e.type === type),
        })).filter((g) => g.entries.length > 0)
      : [{ label: 'Suggested', entries: SUGGESTED }];
    let next = 0;
    const indexed: IndexedGroup[] = raw.map((g) => ({
      label: g.label,
      entries: g.entries.map((entry) => ({ entry, index: next++ })),
    }));
    return { groups: indexed, flat: indexed.flatMap((g) => g.entries.map((e) => e.entry)) };
  }, [trimmed]);
  const activeIndex = Math.min(active, Math.max(flat.length - 1, 0));

  useEffect(() => {
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
    // optionId is derived from a stable useId value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    onClose();
    navigate(entry.path);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(flat.length ? (activeIndex + 1) % flat.length : 0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(flat.length ? (activeIndex - 1 + flat.length) % flat.length : 0);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(flat[activeIndex]);
    }
  };

  return (
    <div className="flex max-h-[80dvh] flex-col">
      <div className="flex items-center gap-2 border-b border-line py-2 pr-2 pl-4">
        <Search aria-hidden="true" className="size-4 shrink-0 text-fg-subtle" />
        {/* Radix moves focus to this input (first focusable) when the dialog opens. */}
        <input
          type="search"
          role="combobox"
          aria-label="Search MechLab"
          aria-expanded={flat.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={flat.length ? optionId(activeIndex) : undefined}
          placeholder="Search calculators, simulations, topics…"
          value={query}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-10 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-fg-subtle sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
        <IconButton label="Close search" icon={<X />} size="sm" tooltip={false} onClick={onClose} />
      </div>

      <p className="sr-only" aria-live="polite">
        {trimmed ? `${flat.length} result${flat.length === 1 ? '' : 's'}` : ''}
      </p>

      {flat.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-fg">No matches for “{trimmed}”</p>
          <p className="mt-1 text-sm text-fg-muted">
            Search covers calculators, simulations, articles, library subjects and pages. Try one of
            these:
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {QUERY_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setQuery(idea)}
                className="touch-target h-8 rounded-md border border-line-strong bg-raised px-3 text-sm text-fg-muted transition-ui hover:border-control hover:text-fg"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ul
          id={listId}
          role="listbox"
          aria-label="Search results"
          className="flex-1 overflow-y-auto p-2"
        >
          {groups.map((group) => (
            <li key={group.label} role="presentation">
              <p id={`${listId}-${group.label}`} className="px-3 pt-2 pb-1.5 eyebrow">
                {group.label}
              </p>
              <ul role="group" aria-labelledby={`${listId}-${group.label}`}>
                {group.entries.map(({ entry, index: i }) => {
                  const Icon = iconFor(entry);
                  const selected = i === activeIndex;
                  return (
                    // Keyboard interaction is owned by the combobox input via aria-activedescendant
                    // (WAI-ARIA APG combobox pattern); options only need pointer handlers.
                    // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events
                    <li
                      key={entry.id}
                      id={optionId(i)}
                      role="option"
                      aria-selected={selected}
                      onMouseMove={() => (selected ? undefined : setActive(i))}
                      onClick={() => go(entry)}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2',
                        selected && 'bg-raised-hover shadow-[inset_2px_0_0_var(--color-primary)]',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-well text-fg-subtle"
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-fg">
                          {entry.title}
                        </span>
                        <span className="block truncate text-[13px] text-fg-muted">
                          {entry.description}
                        </span>
                      </span>
                      {selected ? (
                        <CornerDownLeft
                          aria-hidden="true"
                          className="size-4 shrink-0 text-fg-subtle"
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {trimmed && flat.length > 0 ? (
        <div className="border-t border-line p-2">
          <Link
            to={`/search?q=${encodeURIComponent(trimmed)}`}
            onClick={onClose}
            className="group flex items-center justify-between rounded-md px-3 py-2 text-sm text-fg-muted transition-ui hover:bg-raised hover:text-fg"
          >
            <span className="truncate">
              See all results for <span className="text-fg">“{trimmed}”</span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      ) : null}

      <div className="hidden items-center gap-4 border-t border-line px-4 py-2.5 text-xs text-fg-subtle sm:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> to move
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd> to open
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Esc</Kbd> to close
        </span>
      </div>
    </div>
  );
}
