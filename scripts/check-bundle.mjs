#!/usr/bin/env node
/**
 * Builds with placeholder Supabase settings and fails if any emitted file contains challenge
 * answers (worked-solution text). Run: node scripts/check-bundle.mjs
 */
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';

const out = 'dist-check';
execSync(`npx vite build --outDir ${out} --logLevel error`, {
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_SUPABASE_URL: 'https://example.supabase.co',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_check',
  },
});
// Phrases that only exist in solutions.ts.
const markers = [
  'answerText',
  'You multiplied force by mass',
  'That is after the first stage only',
];
const leaks = readdirSync(`${out}/assets`).filter((f) => {
  const text = readFileSync(`${out}/assets/${f}`, 'utf8');
  return markers.some((m) => text.includes(m));
});
rmSync(out, { recursive: true, force: true });
if (leaks.length) {
  console.error(`Challenge answers leaked into the account-mode bundle: ${leaks.join(', ')}`);
  process.exit(1);
}
console.log('Account-mode bundle contains no challenge answers.');
