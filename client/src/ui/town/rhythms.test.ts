import { expect, it } from 'vitest';
import { rhythms } from './rhythms';
import { companions } from './companions';

it('remembers actual stops and friends across reloads without storing session names', () => {
  const values = new Map<string, string>();
  const db = {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => {
      values.set(k, v);
    },
  };
  let time = 0;
  const life = rhythms(db, true, () => time);
  const a = 'private-session',
    b = 'private-friend';
  const friends = companions(life);
  friends.completed(a, b);
  life.visit(a, 'restaurant');
  life.flush();
  expect([...values.values()].join('')).not.toContain('private');
  const next = rhythms(db, true, () => time);
  const restored = companions(next);
  restored.remember(b);
  restored.remember(a);
  expect(restored.invite(a, () => true)).toBe(b);
  expect(restored.invite(b, () => false)).toBeUndefined();
  expect(next.prefer(a, 12, false)('restaurant')).toBeLessThan(
    next.prefer(a, 12, false)('market'),
  );
  expect(rhythms(db, false, () => time).ties(a)).toHaveLength(0);
  time += 8 * 86400000;
  expect(rhythms(db, true, () => time).ties(a)).toHaveLength(0);
});

it('uses local schedules, preceding meals, weather and time between outings', () => {
  let time = 0;
  const life = rhythms(undefined, false, () => time);
  const pick = (hour: number, rain = false) => life.prefer('a', hour, rain);
  expect(pick(2)('homes')).toBeGreaterThan(pick(2)('market'));
  expect(pick(8)('market')).toBeGreaterThan(pick(8)('homes'));
  expect(pick(15, true)('court')).toBeLessThan(pick(15)('court'));
  life.visit('a', 'cafe');
  const after = pick(8)('market');
  time += 3600000;
  expect(pick(8)('market')).toBeGreaterThan(after);
});
