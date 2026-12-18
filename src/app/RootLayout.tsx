import { Outlet, UNSAFE_useScrollRestoration as useScrollRestoration } from 'react-router';
import { RouteError } from '@/components/layout/RouteError';
import { AuthProvider } from '@/contexts/AuthProvider';

/**
 * Top-level route element: auth session and scroll restoration (incl. #hash targets).
 * Uses the hook rather than <ScrollRestoration>, which injects an inline script meant for
 * server rendering; our Content-Security-Policy (script-src 'self') blocks inline scripts.
 */
export function RootLayout() {
  useScrollRestoration();
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

/** Last-resort boundary, e.g. when the app-shell chunk itself fails to load. */
export function RootError() {
  return (
    <div className="min-h-dvh bg-canvas">
      <RouteError />
    </div>
  );
}
