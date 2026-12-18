import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { solveGearRatio } from '@/calculations/gearRatio';
import { solveProjectile } from '@/calculations/projectileMotion';
import { solveSpringForce } from '@/calculations/springForce';
import { solveTorque } from '@/calculations/torque';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { CALCULATORS, LIBRARY_SUBJECTS, SIMULATIONS } from '@/content/catalog';
import { ARTICLE_INDEX } from '@/content/library/registry';
import { splitInlineMath } from '@/lib/inlineMath';
import { CHALLENGES } from './catalog';
import { gradeAnswer, withinTolerance } from './grading';
import { localGrader } from './localGrader';
import { SOLUTIONS } from './solutions';
import { DIFFICULTIES, type ChallengeSolution } from './types';

const g = 9.81;
const ok = <T>(r: { ok: true; value: T } | { ok: false }) => {
  if (!r.ok) throw new Error('solver rejected a reference input');
  return r.value;
};

/**
 * Independent recomputation of every numeric answer (hand-derived formulas, or the app's own
 * solvers). The test fails if a numeric challenge is missing here.
 */
const EXPECTED: Record<string, number> = {
  'car-net-force': 4500 / 1500,
  'dropped-ball-time': Math.sqrt((2 * 20) / g),
  'ramp-speed': Math.sqrt(2 * g * 5),
  'hoist-power': (50 * g * 12) / 8,
  'projectile-range': ok(
    solveProjectile({ initialSpeed: 25, launchAngle: 40, initialHeight: 0, gravity: g }),
  ).range,
  'incline-friction': g * (sinDeg(30) - 0.2 * cosDeg(30)),
  'spring-stops-block': 100 * Math.sqrt((2 * 0.5 * 2 * 3 ** 2) / 800),
  'heating-water': (2 * 4186 * (80 - 20)) / 1000,
  'carnot-limit': 100 * (1 - (27 + 273.15) / (527 + 273.15)),
  'ice-to-water': (0.5 * 2090 * 10 + 0.5 * 334_000 + 0.5 * 4186 * 20) / 1000,
  'pressure-at-depth': (1000 * g * 10) / 1000,
  'rock-buoyancy': 1025 * g * 0.002,
  'floating-block': (600 / 1000) * 100,
  'pipe-narrowing': (2 * (Math.PI * 0.05 ** 2)) / (Math.PI * 0.025 ** 2),
  'bernoulli-pressure': (150_000 + 0.5 * 1000 * 2 ** 2 - 0.5 * 1000 * 6 ** 2) / 1000,
  'gear-output-speed': ok(solveGearRatio({ inputTeeth: 15, outputTeeth: 45, inputSpeed: 1200 }))
    .outputSpeed,
  'crowbar-effort': (600 * 0.1) / 0.9,
  'gear-torque':
    2 * ok(solveGearRatio({ inputTeeth: 12, outputTeeth: 60, inputSpeed: 100 })).torqueMultiplier,
  'angled-wrench': ok(solveTorque({ force: 50, distance: 0.3, angle: 30 })).torque,
  'compound-train': ok(
    solveGearRatio({
      inputTeeth: 15,
      outputTeeth: 45,
      inputSpeed: ok(solveGearRatio({ inputTeeth: 12, outputTeeth: 36, inputSpeed: 1800 }))
        .outputSpeed,
    }),
  ).outputSpeed,
  'ramp-efficiency': (400 / 125 / (4 / 1)) * 100,
  'flywheel-revolutions': 0.5 * (600 / 60 / 5) * 5 ** 2, // θ = ½αt², α in rev/s²
  'rod-stress': 10_000 / 50,
  'spring-force-basic': ok(solveSpringForce({ springConstant: 400, displacement: 0.05 }))
    .forceMagnitude,
  'wire-stretch': (100e6 / 200e9) * 2.0 * 1000,
  'bar-yield-load': (250e6 * Math.PI * 0.005 ** 2) / 1000,
  'arm-reach': 0.45 + 0.25,
  'encoder-gearbox': 360 / 500 / 20,
  'joint-torque': 0.25 * 50 * 0.8,
  'arm-forward-kinematics': 0.5 * cosDeg(60) + 0.4 * cosDeg(60 - 45),
};

const texOf = (text: string) =>
  splitInlineMath(text)
    .filter((p) => p.math)
    .map((p) => p.value);
const expectTex = (text: string, where: string) => {
  expect((text.replace(/\\\$/g, '').match(/\$/g) ?? []).length % 2, `${where}: unbalanced $`).toBe(
    0,
  );
  for (const tex of texOf(text)) {
    expect(
      () => katex.renderToString(tex, { throwOnError: true, strict: 'ignore' }),
      `${where}: ${tex}`,
    ).not.toThrow();
  }
};
const solutionFor = (id: string): ChallengeSolution => {
  const s = SOLUTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`no solution for ${id}`);
  return s;
};

describe('challenge library', () => {
  it('has 30+ challenges across every subject and difficulty, both answer types', () => {
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    for (const subject of LIBRARY_SUBJECTS) {
      expect(
        CHALLENGES.filter((c) => c.subject === subject.slug).length,
        subject.slug,
      ).toBeGreaterThanOrEqual(5);
    }
    for (const d of DIFFICULTIES) {
      expect(CHALLENGES.filter((c) => c.difficulty === d).length, d).toBeGreaterThanOrEqual(8);
    }
    expect(CHALLENGES.some((c) => c.type === 'multiple-choice')).toBe(true);
    expect(CHALLENGES.some((c) => c.type === 'numeric')).toBe(true);
  });

  it('pairs every challenge with exactly one solution', () => {
    expect(SOLUTIONS.map((s) => s.id).sort()).toEqual(CHALLENGES.map((c) => c.id).sort());
  });

  it('only links to things that exist', () => {
    for (const c of CHALLENGES) {
      for (const slug of c.related?.calculators ?? [])
        expect(
          CALCULATORS.some((x) => x.slug === slug),
          slug,
        ).toBe(true);
      for (const slug of c.related?.simulations ?? [])
        expect(
          SIMULATIONS.some((x) => x.slug === slug),
          slug,
        ).toBe(true);
      for (const slug of c.related?.articles ?? [])
        expect(
          ARTICLE_INDEX.some((x) => x.slug === slug),
          slug,
        ).toBe(true);
    }
  });

  for (const c of CHALLENGES) {
    describe(c.id, () => {
      const s = solutionFor(c.id);

      it('has a well-formed answer and renderable math', () => {
        expectTex(c.prompt, `${c.id} prompt`);
        if (c.hint) expectTex(c.hint, `${c.id} hint`);
        for (const step of s.steps) expectTex(step, `${c.id} step`);
        for (const m of s.mistakes ?? []) expectTex(m.feedback, `${c.id} mistake`);
        for (const f of Object.values(s.optionFeedback ?? {})) expectTex(f, `${c.id} feedback`);
        expect(s.steps.length).toBeGreaterThan(0);

        if (c.type === 'multiple-choice') {
          expect('option' in s.answer).toBe(true);
          const ids = c.options.map((o) => o.id);
          expect(new Set(ids).size).toBe(ids.length);
          if ('option' in s.answer) {
            expect(ids).toContain(s.answer.option);
            // Every wrong option explains itself; the right one has no "wrong" feedback.
            for (const id of ids.filter((id) => id !== (s.answer as { option: string }).option)) {
              expect(s.optionFeedback?.[id], `${c.id} option ${id}`).toBeTruthy();
            }
            expect(s.optionFeedback?.[s.answer.option]).toBeUndefined();
            const label = c.options.find(
              (o) => o.id === (s.answer as { option: string }).option,
            )?.label;
            expect(s.answerText).toBe(label);
          }
        }
      });

      if (c.type === 'numeric') {
        it('matches an independent recomputation, and mistakes are distinguishable', () => {
          expect('value' in s.answer).toBe(true);
          if (!('value' in s.answer)) return;
          const expected = EXPECTED[c.id];
          expect(expected, `add ${c.id} to EXPECTED`).toBeDefined();
          expect(s.answer.value).toBeCloseTo(expected!, 9);
          // The displayed answer, rounded, is itself accepted.
          const shown = Number.parseFloat(s.answerText.replace(/[^\d.\-−]/g, '').replace('−', '-'));
          expect(
            withinTolerance(shown, s.answer.value, s.answer.tolerance),
            `${c.id}: ${s.answerText}`,
          ).toBe(true);
          for (const m of s.mistakes ?? []) {
            expect(
              withinTolerance(m.value, s.answer.value, s.answer.tolerance),
              `${c.id} mistake ${m.value}`,
            ).toBe(false);
          }
        });
      }
    });
  }
});

describe('grading', () => {
  const numeric = CHALLENGES.find((c) => c.id === 'gear-output-speed')!;
  const mc = CHALLENGES.find((c) => c.id === 'collision-forces')!;

  it('accepts numeric answers within 1 % and explains known mistakes', () => {
    const s = solutionFor(numeric.id);
    expect(gradeAnswer(numeric, s, { value: 400 }).correct).toBe(true);
    expect(gradeAnswer(numeric, s, { value: 403 }).correct).toBe(true);
    expect(gradeAnswer(numeric, s, { value: 405 }).correct).toBe(false);
    const wrong = gradeAnswer(numeric, s, { value: 3600 });
    expect(wrong).toEqual({ correct: false, feedback: expect.stringContaining('wrong way') });
    expect(gradeAnswer(numeric, s, { value: 123 }).feedback).toBeNull();
    expect(gradeAnswer(numeric, s, { value: Number.NaN }).correct).toBe(false);
  });

  it('grades options and rejects malformed answers', () => {
    const s = solutionFor(mc.id);
    expect(gradeAnswer(mc, s, { optionId: 'b' })).toEqual({ correct: true, feedback: null });
    expect(gradeAnswer(mc, s, { optionId: 'a' }).feedback).toMatch(/forces themselves are equal/);
    expect(() => gradeAnswer(mc, s, { optionId: 'z' })).toThrow();
    expect(() => gradeAnswer(mc, s, { value: 1 })).toThrow();
    expect(() => gradeAnswer(numeric, solutionFor(numeric.id), { optionId: 'a' })).toThrow();
  });

  it('local grader returns points by difficulty and the worked solution', async () => {
    const result = await localGrader.grade('compound-train', { value: 200 });
    expect(result).toMatchObject({
      correct: true,
      points: 30,
      difficulty: 'advanced',
      correctAnswer: '200 rpm',
    });
    expect(result.explanation.split('\n')).toHaveLength(3);
    await expect(localGrader.grade('no-such-challenge', { value: 1 })).rejects.toThrow();
  });
});
