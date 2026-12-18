import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CHALLENGES } from '@/content/challenges/catalog';
import { renderRoute } from '@/test/renderRoute';

beforeEach(() => localStorage.clear());

describe('challenges', () => {
  it('lists every challenge with a daily pick, and filters by subject from the URL', async () => {
    renderRoute('/challenges?subject=thermodynamics');
    await screen.findByRole('heading', { level: 1, name: 'Challenges' });
    expect(screen.getByText('Today’s challenge')).toBeInTheDocument();
    const rows = screen
      .getAllByRole('listitem')
      .filter((li) => li.querySelector('a[href^="/challenges/"]'));
    expect(rows).toHaveLength(CHALLENGES.filter((c) => c.subject === 'thermodynamics').length);
  });

  it('grades a numeric answer, explains a known mistake, then awards points once', async () => {
    const { user } = renderRoute('/challenges/gear-output-speed');
    await screen.findByRole('heading', { level: 1, name: 'Output speed of a gear pair' });
    const input = screen.getByLabelText('Your answer in rpm');

    await user.type(input, '3600');
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(await screen.findByText('Not quite')).toBeInTheDocument();
    expect(screen.getByText(/applied the wrong way/)).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, '400');
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(await screen.findByText('+10 points')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Worked solution' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Next challenge/ })).toBeInTheDocument();
  });

  it('revealing the solution asks first and forfeits the points', async () => {
    const { user } = renderRoute('/challenges/collision-forces');
    await screen.findByRole('heading', { level: 1, name: 'Truck versus car' });
    await user.click(screen.getByRole('button', { name: 'Reveal solution' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/no longer award its 10 points/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Reveal solution' }));
    expect(await screen.findByRole('heading', { name: 'Worked solution' })).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /equal in size/ }));
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    await waitFor(() =>
      expect(screen.getByText(/No points after viewing the solution/)).toBeInTheDocument(),
    );
  });

  it('shows not found for an unknown challenge', async () => {
    renderRoute('/challenges/perpetual-motion');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });
});
