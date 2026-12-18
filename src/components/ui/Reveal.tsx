import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

interface RevealProps {
  as?: ElementType;
  /** Stagger offset in ms (use multiples of ~60 ms for sequences). */
  delay?: number;
  className?: string;
  children: ReactNode;
  id?: string;
}

/**
 * Fades content up once as it enters the viewport (UI UX Pro Max scroll-reveal preset:
 * 12–14 px rise, ~500 ms, decelerating). Content is never hidden when IntersectionObserver is
 * unavailable, and `prefers-reduced-motion` shows it immediately (see `.reveal-pending` CSS).
 */
export function Reveal({ as: Component = 'div', delay = 0, className, children, id }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;
    if (visible || !element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Component
      ref={ref}
      id={id}
      className={cn(visible ? 'reveal-in' : 'reveal-pending', className)}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Component>
  );
}
