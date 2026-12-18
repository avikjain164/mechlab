import { FileQuestion } from 'lucide-react';
import { useLocation } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export function NotFoundContent() {
  const { pathname } = useLocation();
  return (
    <div className="container-app py-16">
      <PageTitle title="Page not found" />
      <EmptyState
        icon={<FileQuestion />}
        title="Page not found"
        titleAs="h1"
        description={
          <>
            There’s no page at <code className="font-mono text-fg">{pathname}</code>. Check the
            address, or use search (press <span className="font-medium text-fg">/</span>) to find a
            tool or topic.
          </>
        }
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <ButtonLink to="/dashboard" size="sm">
              Go to dashboard
            </ButtonLink>
            <ButtonLink to="/" variant="ghost" size="sm">
              Home
            </ButtonLink>
          </div>
        }
      />
    </div>
  );
}

export function NotFoundPage() {
  return <NotFoundContent />;
}
