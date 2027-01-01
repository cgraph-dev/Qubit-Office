import { partsKey } from '../../../../shared/appearance';
import { appearanceFromSeed, type Appearance } from '../../art';
import { Cache } from '../../art/core/cache';

// Keep the public generator copy-safe. Outdoor renderers share immutable
// looks across poses, with a value key so live edits invalidate immediately.
const wardrobe = new Cache<Appearance>(1536);
export function cityAppearance(seed:number, opts:Parameters<typeof appearanceFromSeed>[1]={}) {
  const key = [seed, opts.look, Number(!!opts.sub), partsKey(opts.parts)].join(':');
  return wardrobe.get(key, () => Object.freeze(appearanceFromSeed(seed,opts)));
}
