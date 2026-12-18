/// <reference types="node" />
import { PGlite } from '@electric-sql/pglite';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildSeedSql } from './seed';

/**
 * Runs the real migration and seed in an in-process Postgres (PGlite) with a minimal stand-in for
 * Supabase's auth schema, then checks RLS, grants and the trusted functions as real roles.
 */
const root = process.cwd();
const migration = readFileSync(
  resolve(root, 'supabase/migrations/20261217000000_init.sql'),
  'utf8',
);
const seedPath = resolve(root, 'supabase/seed.sql');

const ALICE = '11111111-1111-4111-8111-111111111111';
const BOB = '22222222-2222-4222-8222-222222222222';

let db: PGlite;

async function as<T = Record<string, unknown>>(
  uid: string | null,
  sql: string,
  params: unknown[] = [],
) {
  await db.exec(`set role ${uid ? 'authenticated' : 'anon'}`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
}

const rpc = async (uid: string | null, fn: string, args: string, params: unknown[] = []) =>
  (await as<{ r: unknown }>(uid, `select public.${fn}(${args}) as r`, params))[0]?.r as Record<
    string,
    unknown
  >;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    grant usage on schema public to anon, authenticated;
  `);
  await db.exec(migration);
  await db.exec(buildSeedSql());
  await db.query(
    `insert into auth.users (id, email, raw_user_meta_data) values
    ($1, 'alice@example.com', '{"username":"Alice_1","display_name":"Alice","education_level":"ap-physics"}'),
    ($2, 'bob@example.com', '{"username":"bob","display_name":"Bob"}')`,
    [ALICE, BOB],
  );
}, 30_000);

describe('seed', () => {
  it('supabase/seed.sql is generated from the TypeScript content and up to date', () => {
    const sql = buildSeedSql();
    if (process.env.UPDATE_SEED === '1' || !existsSync(seedPath)) writeFileSync(seedPath, sql);
    expect(readFileSync(seedPath, 'utf8')).toBe(sql);
  });
});

describe('profiles', () => {
  it('creates a profile on sign-up with a normalised username', async () => {
    const rows = await as(
      ALICE,
      'select username, display_name, education_level from public.profiles',
    );
    expect(rows).toEqual([
      { username: 'alice_1', display_name: 'Alice', education_level: 'ap-physics' },
    ]);
  });

  it('users see only their own profile and cannot change protected columns', async () => {
    expect(await as(BOB, 'select username from public.profiles')).toEqual([{ username: 'bob' }]);
    await expect(
      as(BOB, `update public.profiles set created_at = now() where id = '${BOB}'`),
    ).rejects.toThrow();
    await as(BOB, `update public.profiles set display_name = 'Bobby' where id = '${ALICE}'`);
    expect(await as(ALICE, 'select display_name from public.profiles')).toEqual([
      { display_name: 'Alice' },
    ]);
  });

  it('anonymous visitors cannot read profiles or emails', async () => {
    await expect(as(null, 'select * from public.profiles')).rejects.toThrow();
    await expect(as(null, 'select email from auth.users')).rejects.toThrow();
  });

  it('checks username availability', async () => {
    expect(await rpc(null, 'is_username_available', `'alice_1'`)).toBe(false);
    expect(await rpc(null, 'is_username_available', `'carol'`)).toBe(true);
    expect(await rpc(null, 'is_username_available', `'no spaces'`)).toBe(false);
  });
});

describe('challenges', () => {
  it('solutions are unreadable by every client role', async () => {
    await expect(as(ALICE, 'select * from public.challenge_solutions')).rejects.toThrow();
    await expect(as(null, 'select * from public.challenge_solutions')).rejects.toThrow();
    expect((await as(null, 'select count(*)::int as n from public.challenges'))[0]).toEqual({
      n: expect.any(Number),
    });
  });

  it('awards points once, on the first correct answer only', async () => {
    const wrong = await rpc(ALICE, 'submit_challenge_attempt', `'gear-output-speed', null, 3600`);
    expect(wrong).toMatchObject({ correct: false, points_awarded: 0, explanation: null });
    expect(wrong.feedback).toMatch(/wrong way/);
    await db.exec(
      `update public.challenge_progress set last_attempt_at = now() - interval '5 seconds'`,
    );
    const right = await rpc(ALICE, 'submit_challenge_attempt', `'gear-output-speed', null, 401`);
    expect(right).toMatchObject({ correct: true, points_awarded: 10, correct_answer: '400 rpm' });
    expect(right.new_achievements).toContain('first-challenge');
    await db.exec(
      `update public.challenge_progress set last_attempt_at = now() - interval '5 seconds'`,
    );
    const again = await rpc(ALICE, 'submit_challenge_attempt', `'gear-output-speed', null, 400`);
    expect(again).toMatchObject({ correct: true, points_awarded: 0, already_completed: true });
    expect(await rpc(ALICE, 'get_my_stats', '')).toMatchObject({
      points: 10,
      challengesCompleted: 1,
    });
  });

  it('rate-limits rapid attempts', async () => {
    await rpc(BOB, 'submit_challenge_attempt', `'planar-dof', 'a', null`);
    await expect(rpc(BOB, 'submit_challenge_attempt', `'planar-dof', 'c', null`)).rejects.toThrow(
      /Too many attempts/,
    );
  });

  it('revealing the solution forfeits the points', async () => {
    const revealed = await rpc(BOB, 'reveal_challenge_solution', `'rod-stress'`);
    expect(revealed.correct_answer).toBe('200 MPa');
    const r = await rpc(BOB, 'submit_challenge_attempt', `'rod-stress', null, 200`);
    expect(r).toMatchObject({ correct: true, points_awarded: 0 });
  });

  it('clients cannot write progress, points or achievements directly', async () => {
    await expect(
      as(
        BOB,
        `insert into public.challenge_progress (user_id, challenge_id, points_awarded) values ('${BOB}', 'arm-reach', 999)`,
      ),
    ).rejects.toThrow();
    await expect(
      as(BOB, `update public.challenge_progress set points_awarded = 999`),
    ).rejects.toThrow();
    await expect(
      as(BOB, `insert into public.user_achievements values ('${BOB}', 'century', now())`),
    ).rejects.toThrow();
    await expect(as(BOB, `select public.unlock_achievements('${BOB}')`)).rejects.toThrow();
    await expect(rpc(null, 'submit_challenge_attempt', `'arm-reach', null, 0.7`)).rejects.toThrow(
      /permission denied/,
    );
  });

  it('lets signed-out visitors check answers without recording anything', async () => {
    const r = await rpc(null, 'check_challenge_answer', `'arm-reach', null, 0.7`);
    expect(r).toMatchObject({ correct: true, correct_answer: '0.70 m' });
    expect(r.points).toBeUndefined();
  });
});

describe('activity, saved work and public data', () => {
  it('records known content only, and unlocks achievements', async () => {
    const r = await rpc(BOB, 'record_activity', `'calculator', 'torque'`);
    expect(r.new_achievements).toEqual(['first-calculation']);
    await expect(rpc(BOB, 'record_activity', `'calculator', 'not-a-calculator'`)).rejects.toThrow(
      /Unknown content/,
    );
    expect(await as(ALICE, 'select * from public.activity')).toEqual([]);
  });

  it('keeps saved work private to its owner', async () => {
    await as(
      ALICE,
      `insert into public.saved_calculations (calculator_slug, mode_id, title, inputs, results)
      values ('torque', 'torque', 'My wrench', '{}', '[]')`,
    );
    expect(await as(BOB, 'select * from public.saved_calculations')).toEqual([]);
    await expect(
      as(
        BOB,
        `insert into public.saved_calculations (user_id, calculator_slug, mode_id, title, inputs, results)
      values ('${ALICE}', 'torque', 'torque', 'Spoof', '{}', '[]')`,
      ),
    ).rejects.toThrow();
    expect(await as(ALICE, 'select title from public.saved_calculations')).toEqual([
      { title: 'My wrench' },
    ]);
  });

  it('leaderboard and public profiles expose approved fields and respect opt-out', async () => {
    const board = await as(null, 'select * from public.get_leaderboard(10)');
    expect(board).toEqual([
      { rank: 1, username: 'alice_1', display_name: 'Alice', points: 10, challenges_completed: 1 },
    ]);
    const profile = await rpc(null, 'get_public_profile', `'alice_1'`);
    expect(Object.keys(profile).sort()).toEqual([
      'achievements',
      'challenges_completed',
      'display_name',
      'member_since',
      'points',
      'username',
    ]);
    await as(ALICE, `update public.profiles set show_on_leaderboard = false where id = '${ALICE}'`);
    expect(await as(null, 'select * from public.get_leaderboard(10)')).toEqual([]);
    expect(await rpc(null, 'get_public_profile', `'alice_1'`)).toBeNull();
  });
});
