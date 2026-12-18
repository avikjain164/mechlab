import type { RouteObject } from 'react-router';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { RouteError } from '@/components/layout/RouteError';
import { RootError, RootLayout } from './RootLayout';
import { LandingPage } from '@/pages/landing/LandingPage';

/**
 * Route table. The landing page is bundled eagerly (first-visit LCP); the app shell and every
 * workspace page are code-split (UI UX Pro Max `bundle-splitting`, React `lazy` guideline).
 */

const page = (
  load: () => Promise<{ Component: RouteObject['Component'] }>,
): Pick<RouteObject, 'lazy'> => ({
  lazy: load as RouteObject['lazy'],
});

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: 'dev/design-system',
        lazy: async () => ({
          Component: (await import('@/pages/dev/DesignSystemPage')).DesignSystemPage,
        }),
      },
    ]
  : [];

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RootError />,
    // Shown only while the first lazy route (and its loader) resolves on a cold load.
    hydrateFallbackElement: <div className="min-h-dvh bg-canvas" />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <LandingPage />, errorElement: <RouteError /> },
          {
            path: 'login',
            ...page(async () => ({
              Component: (await import('@/pages/auth/AuthPages')).LoginPage,
            })),
          },
          {
            path: 'register',
            ...page(async () => ({
              Component: (await import('@/pages/auth/AuthPages')).RegisterPage,
            })),
          },
          {
            path: 'reset-password',
            ...page(async () => ({
              Component: (await import('@/pages/auth/AuthPages')).ResetPasswordPage,
            })),
          },
          {
            path: 'update-password',
            ...page(async () => ({
              Component: (await import('@/pages/auth/AuthPages')).UpdatePasswordPage,
            })),
          },
        ],
      },
      {
        lazy: async () => ({ Component: (await import('@/components/layout/AppShell')).AppShell }),
        children: [
          {
            // Errors render inside the shell so navigation stays available.
            errorElement: <RouteError />,
            children: [
              {
                path: 'dashboard',
                lazy: async () => ({
                  Component: (await import('@/pages/dashboard/DashboardPage')).DashboardPage,
                }),
              },
              {
                path: 'calculators',
                lazy: async () => ({
                  Component: (await import('@/pages/calculators/CalculatorsIndexPage'))
                    .CalculatorsIndexPage,
                }),
              },
              {
                path: 'calculators/:slug',
                lazy: async () => ({
                  Component: (await import('@/pages/calculators/CalculatorPage')).CalculatorPage,
                }),
              },
              {
                path: 'simulations',
                lazy: async () => ({
                  Component: (await import('@/pages/simulations/SimulationsIndexPage'))
                    .SimulationsIndexPage,
                }),
              },
              {
                path: 'simulations/:slug',
                lazy: async () => ({
                  Component: (await import('@/pages/simulations/SimulationPage')).SimulationPage,
                }),
              },
              {
                path: 'learn',
                lazy: async () => ({
                  Component: (await import('@/pages/learning/LibraryPage')).LibraryPage,
                }),
              },
              {
                path: 'learn/:slug',
                lazy: async () => {
                  const [{ ArticlePage }, { articleLoader }] = await Promise.all([
                    import('@/pages/learning/ArticlePage'),
                    import('@/pages/learning/articleLoader'),
                  ]);
                  return { Component: ArticlePage, loader: articleLoader };
                },
              },
              {
                path: 'search',
                lazy: async () => ({
                  Component: (await import('@/pages/search/SearchPage')).SearchPage,
                }),
              },
              {
                path: 'challenges',
                ...page(async () => ({
                  Component: (await import('@/pages/challenges/ChallengesPage')).ChallengesPage,
                })),
              },
              {
                path: 'challenges/:id',
                ...page(async () => ({
                  Component: (await import('@/pages/challenges/ChallengePage')).ChallengePage,
                })),
              },
              {
                path: 'leaderboard',
                ...page(async () => ({
                  Component: (await import('@/pages/community/LeaderboardPage')).LeaderboardPage,
                })),
              },
              {
                path: 'u/:username',
                ...page(async () => ({
                  Component: (await import('@/pages/community/PublicProfilePage'))
                    .PublicProfilePage,
                })),
              },
              {
                path: 'saved',
                ...page(async () => ({
                  Component: (await import('@/pages/account/SavedPage')).SavedPage,
                })),
              },
              {
                path: 'profile',
                ...page(async () => ({
                  Component: (await import('@/pages/account/ProfilePage')).ProfilePage,
                })),
              },
              {
                path: 'settings',
                ...page(async () => ({
                  Component: (await import('@/pages/account/SettingsPage')).SettingsPage,
                })),
              },
              ...devRoutes,
              {
                path: '*',
                lazy: async () => ({
                  Component: (await import('@/pages/NotFoundPage')).NotFoundPage,
                }),
              },
            ],
          },
        ],
      },
    ],
  },
];
