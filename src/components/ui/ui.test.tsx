import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Field, Input } from './Field';
import { Readout } from './Readout';
import { Slider } from './Slider';

describe('Button', () => {
  it('blocks interaction and reports busy while loading', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('defaults to type="button" so it never submits forms by accident', () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });
});

describe('Field', () => {
  it('wires label, hint and error to the control', () => {
    render(
      <Field
        label="Mass (kg)"
        hint="Greater than 0."
        error="Mass must be greater than 0 kg."
        required
      >
        {(control) => <Input {...control} suffix="kg" />}
      </Field>,
    );
    const input = screen.getByLabelText(/mass \(kg\)/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAccessibleDescription('Greater than 0. Mass must be greater than 0 kg.');
  });

  it('has no error wiring when valid', () => {
    render(<Field label="Length (m)">{(control) => <Input {...control} />}</Field>);
    const input = screen.getByLabelText('Length (m)');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });
});

describe('Slider', () => {
  it('announces value with spoken units', () => {
    render(
      <Slider
        label="Angle"
        value={42}
        min={0}
        max={90}
        step={1}
        unit="°"
        unitSpoken="degrees"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('slider', { name: 'Angle' })).toHaveAttribute(
      'aria-valuetext',
      '42 degrees',
    );
  });
});

describe('Readout', () => {
  it('formats to significant figures with a non-breaking unit', () => {
    render(
      <dl>
        <Readout label="Range" value={40.77472} unit="m" />
      </dl>,
    );
    expect(screen.getByText('40.77')).toBeInTheDocument();
    // Value and unit are joined by a non-breaking space so they never wrap apart.
    expect(screen.getByRole('definition').textContent).toBe('40.77\u00A0m');
  });
});
