#!/usr/bin/env node
/**
 * Contrast gate for MechLab design tokens.
 *
 * Parses `--color-*` tokens from src/styles/theme.css and verifies every foreground/background
 * pair the UI actually uses against WCAG 2.2 thresholds:
 *   - 4.5:1 for normal text (1.4.3)
 *   - 3:1   for UI component boundaries, focus indicators and graphics (1.4.11)
 *
 * Tinted backgrounds (e.g. `bg-primary/12` over a panel) are alpha-composited before measuring.
 * Add a row to PAIRS whenever a new color combination is introduced.
 * Exit code 1 on any failure, so `npm run verify` fails.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const themePath = fileURLToPath(new URL('../src/styles/theme.css', import.meta.url));
const css = readFileSync(themePath, 'utf8');

const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(([, name, hex]) => [
    name,
    hex.toLowerCase(),
  ]),
);

const hexToRgb = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const channel = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Resolve "token" or "token/alpha%" over a base surface token. */
const resolve = (spec, base) => {
  const [name, alpha] = spec.split('/');
  const rgb = tokens[name] ? hexToRgb(tokens[name]) : null;
  if (!rgb) throw new Error(`Unknown token "${name}" in contrast pair`);
  if (!alpha) return rgb;
  const a = Number(alpha) / 100;
  const under = resolve(base, base);
  return rgb.map((c, i) => Math.round(c * a + under[i] * (1 - a)));
};

const TEXT = 4.5;
const UI = 3;
const SURFACES_TEXT = ['canvas', 'surface', 'panel', 'well'];
const SURFACES_ALL = [...SURFACES_TEXT, 'raised'];

/** [foreground, background, minimum, description] */
const PAIRS = [
  // Primary + secondary ink on every surface
  ...SURFACES_ALL.map((bg) => ['fg', bg, TEXT, 'primary text']),
  ...SURFACES_ALL.map((bg) => ['fg-muted', bg, TEXT, 'secondary text']),
  // Tertiary ink: never on raised (documented rule)
  ...SURFACES_TEXT.map((bg) => [
    'fg-subtle',
    bg,
    TEXT,
    'tertiary text / placeholders / axis ticks',
  ]),
  // Blue text (links, active nav)
  ...SURFACES_ALL.map((bg) => ['primary-fg', bg, TEXT, 'link / blue text']),
  ['primary-fg', 'primary/12', TEXT, 'active nav label on tint (over surface)', 'surface'],
  ['fg', 'primary/12', TEXT, 'text on selected tint (over surface)', 'surface'],
  // Buttons
  ['white', 'primary-fill', TEXT, 'primary button label'],
  ['white', 'primary-fill-hover', TEXT, 'primary button label (hover)'],
  ['white', 'primary-fill-active', TEXT, 'primary button label (active)'],
  ['white', 'danger-fill', TEXT, 'danger button label'],
  ['white', 'danger-fill-hover', TEXT, 'danger button label (hover)'],
  ['fg', 'raised', TEXT, 'secondary button label'],
  ['fg', 'raised-hover', TEXT, 'secondary button label (hover)'],
  ['fg-muted', 'raised-hover', TEXT, 'ghost/menu label on hover'],
  // Status text on surfaces and on their own tints
  ...['success', 'warning', 'danger', 'info'].flatMap((s) => [
    [s, 'panel', TEXT, `${s} text on panel`],
    [s, 'canvas', TEXT, `${s} text on canvas`],
    [s, `${s}/10`, TEXT, `${s} text on its tint (over panel)`, 'panel'],
    ['fg', `${s}/10`, TEXT, `body text on ${s} tint (over panel)`, 'panel'],
  ]),
  // Measured/live accent
  ['accent', 'panel', UI, 'cyan indicator / live marker'],
  ['accent', 'canvas', TEXT, 'cyan subject label above an article title'],
  // Category hues as tag text
  ...['blue', 'orange', 'teal', 'amber', 'pink', 'violet'].flatMap((h) => [
    [`hue-${h}`, 'panel', TEXT, `${h} tag text on panel`],
    [`hue-${h}`, 'canvas', TEXT, `${h} tag text on canvas`],
  ]),
  // Library article blocks
  ['fg', 'primary/8', TEXT, 'callout title on blue tint (over canvas)', 'canvas'],
  ['fg-muted', 'primary/8', TEXT, 'callout body on blue tint (over canvas)', 'canvas'],
  ['success', 'success/8', TEXT, 'worked-example answer label (over panel)', 'panel'],
  ['fg', 'success/8', TEXT, 'worked-example answer text (over panel)', 'panel'],
  ['accent', 'well', UI, 'cyan marker on plot well'],
  // Non-text UI (WCAG 1.4.11)
  ['control', 'panel', UI, 'input boundary vs panel'],
  ['control', 'well', UI, 'input boundary vs field fill'],
  ['control', 'surface', UI, 'input boundary vs surface'],
  ...SURFACES_ALL.map((bg) => ['focus', bg, UI, 'focus ring']),
  ['primary', 'panel', UI, 'brand blue icon / indicator on panel'],
  ['primary', 'surface', UI, 'brand blue icon / indicator on surface'],
  ['primary', 'well', UI, 'brand blue trace on plot well'],
  // Data series vs chart surfaces
  ...Array.from({ length: 8 }, (_, i) => [
    `series-${i + 1}`,
    'panel',
    UI,
    `series ${i + 1} on panel`,
  ]),
  ...Array.from({ length: 8 }, (_, i) => [
    `series-${i + 1}`,
    'well',
    UI,
    `series ${i + 1} on well`,
  ]),
];

let failures = 0;
const rows = PAIRS.map(([fg, bg, min, what, base]) => {
  const bgBase = base ?? bg.split('/')[0];
  const r = ratio(resolve(fg, bgBase), resolve(bg, bgBase));
  const pass = r >= min;
  if (!pass) failures += 1;
  return { pass, r, min, fg, bg: base ? `${bg} over ${base}` : bg, what };
});

const pad = (s, n) => String(s).padEnd(n);
console.log(
  `\nMechLab contrast check: ${Object.keys(tokens).length} tokens, ${rows.length} pairs\n`,
);
for (const row of rows) {
  const mark = row.pass ? 'PASS' : 'FAIL';
  console.log(
    `  [${mark}] ${row.r.toFixed(2).padStart(5)}:1 (min ${row.min}) ${pad(row.fg, 20)} on ${pad(row.bg, 28)} ${row.what}`,
  );
}
console.log(
  failures === 0
    ? `\nAll ${rows.length} pairs meet WCAG 2.2 AA.\n`
    : `\n${failures} pair(s) FAIL. Fix the token or the usage.\n`,
);
process.exit(failures === 0 ? 0 : 1);
