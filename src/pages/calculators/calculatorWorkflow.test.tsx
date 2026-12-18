import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

describe('calculator workflow (torque)', () => {
  it('validates, calculates, shows working, applies examples and saves', async () => {
    const { user, router } = renderRoute('/calculators/torque');
    await screen.findByRole('heading', { level: 1, name: 'Torque' });

    // Invalid input → error summary that names the field; nothing is calculated.
    const force = screen.getByRole('textbox', { name: /applied force/i });
    await user.clear(force);
    await user.type(force, 'abc');
    await user.click(screen.getByRole('button', { name: 'Calculate' }));
    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent(/fix this input/i);
    expect(summary).toHaveTextContent(/isn’t a number/);
    expect(screen.getByText('Ready when you are')).toBeInTheDocument();

    // Fix it: the error clears as you type (live re-check after a failed submit).
    await user.clear(force);
    await user.type(force, '50');
    expect(screen.queryByText(/fix this input/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    // τ = 50 N × 0.3 m × sin 90° = 15 N·m, shown to 4 significant figures.
    const results = screen.getByRole('region', { name: 'Results' });
    expect(await within(results).findByText('15.00')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Working' })).toHaveTextContent('Multiply');
    expect(router.state.location.search).toContain('force=50');
    expect(router.state.location.search).toContain('calc=1');

    // Changing an input marks the result stale instead of showing a mismatched answer.
    await user.type(force, '0');
    expect(within(results).getByText('Inputs changed')).toBeInTheDocument();

    // Examples fill and calculate immediately: 50 N at 30° → 7.5 N·m exactly.
    await user.click(screen.getByRole('button', { name: 'Same push at 30°' }));
    expect(await within(results).findByText('7.500')).toBeInTheDocument();

    // Save (local mode: stored in this browser).
    await user.click(within(results).getByRole('button', { name: 'Save' }));
    expect(await within(results).findByText('Saved')).toBeInTheDocument();
    expect(await screen.findByText('Calculation saved')).toBeInTheDocument();
  });

  it('converts units and shows the conversion as the first step', async () => {
    const { user } = renderRoute('/calculators/torque');
    await screen.findByRole('heading', { level: 1, name: 'Torque' });
    const distance = screen.getByRole('textbox', { name: /distance from pivot/i });
    await user.clear(distance);
    await user.type(distance, '30');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Distance from pivot unit' }),
      'cm',
    );
    await user.click(screen.getByRole('button', { name: 'Calculate' }));
    const results = screen.getByRole('region', { name: 'Results' });
    expect(await within(results).findByText('15.00')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Working' })).toHaveTextContent(
      'Convert the inputs to SI units',
    );
  });

  it('reopens a deep-linked calculation with results already computed', async () => {
    renderRoute(
      '/calculators/gear-ratio?mode=pair&calc=1&inputTeeth=15&outputTeeth=45&inputSpeed=900&inputSpeed.unit=rpm',
    );
    await screen.findByRole('heading', { level: 1, name: 'Gear Ratio' });
    const results = screen.getByRole('region', { name: 'Results' });
    await waitFor(() => expect(within(results).getByText('300.0')).toBeInTheDocument());
    expect(within(results).getByText('Opposite to the input')).toBeInTheDocument();
  });

  it('reports domain errors from the physics, not just parsing', async () => {
    const { user } = renderRoute('/calculators/gear-ratio');
    await screen.findByRole('heading', { level: 1, name: 'Gear Ratio' });
    const teeth = screen.getByRole('textbox', { name: /input \(driver\) teeth/i });
    await user.clear(teeth);
    await user.type(teeth, '12.5');
    await user.click(screen.getByRole('button', { name: 'Calculate' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Tooth counts are whole numbers');
  });

  it('switches between calculation modes', async () => {
    const { user } = renderRoute('/calculators/work-energy');
    await screen.findByRole('heading', { level: 1, name: 'Work and Energy' });
    await user.click(screen.getByRole('radio', { name: 'Kinetic energy' }));
    await user.click(screen.getByRole('button', { name: 'Calculate' }));
    // ½ · 2 kg · (3 m/s)² = 9 J
    expect(
      await within(screen.getByRole('region', { name: 'Results' })).findByText('9.000'),
    ).toBeInTheDocument();
  });
});
