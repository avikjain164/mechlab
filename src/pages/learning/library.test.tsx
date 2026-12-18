import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { LIBRARY_SUBJECTS } from '@/content/catalog';
import { ARTICLE_INDEX } from '@/content/library/registry';
import { renderRoute } from '@/test/renderRoute';

beforeEach(() => localStorage.clear());

const articleLinks = () =>
  screen
    .getAllByRole('link')
    .filter((a) => /^\/learn\/[a-z-]+$/.test(a.getAttribute('href') ?? ''));

describe('learning library', () => {
  it('lists every article under its subject', async () => {
    renderRoute('/learn');
    await screen.findByRole('heading', { level: 1, name: 'Learning library' });
    for (const subject of LIBRARY_SUBJECTS) {
      expect(screen.getByRole('heading', { level: 2, name: subject.name })).toBeInTheDocument();
    }
    expect(articleLinks()).toHaveLength(ARTICLE_INDEX.length);
  });

  it('filters by the category in the URL and by text', async () => {
    const { user } = renderRoute('/learn?category=thermodynamics');
    await screen.findByRole('heading', { level: 1, name: 'Learning library' });
    expect(screen.getByRole('button', { name: 'Thermodynamics' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(articleLinks().map((a) => a.textContent)).toEqual([
      expect.stringContaining('Heat, Temperature and Phase Change'),
      expect.stringContaining('The Laws of Thermodynamics'),
    ]);

    await user.click(screen.getByRole('button', { name: 'All subjects' }));
    await user.type(screen.getByRole('searchbox', { name: 'Filter articles' }), 'bernoulli');
    expect(articleLinks().map((a) => a.getAttribute('href'))).toEqual([
      '/learn/fluid-flow-and-bernoulli',
    ]);
  });

  it('renders an article with its figure, key equations and a working knowledge check', async () => {
    const { user } = renderRoute('/learn/newtons-laws-of-motion');
    await screen.findByRole('heading', { level: 1, name: "Newton's Laws of Motion" });
    expect(screen.getByText('Figure 1.').closest('figure')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Key equations' })).toBeInTheDocument();

    const q1 = screen.getByRole('form', { name: 'Question 1' });
    await user.click(within(q1).getByRole('button', { name: 'Check answer' }));
    expect(within(q1).getByRole('alert')).toHaveTextContent('Choose an answer');

    await user.click(within(q1).getByRole('radio', { name: '25 m/s²' }));
    await user.click(within(q1).getByRole('button', { name: 'Check answer' }));
    expect(within(q1).getByText(/Not quite/)).toHaveTextContent('4 m/s²');
    expect(within(q1).getByText(/20 N \/ 5 kg/)).toBeInTheDocument();
    expect(screen.getByText(/1 of 3 checked/)).toBeInTheDocument();
  });

  it('records the view, so the library shows the article as opened', async () => {
    const { router } = renderRoute('/learn/simple-machines');
    await screen.findByRole('heading', { level: 1, name: /Simple Machines/ });
    await router.navigate('/learn');
    await screen.findByRole('heading', { level: 1, name: 'Learning library' });
    await waitFor(() => expect(screen.getByText('1 / 14')).toBeInTheDocument());
    const section = screen.getByRole('region', { name: 'Mechanical Systems' });
    const card = within(section).getByRole('link', { name: /Simple Machines and Mechanical/ });
    expect(within(card).getByText('Opened')).toBeInTheDocument();
  });

  it('shows not found for an unknown article', async () => {
    renderRoute('/learn/perpetual-motion');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });
});
