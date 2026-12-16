import * as fx from '../../vendor/portal';

const definitions = {
  portal: ['arcane/portal','portal.open','door'],
  rain: ['weather/rain','weather.rain','sky'],
  snow: ['weather/snow','weather.snow','sky'],
  leaves: ['weather/falling-leaves','weather.leaves','sky'],
  fireflies: ['weather/fireflies','weather.fireflies','sky'],
  bat: ['critters/bat','dungeon.enter','wildlife'],
  butterfly: ['critters/butterfly','garden.visit','wildlife'],
  slime: ['critters/slime','cave.enter','wildlife'],
  fish: ['critters/fish-school','water.fish','wildlife'],
  strike: ['impacts/hit-spark','encounter.strike','contact'],
  guard: ['impacts/shield-block','encounter.guard','contact'],
  potion: ['holy/heal','encounter.potion','contact'],
} as const;
export type Clip = keyof typeof definitions;
export const clips = Object.keys(definitions) as Clip[];

// Procedural clips allocate one cell. Packed sheets must also fit the
// decoded texture budget before an image or canvas is allocated.
export function validSheet(cell: readonly number[], grid: readonly number[], frames: number, fps: number, pivot: readonly number[]) {
  if (cell.length !== 2 || grid.length !== 2 || pivot.length !== 2 ||
      ![...cell,...grid,frames,fps].every(v => Number.isSafeInteger(v) && v > 0) ||
      !pivot.every((v,i)=>Number.isFinite(v) && v>=0 && v<=cell[i])) return false;
  const w = cell[0]*grid[0], h = cell[1]*grid[1];
  return w<=4096 && h<=4096 && w*h<=4194304 && frames<=grid[0]*grid[1] && fps<=60;
}
export function describeClip(name: Clip) {
  if (!Object.hasOwn(definitions,name)) return;
  const {size,origin,duration,loop} = fx[name].meta;
  const fps = loop ? 15 : 30;
  const frames = Math.round(duration*fps);
  if (!validSheet(size,[1,1],1,fps,origin) || !Number.isSafeInteger(frames) || frames<1 || frames>600) return;
  const [file,trigger,layer] = definitions[name];
  return {
    name, source: 'https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/'+file+'.js',
    author: name==='portal' ? 'Patch and Hugo Duprez' : 'Patch', license:'MIT',
    credit:'client/public/assets/city-notices.txt', size, pivot:origin, frames, fps, loop,
    trigger, layer, blend:'source-over', intensity:layer==='sky' ? name==='rain' ? .62 : .8 : 1,
    quiet:loop ? 'still' : 'omit',
  };
}
export const manifest = new Map(clips.map(name => [name,describeClip(name)]));
