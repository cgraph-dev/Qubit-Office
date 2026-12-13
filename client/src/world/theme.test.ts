import { describe, expect, it } from 'vitest';
import { seasonalThemeFor } from './api';

describe('tema do escritório', () => {
  const at = (month: number, day: number, hour = 12) => new Date(2026, month - 1, day, hour);

  it('automático segue o calendário (hora local)', () => {
    expect(seasonalThemeFor('auto', at(9, 30, 23))).toBe('none');
    expect(seasonalThemeFor('auto', at(10, 1, 0))).toBe('halloween');
    expect(seasonalThemeFor('auto', at(10, 31, 23))).toBe('halloween');
    expect(seasonalThemeFor('auto', at(11, 1, 0))).toBe('christmas');
    expect(seasonalThemeFor('auto', at(12, 26, 23))).toBe('christmas');
    expect(seasonalThemeFor('auto', at(12, 27, 0))).toBe('none');
    expect(seasonalThemeFor('auto', at(1, 1))).toBe('none');
    expect(seasonalThemeFor('auto', at(7, 15))).toBe('none');
    // Sem preferência (opções antigas do mundo) vale o automático.
    expect(seasonalThemeFor(undefined, at(10, 13))).toBe('halloween');
  });

  it('escolha fixa vale o ano todo', () => {
    for (const date of [at(1, 1), at(10, 13), at(12, 1)]) {
      expect(seasonalThemeFor('none', date)).toBe('none');
      expect(seasonalThemeFor('christmas', date)).toBe('christmas');
      expect(seasonalThemeFor('halloween', date)).toBe('halloween');
    }
  });
});

import { layoutReception, layoutCafe, layoutRestroom, layoutLounge } from './layout/core';
import { hash32 } from '../../../shared/hash';
import { toyGuard, treeAnchor, seasonalFurniture } from './render/seasonal';

it('keeps parcels at the tree and preserves ordinary plants and paths', () => {
  for (const room of [layoutReception(), layoutLounge(), layoutCafe(), layoutRestroom()]) {
    const before = JSON.stringify(room);
    const anchor = treeAnchor(room);
    if (room.kind === 'reception' || room.kind === 'lounge') {
      expect(anchor?.kind).toBe('plant_tall');
      expect(anchor!.tx - room.rect.x).toBe(room.kind === 'reception' ? 14 : 6);
    } else expect(anchor).toBeUndefined();
    expect(seasonalFurniture('christmas', 'plant_small', room, 1)).toBeNull();
    expect(JSON.stringify(room)).toBe(before);
  }
});

it('reserves one existing corner plant for a toy guard, apart from the tree', () => {
  for (const room of [layoutReception(), layoutLounge(), layoutCafe(), layoutRestroom()]) {
    const guards = room.furniture.filter(f => toyGuard(room, hash32(f.id)));
    expect(guards).toHaveLength(room.kind === 'reception' || room.kind === 'lounge' ? 1 : 0);
    for (const guard of guards) {
      expect(guard.kind).toBe('plant_tall');
      expect(guard.id).not.toBe(treeAnchor(room)?.id);
    }
  }
});
