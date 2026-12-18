import { Outlet } from 'react-router';
import { Footer } from './Footer';
import { PublicNav } from './PublicNav';
import { SkipLink } from './SkipLink';

/** Layout for the landing page and account pages: public nav, content, footer. */
export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <SkipLink />
      <PublicNav />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
