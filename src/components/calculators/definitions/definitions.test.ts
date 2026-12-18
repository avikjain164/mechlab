import { describe, expect, it } from 'vitest';
import { QUANTITIES } from '@/calculations/units';
import { parseNumber } from '@/lib/parseNumber';
import { CALCULATORS } from '@/content/catalog';
import { CALCULATOR_SPECS } from './index';

describe('calculator registry', () => {
  it('matches the lightweight catalog used by search and the landing page', () => {
    expect(CALCULATOR_SPECS.map((c) => [c.slug, c.name])).toEqual(
      CALCULATORS.map((c) => [c.slug, c.name]),
    );
  });

  for (const spec of CALCULATOR_SPECS) {
    describe(spec.name, () => {
      it('has unique mode and field ids with valid units', () => {
        expect(new Set(spec.modes.map((m) => m.id)).size).toBe(spec.modes.length);
        for (const mode of spec.modes) {
          expect(new Set(mode.fields.map((f) => f.id)).size).toBe(mode.fields.length);
          for (const f of mode.fields) {
            const ids = QUANTITIES[f.quantity].units.map((u) => u.id);
            if (f.defaultUnit) expect(ids).toContain(f.defaultUnit);
          }
        }
      });

      it('solves its defaults and every example without validation errors', () => {
        for (const mode of spec.modes) {
          const cases = [
            Object.fromEntries(
              mode.fields.map((f) => [f.id, { raw: f.defaultValue, unit: f.defaultUnit }]),
            ),
            ...(mode.examples ?? []).map((ex) =>
              Object.fromEntries(
                mode.fields.map((f) => [
                  f.id,
                  {
                    raw: ex.values[f.id] ?? f.defaultValue,
                    unit: ex.units?.[f.id] ?? f.defaultUnit,
                  },
                ]),
              ),
            ),
          ];
          for (const fields of cases) {
            const values: Record<string, number> = {};
            for (const f of mode.fields) {
              const entry = fields[f.id]!;
              const parsed = parseNumber(entry.raw);
              expect(parsed.ok, `${spec.slug}/${mode.id}/${f.id} default parses`).toBe(true);
              if (!parsed.ok) continue;
              const unit = QUANTITIES[f.quantity].units.find(
                (u) => u.id === (entry.unit ?? QUANTITIES[f.quantity].units[0]!.id),
              )!;
              values[f.id] = parsed.value * unit.factor;
            }
            const result = mode.solve(values);
            expect(result.ok, `${spec.slug}/${mode.id} ${JSON.stringify(fields)}`).toBe(true);
            if (!result.ok) continue;
            // Results, steps and formulas render without throwing and produce finite numbers.
            for (const r of mode.results(result.value, values)) {
              if (r.value !== undefined) expect(Number.isFinite(r.value)).toBe(true);
            }
            expect(mode.steps(values, result.value, {}).length).toBeGreaterThan(0);
            expect(mode.formulas.length).toBeGreaterThan(0);
          }
        }
      });
    });
  }
});
