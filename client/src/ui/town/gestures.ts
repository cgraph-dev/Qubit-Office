import type { Dir, HeldItem, Pose } from '../../art/api';

// Times are local to the activity. No timers survive a cancelled visit.
export type Gesture =
  | 'carry'
  | 'turn'
  | 'climb'
  | 'waveBack'
  | 'pass'
  | 'catch'
  | 'jump'
  | 'pat'
  | 'point'
  | 'dance';
const directions: Dir[] = ['down', 'left', 'up', 'right'];
export function gesture(action: Gesture, facing: Dir, phase: number) {
  const p = Math.min(1, Math.max(0, phase));
  const beat = Math.min(7, Math.floor(p * 8));
  let pose: Pose = 'stand',
    dir = facing,
    held: HeldItem = 'none';
  let lift = 0,
    frame = beat % 2,
    step = 0;
  switch (action) {
    case 'carry':
      pose = 'walk';
      held = 'box';
      frame = (beat * 2) % 8;
      break;
    case 'turn':
      dir = directions[(directions.indexOf(facing) + Math.min(2, Math.floor(p * 3))) % 4];
      pose = beat === 3 || beat === 4 ? 'walk' : 'stand';
      break;
    case 'climb':
      pose = 'walk';
      frame = (beat * 2) % 8;
      lift = p === 1 ? 0 : beat % 2;
      break;
    case 'waveBack':
      pose = beat === 0 ? 'talk' : beat < 7 ? 'raise_hand' : 'stand';
      break;
    case 'pass':
    case 'catch':
      pose = (action === 'pass' ? p <= 0.48 : p >= 0.4) ? 'use' : 'talk';
      break;
    case 'jump': {
      const flight = Math.min(1, Math.max(0, (p - 0.15) / 0.7));
      lift = Math.round(44 * flight * (1 - flight));
      pose = lift ? 'cheer' : beat === 0 || beat === 7 ? 'stand' : 'stretch';
      frame = 0;
      break;
    }
    case 'pat':
      pose = beat === 0 || beat === 7 ? 'stand' : 'use';
      frame = (beat >> 1) % 2;
      break;
    case 'point':
      pose = beat < 2 ? 'talk' : beat < 7 ? 'use' : 'stand';
      frame = 1;
      break;
    case 'dance':
      step = Math.round(5 * Math.sin(2 * Math.PI * p));
      lift = Math.round(4 * Math.sin(2 * Math.PI * p) ** 2);
      pose = lift > 2 ? 'stretch' : step ? 'walk' : 'raise_hand';
      frame = pose === 'walk' ? (step > 0 ? 2 : 6) : beat >> 2;
      break;
  }
  return { pose, dir, held, frame, lift, step };
}
