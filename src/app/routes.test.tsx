import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { solveProjectile } from '@/calculations/projectileMotion';
import { formatSig } from '@/lib/format';
import { renderRoute } from '@/test/renderRoute';

describe('public routes', () => {
  it('renders the landing page with working primary actions', async () => {
    renderRoute('/');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Engineering starts here.' }),
    ).toBeInTheDocument();
    const hero = screen.getByRole('region', { name: 'Engineering starts here.' });
    expect(within(hero).getByRole('link', { name: /get started/i })).toHaveAttribute(
      'href',
      '/dashboard', // local mode: no accounts, so straight into the workspace
    );
    expect(within(hero).getByRole('link', { name: /explore tools/i })).toHaveAttribute(
      'href',
      '/calculators',
    );
    // Every landing section is present and reachable by anchor.
    for (const id of ['calculators', 'simulations', 'library', 'challenges']) {
      expect(document.getElementById(id)).not.toBeNull();
    }
  });

  it('links every calculator in the datasheet to its page', async () => {
    renderRoute('/');
    const section = await screen.findByRole('region', {
      name: /calculators that show their working/i,
    });
    const links = within(section)
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('/calculators/'));
    expect(links).toHaveLength(8);
  });

  it('is honest when accounts are not configured (local mode)', async () => {
    renderRoute('/login');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Accounts aren’t enabled here' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue in local mode' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });
});

describe('workspace routes', () => {
  it('renders the dashboard with real (local) statistics', async () => {
    renderRoute('/dashboard');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Welcome to MechLab' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('navigation', { name: 'Main' }).length).toBeGreaterThan(0);
    const stats = screen.getByRole('region', { name: 'Your statistics' });
    expect(await within(stats).findAllByText('0')).toHaveLength(4);
    expect(within(stats).getByText(/stored in this browser only/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Start here' })).toBeInTheDocument();
  });

  it('reflects activity: a calculation updates the stats and the onboarding checklist', async () => {
    const first = renderRoute('/calculators/torque');
    await screen.findByRole('heading', { level: 1, name: 'Torque' });
    await first.user.click(screen.getByRole('button', { name: 'Calculate' }));
    expect(await screen.findByText('Achievement unlocked: First Calculation')).toBeInTheDocument();
    first.unmount();

    renderRoute('/dashboard');
    const stats = await screen.findByRole('region', { name: 'Your statistics' });
    await waitFor(() =>
      expect(within(stats).getByText('Calculations').closest('div')).toHaveTextContent('1'),
    );
    expect(screen.getByText('1/4')).toBeInTheDocument();
    const activity = screen.getByRole('region', { name: 'Your activity' });
    expect(within(activity).getByRole('link', { name: /torque/i })).toHaveAttribute(
      'href',
      '/calculators/torque',
    );
  });

  it('marks the current section in the sidebar', async () => {
    renderRoute('/calculators');
    await screen.findByRole('heading', { level: 1, name: 'Calculators' });
    const nav = screen.getAllByRole('navigation', { name: 'Main' })[0]!;
    expect(within(nav).getByRole('link', { name: /calculators/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: /dashboard/i })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('opens a calculator page from the catalog', async () => {
    renderRoute('/calculators/gear-ratio');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Gear Ratio' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Calculate' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('Calculators');
  });

  it('returns not found for an unknown calculator slug', async () => {
    renderRoute('/calculators/flux-capacitor');
    expect(
      await screen.findByRole('heading', { name: 'Page not found' }, { timeout: 3000 }),
    ).toBeInTheDocument();
  });

  it('returns not found for unknown paths, inside the shell', async () => {
    renderRoute('/definitely-not-a-page');
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });
});

describe('global search', () => {
  it('opens with Ctrl+K, finds a calculator and navigates on Enter', async () => {
    const { router, user } = renderRoute('/dashboard');
    await screen.findByRole('heading', { level: 1, name: 'Welcome to MechLab' });

    await user.keyboard('{Control>}k{/Control}');
    const input = await screen.findByRole('combobox', { name: 'Search MechLab' });
    await waitFor(() => expect(input).toHaveFocus());

    await user.type(input, 'torq');
    // The calculator ranks above the "Torque and Rotational Motion" article (type order breaks the tie).
    const active = screen.getByRole('option', { selected: true });
    expect(within(active).getByText('Torque')).toBeInTheDocument();
    await user.keyboard('{Enter}');

    await waitFor(() => expect(router.state.location.pathname).toBe('/calculators/torque'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Torque' })).toBeInTheDocument();
  });

  it('explains empty results and offers real alternatives', async () => {
    const { user } = renderRoute('/dashboard');
    await screen.findByRole('heading', { level: 1, name: 'Welcome to MechLab' });
    await user.keyboard('/');
    const input = await screen.findByRole('combobox', { name: 'Search MechLab' });
    await user.type(input, 'zzzz');
    expect(screen.getByText(/no matches/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'friction' }));
    expect(screen.getByRole('option', { name: /inclined plane/i })).toBeInTheDocument();
  });
});

describe('mobile navigation', () => {
  it('opens the drawer and closes it after navigating', async () => {
    const { router, user } = renderRoute('/dashboard');
    await screen.findByRole('heading', { level: 1, name: 'Welcome to MechLab' });
    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const drawer = await screen.findByRole('dialog', { name: 'Navigation' });
    await user.click(within(drawer).getByRole('link', { name: /simulations/i }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Navigation' })).not.toBeInTheDocument(),
    );
    // The route is lazy-loaded, so navigation can finish after the drawer closes (slow CI).
    await waitFor(() => expect(router.state.location.pathname).toBe('/simulations'));
  });
});

describe('landing interactions', () => {
  it('hero instrument readouts come from the tested solver and update live', async () => {
    renderRoute('/');
    const instrument = await screen.findByRole('region', {
      name: 'Live projectile motion instrument',
    });
    const expected = solveProjectile({
      initialSpeed: 18,
      launchAngle: 52,
      initialHeight: 1.5,
      gravity: 9.81,
    });
    if (!expected.ok) throw new Error('fixture invalid');
    expect(within(instrument).getByText(formatSig(expected.value.range, 3))).toBeInTheDocument();

    fireEvent.change(within(instrument).getByLabelText('Launch angle θ'), {
      target: { value: '45' },
    });
    const updated = solveProjectile({
      initialSpeed: 18,
      launchAngle: 45,
      initialHeight: 1.5,
      gravity: 9.81,
    });
    if (!updated.ok) throw new Error('fixture invalid');
    expect(within(instrument).getByText(formatSig(updated.value.range, 3))).toBeInTheDocument();
  });

  it('sample challenge validates, explains a wrong answer and accepts the right one', async () => {
    const { user } = renderRoute('/');
    const form = await screen.findByRole('form', { name: 'Sample challenge' });

    await user.click(within(form).getByRole('button', { name: 'Check answer' }));
    expect(within(form).getByRole('alert')).toHaveTextContent('Choose an answer');

    await user.click(within(form).getByRole('radio', { name: /2,700 rpm/ }));
    await user.click(within(form).getByRole('button', { name: 'Check answer' }));
    expect(within(form).getByText('Not quite.')).toBeInTheDocument();
    expect(within(form).getByText(/ratio applied the wrong way/)).toBeInTheDocument();

    await user.click(within(form).getByRole('button', { name: 'Try again' }));
    await user.click(within(form).getByRole('radio', { name: /300 rpm/ }));
    await user.click(within(form).getByRole('button', { name: 'Check answer' }));
    expect(within(form).getByText('Correct.')).toBeInTheDocument();
  });
});
