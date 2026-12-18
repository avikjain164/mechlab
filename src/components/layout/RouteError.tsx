import { isRouteErrorResponse, useRouteError } from 'react-router';
import { ButtonLink, Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/States';
import { isChunkLoadError } from '@/lib/errors';
import { PageTitle } from './PageTitle';

/**
 * Route-level error boundary (Master §12 "Error (app crash)"): plain-language cause,
 * recovery actions, technical detail collapsed. Renders inside the current layout.
 */
export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="container-app py-16">
        <PageTitle title="Page not found" />
        <ErrorState
          titleAs="h1"
          title="Page not found"
          description="This page doesn't exist or has moved."
          actions={
            <ButtonLink to="/dashboard" size="sm">
              Go to dashboard
            </ButtonLink>
          }
        />
      </div>
    );
  }

  if (isChunkLoadError(error)) {
    return (
      <div className="container-app py-16">
        <PageTitle title="Update available" />
        <ErrorState
          titleAs="h1"
          title="MechLab has been updated"
          description="A newer version was released while this tab was open. Reload to continue. Nothing is lost."
          onRetry={() => window.location.reload()}
          retryLabel="Reload"
        />
      </div>
    );
  }

  const detail =
    error instanceof Error ? `${error.name}: ${error.message}` : JSON.stringify(error, null, 2);

  return (
    <div className="container-app py-16">
      <PageTitle title="Something went wrong" />
      <ErrorState
        titleAs="h1"
        description="This page hit an unexpected error. Reloading usually fixes it. If it keeps happening, the problem is on our side."
        onRetry={() => window.location.reload()}
        retryLabel="Reload page"
        actions={
          <Button variant="ghost" size="sm" onClick={() => window.location.assign('/dashboard')}>
            Go to dashboard
          </Button>
        }
        detail={import.meta.env.DEV ? detail : undefined}
      />
    </div>
  );
}
