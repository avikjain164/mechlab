import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { cn } from '@/lib/cn';
import { Tooltip } from '@/components/ui/Tooltip';
import { SidebarNav } from './SidebarNav';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

/** Persistent desktop sidebar (≥ lg). 248 px, or a 64 px icon rail when collapsed. */
export function Sidebar({ collapsed, onToggleCollapsed }: SidebarProps) {
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface lg:flex',
        collapsed ? 'w-16' : 'w-[248px]',
      )}
    >
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-line',
          collapsed ? 'justify-center' : 'px-5',
        )}
      >
        <Logo to="/dashboard" markOnly={collapsed} />
      </div>
      <nav
        aria-label="Main"
        className={cn('flex-1 overflow-y-auto py-5', collapsed ? 'px-3' : 'px-3')}
      >
        <SidebarNav collapsed={collapsed} />
      </nav>
      <div className={cn('shrink-0 border-t border-line p-3', collapsed && 'flex justify-center')}>
        <Tooltip content={toggleLabel} side="right" enabled={collapsed}>
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? toggleLabel : undefined}
            aria-expanded={!collapsed}
            className={cn(
              'touch-target flex h-9 items-center gap-3 rounded-md text-sm font-medium text-fg-muted transition-ui hover:bg-raised hover:text-fg',
              collapsed ? 'w-10 justify-center' : 'w-full px-2.5',
            )}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden="true" className="size-5" />
            ) : (
              <>
                <PanelLeftClose aria-hidden="true" className="size-5 text-fg-subtle" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </Tooltip>
      </div>
    </aside>
  );
}
