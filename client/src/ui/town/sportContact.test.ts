import { expect, it, vi } from 'vitest';
import type { AgentInfo } from '../../../../shared/types';
import { perform, timeline } from './performances';
import { repertoire } from './repertoire';
import { sportContact } from './sportContact';
import { stops } from './scene';
import { venueSequence } from './venueLife';
import { trailAt } from './fantasyRoute';

const poses = vi.hoisted(() => [] as string[]);
vi.mock('../../art', async (load) => ({
  ...await load<typeof import('../../art')>(),
  drawFloor: vi.fn(),
  drawWallFace: vi.fn(),
  furnitureSprites: () => ({}),
  characterSprite: ({ pose }: { pose: string }) => {
    poses.push(pose);
    return { ax: 0, ay: 0 };
  },
}));
vi.mock('../../art/town/clips', () => ({ impact: vi.fn() }));
vi.mock('./districtWindow', () => ({ districtWindow: () => false }));
vi.mock('./waterfront', () => ({ tide: vi.fn() }));

for (const [site, act] of [
  ['park', 'tennis'], ['park', 'skate'], ['pool', 'training'], ['pool', 'relay'],
  ['arcade', 'bowling'], ['arcade', 'play'], ['arcade', 'duel'],
]) {
  it(site + ' rotates into ' + act + ' and shows a fan without inventing selectable agents', () => {
    const choices = repertoire().filter(c => c[0] === site);
    const c = new Proxy({} as CanvasRenderingContext2D, { get: () => () => {} });
    for (let visit = 0; visit < choices.length * 2; visit++) {
      for (let age = 0; age < 6; age += .05) {
        const { index, elapsed } = venueSequence(age, 6, stops.some(stop => stop === site), choices.length, visit);
        const cue = choices[index];
        const frame = timeline(elapsed);
        if (cue?.[4] !== act || !frame.active || !sportContact(act, frame.progress)?.cheer) continue;
        expect(trailAt(site, act, visit, elapsed, 6, false, false)).toBeUndefined();
        const mark = vi.fn();
        poses.length = 0;
        perform(c, cue, age, elapsed, [{ seed: 2 } as AgentInfo], 13, false, mark);
        expect(poses).toHaveLength(3);
        expect(poses).toContain('cheer');
        expect(mark.mock.calls.map(call => call[0])).toEqual([0]);
        return;
      }
    }
    throw new Error('No contact frame reached for ' + act);
  });
}

it('starts the pin cascade when the ball touches the head pin', () => {
  const hit = .09 + .62 * (147 - 63 - 8 - 5) / 99;
  expect(sportContact('bowling', hit - .001)?.cheer).toBe(false);
  expect(sportContact('bowling', hit)?.age).toBe(0);
});
