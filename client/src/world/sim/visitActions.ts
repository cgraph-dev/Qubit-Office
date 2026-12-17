import type { HeldItem, Pose } from '../../art/api';
import type { Step } from './steps';

type Beat = [Pose, HeldItem?];
const phone: Beat = ['read', 'phone'], notes: Beat = ['read', 'papers'];
const book: Beat = ['read', 'book'], sip: Beat = ['drink', 'water'];
const coffee: Beat = ['drink', 'coffee'], play: Beat = ['game', 'controller'];
const watch: Beat = ['wait', 'popcorn'];

// Each sequence runs under a single seat reservation. Durations are split
// across beats so the last reaction never extends an outing's budget.
const programs = [
  ['tickets checkin gate flight platform train runway bags clock', phone, ['wait'], phone],
  ['garden water pasture aviary orchard lanterns flowers trees fish gems gallery globe model', book, phone, ['wait']],
  ['piano mixer sound data monitor tools trade chart', notes, ['use'], phone],
  ['vault gold crates produce cargo trucks guard brief supply archive office files', phone, notes, ['wait']],
  ['clinic firstaid rescue beds', notes, sip, ['wait']],
  ['suite bunks', ['sit'], ['sleep'], ['stretch']],
  ['camp picnic kiln dining booth coffee bar cake drinks bakery', coffee, ['wait'], coffee],
  ['shrine candles', ['wait'], book, ['wait']],
  ['vanity', ['groom','comb'], phone, ['groom','lipstick']],
  ['sport lanes surf boats', ['stretch'], sip, ['raise_hand']],
  ['stage curtain film screen', watch, ['wait'], ['cheer']],
  ['games play', play, ['cheer'], play],
  ['velvet', phone, ['raise_hand'], ['wait']],
] satisfies [string, Beat, Beat, Beat][];

const beats = new Map<string, Beat[]>();
for (const [names, ...actions] of programs)
  for (const key of names.split(' ')) beats.set(key, actions);

export function visitActions(key: string, ms: number, seated: boolean): Step[] {
  const actions = beats.get(key);
  if (!actions) return [{ t: 'act', pose: seated ? 'sit' : 'wait', ms }];
  return actions.map(([pose, held], i) => ({
    t: 'act', pose, held: held ?? 'none', seated, ms: ms * [0.35, 0.5, 0.15][i],
  }));
}
