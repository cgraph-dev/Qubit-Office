import { cityScale } from './cityScale';
import { TILE } from '../api';

export const grid = {
  tile: TILE / cityScale.plan, textureScale: 1 / cityScale.plan,
  ink: '#292439', shadow: '#24233740', edge: 1 / cityScale.plan,
  walkStep: 4, curb: 4, crossing: 10,
} as const;

type Edge = 'bond'|'curb'|'verge'|'shore';
const neighbors = {
  bond:['bond','curb','verge','shore'], curb:['bond','curb','verge'],
  verge:['bond','curb','verge','shore'], shore:['bond','verge','shore'],
} as const;
function surface<T extends string>(texture:T, base:string, edge:Edge, priority:number, detail:string, seed=227) {
  return { texture, base, edge, priority, detail, seed, scale:grid.textureScale, neighbors:neighbors[edge] };
}
export const materials = {
  urban:surface('sidewalk','#ccc9bb','bond',3,'running bond'),
  plaza:surface('marble','#f3dfb9','bond',4,'ashlar'),
  commercial:surface('tile_white','#ded2bc','bond',4,'ceramic'),
  residential:surface('wood','#d89d72','bond',4,'deck boards'),
  industrial:surface('concrete','#aebac1','bond',4,'aggregate'),
  asphalt:surface('street','#333e59','curb',6,'aggregate'),
  sidewalk:surface('sidewalk','#ccc9bb','bond',3,'running bond'),
  curb:surface('stone','#c8af90','curb',5,'bevel'),
  grass:surface('meadow','#80b654','verge',1,'wildflowers'),
  park:surface('meadow','#80b654','verge',1,'tufts',419),
  garden:surface('sidewalk','#bfab79','bond',3,'garden pavers'),
  waterfront:surface('wood','#8bbcc2','shore',3,'pier boards'),
  beach:surface('sand','#f3cb7c','shore',1,'shells',419),
  forest:surface('forest','#276441','verge',1,'needles',811),
  snow:surface('snow','#c8e4f5','verge',2,'ice shelves',1962),
  ridge:surface('rock','#69716f','verge',1,'scree',983),
  theatre:surface('marble','#c49398','bond',4,'veins'),
  crystal:surface('marble','#b2a1c8','bond',4,'veins'),
};
export const terrainMaterials = {
  meadow: materials.grass, forest: materials.forest, sand: materials.beach, rock: materials.ridge,
};
