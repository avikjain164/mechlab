import type { CSSProperties } from 'react';
import { MODULE_TONE, toneVar } from '@/content/tones';
import { NavLink } from 'react-router';
import { NAV_GROUP_LABELS, NAV_GROUPS, type ModuleDef } from '@/content/modules';
import { cn } from '@/lib/cn';
import { Tooltip } from '@/components/ui/Tooltip';

interface SidebarNavProps {
  /** Icon-rail mode: labels move into tooltips. */
  collapsed?: boolean;
  /** Called after a link is activated (closes the mobile drawer). */
  onNavigate?: () => void;
}

/** Grouped primary navigation shared by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  return (
    <div className="flex flex-col gap-5">
      {NAV_GROUPS.map(({ group, items }) => (
        <div
          key={group}
          role="group"
          aria-labelledby={collapsed ? undefined : `nav-group-${group}`}
        >
          {collapsed ? (
            <div aria-hidden="true" className="mx-auto mb-2 h-px w-6 bg-line first:hidden" />
          ) : (
            <p id={`nav-group-${group}`} className="mb-1.5 px-2.5 eyebrow">
              {NAV_GROUP_LABELS[group]}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => (
              <li key={item.id}>
                <NavItem item={item} collapsed={collapsed} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function NavItem({
  item,
  collapsed,
  onNavigate,
}: {
  item: ModuleDef;
  collapsed: boolean;
  onNavigate?: (() => void) | undefined;
}) {
  const Icon = item.icon;
  const soon = item.status === 'in-development';
  const tooltip = soon ? `${item.label} (in development)` : item.label;

  return (
    <Tooltip content={tooltip} side="right" enabled={collapsed}>
      <NavLink
        to={item.path}
        end={item.path === '/dashboard'}
        onClick={onNavigate}
        aria-label={collapsed ? tooltip : undefined}
        style={{ '--tone': toneVar(MODULE_TONE[item.id]) } as CSSProperties}
        className={({ isActive }) =>
          cn(
            'group touch-target relative flex h-9 items-center gap-3 rounded-md text-sm font-medium transition-ui',
            collapsed ? 'justify-center px-0' : 'px-2.5',
            isActive
              ? 'bg-(--tone)/12 text-fg shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_22%,transparent)]'
              : 'text-fg-muted hover:bg-raised hover:text-fg',
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-(--tone)"
              />
            ) : null}
            <Icon
              aria-hidden="true"
              className={cn(
                'size-5 shrink-0',
                isActive ? 'text-(--tone)' : 'text-fg-subtle group-hover:text-(--tone)',
              )}
            />
            {collapsed ? null : (
              <>
                <span className="truncate">{item.label}</span>
                {soon ? (
                  <span className="ml-auto rounded-sm border border-line px-1 text-[11px] leading-4 font-medium text-fg-subtle">
                    Soon
                  </span>
                ) : null}
              </>
            )}
          </>
        )}
      </NavLink>
    </Tooltip>
  );
}
