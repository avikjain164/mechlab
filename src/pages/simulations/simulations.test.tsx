import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const stage = (name: string) => screen.getByRole('region', { name: `${name} stage` });

describe('simulations', () => {
  it('lists all four simulations', async () => {
    renderRoute('/simulations');
    await screen.findByRole('heading', { level: 1, name: 'Simulations' });
    for (const name of ['Gear Train', 'Projectile Motion', 'Spring and Mass', 'Inclined Plane']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('gear train: ratio and output speed follow the tooth counts', async () => {
    renderRoute('/simulations/gears');
    await screen.findByRole('heading', { level: 1, name: 'Gear Train' });
    const s = stage('Gear Train');
    expect(within(s).getByText('2.50 : 1')).toBeInTheDocument(); // 40 / 16
    expect(within(s).getByText('24.00')).toBeInTheDocument(); // 60 rpm / 2.5
    fireEvent.change(screen.getByRole('slider', { name: 'Driven teeth' }), {
      target: { value: '16' },
    });
    expect(within(s).getByText('1.00 : 1')).toBeInTheDocument();
  });

  it('projectile: readouts use the shared solver and the clock starts at rest', async () => {
    renderRoute('/simulations/projectile?v0=20&angle=45&h0=0&g=9.81');
    await screen.findByRole('heading', { level: 1, name: 'Projectile Motion' });
    const s = stage('Projectile Motion');
    expect(within(s).getByText('Ready to launch')).toBeInTheDocument();
    expect(within(s).getByText('40.8')).toBeInTheDocument(); // R = v²/g = 40.77 m
    expect(screen.getByRole('button', { name: 'Launch' })).toBeEnabled();
  });

  it('spring: equilibrium is F/k', async () => {
    renderRoute('/simulations/spring?k=100&F=20&m=1&zeta=0.1');
    await screen.findByRole('heading', { level: 1, name: 'Spring and Mass' });
    // x_eq = F/k = 20 N / 100 N/m = 0.2 m = 20.0 cm
    expect(
      within(stage('Spring and Mass')).getByText('Equilibrium').closest('div'),
    ).toHaveTextContent('20.0cm');
    expect(screen.getByRole('button', { name: 'Release' })).toBeInTheDocument();
  });

  it('inclined plane: static below θc, sliding above, with play enabled only when sliding', async () => {
    renderRoute('/simulations/inclined-plane?angle=25&mass=5&mus=0.5&muk=0.3&g=9.81');
    await screen.findByRole('heading', { level: 1, name: 'Inclined Plane' });
    expect(
      within(stage('Inclined Plane')).getByText('At rest: static friction holds'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Release' })).toBeDisabled();

    fireEvent.change(screen.getByRole('slider', { name: 'Incline angle' }), {
      target: { value: '40' },
    });
    expect(
      within(stage('Inclined Plane')).getByText('Will slide when released'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Release' })).toBeEnabled();
    // a = g(sin 40° − 0.3 cos 40°) = 4.05 m/s²
    expect(within(stage('Inclined Plane')).getByText('4.05')).toBeInTheDocument();
  });

  it('inclined plane: μₖ can never exceed μₛ', async () => {
    renderRoute('/simulations/inclined-plane?angle=10&mass=5&mus=0.4&muk=0.3&g=9.81');
    await screen.findByRole('heading', { level: 1, name: 'Inclined Plane' });
    fireEvent.change(screen.getByRole('slider', { name: 'Kinetic friction' }), {
      target: { value: '0.8' },
    });
    expect(screen.getByRole('slider', { name: 'Static friction' })).toHaveValue('0.8');
  });

  it('returns not found for unknown simulations', async () => {
    renderRoute('/simulations/warp-drive');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument();
  });
});
