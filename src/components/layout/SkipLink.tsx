import type { MouseEvent } from 'react';

/**
 * First focusable element on every page (UI UX Pro Max `skip-links`). Invisible until focused.
 * Focus is moved explicitly: fragment navigation alone does not reliably move keyboard focus
 * (verified in Chrome; Safari behaves the same).
 */
export function SkipLink() {
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const main = document.getElementById('main');
    if (!main) return;
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  };

  return (
    <a
      href="#main"
      onClick={skip}
      className="sr-only rounded-md bg-primary-fill px-4 py-2 text-sm font-medium text-white shadow-md focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-[70]"
    >
      Skip to main content
    </a>
  );
}
