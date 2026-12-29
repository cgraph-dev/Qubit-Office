import { groundTransition } from '../../art/town/surfaces';
import { turf } from '../../art/town/horticulture';
import { headlandNorth, eastLimit } from './stadiumPlan';

// Both caches need identical world-space pattern and lighting origins.
export function airportMeadow(c:CanvasRenderingContext2D){
  turf(c,2280,-headlandNorth,eastLimit-2280,1704+headlandNorth);
}

export function sandShoulder(c:CanvasRenderingContext2D,bank:Path2D){
  c.save();
  c.strokeStyle=groundTransition(c,'meadow','sand',23);
  for(const width of [38,22,10]){
    c.lineWidth=width;c.globalAlpha=.24;c.stroke(bank);
  }
  c.restore();
}
