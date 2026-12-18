import { X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Dialog, DialogClose, SheetContent } from '@/components/ui/Dialog';
import { IconButton } from '@/components/ui/IconButton';
import { SidebarNav } from './SidebarNav';

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Navigation drawer below lg: focus-trapped, closes on Escape, scrim tap or navigation. */
export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent title="Navigation">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pr-3 pl-5">
          <Logo to="/dashboard" />
          <DialogClose asChild>
            <IconButton label="Close navigation" icon={<X />} tooltip={false} />
          </DialogClose>
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-5">
          <SidebarNav onNavigate={() => onOpenChange(false)} />
        </nav>
      </SheetContent>
    </Dialog>
  );
}
