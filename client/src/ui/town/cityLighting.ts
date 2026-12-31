import { sportExposure } from './sportLighting';
import { beachLights } from './southBeach';
import { stadiumLighting, stadiumExposure } from './nationalStadium';
import { lightPublicSigns } from './publicSigns';
import { illuminate } from '../../art/town/facadeLights';
import { fairNeon } from '../../art/town/greenway';
import { serviceLights } from './dispatch';
import { lotLighting } from './lotLighting';
import type { streetLighting } from './nightNetwork';
import { cityLight } from './weather';

type C = CanvasRenderingContext2D;
type Layer = { x?: number; y: number; glow?: (c: C, time: number, night: number) => void };

// Fixtures belong below actors. Apply this pass after actors and before aircraft.
export function cityLighting(lots: Record<string, number[]>, layers: Layer[], streets: ReturnType<typeof streetLighting>) {
  const exposure=sportExposure(lots);
  const luminous = layers.filter(layer => layer.glow);
  return (c: C, mode: Parameters<typeof cityLight>[1], ambient: NonNullable<Parameters<typeof cityLight>[2]>,
          clock: number, incident: Parameters<typeof serviceLights>[3], bypass: boolean, streetMask?: Path2D, cutouts?: Path2D[]) => {
    cityLight(c, mode, ambient, ambient.night>.01 ? exposure(c,stadiumExposure(c)) : undefined);
    const { night } = ambient;
    illuminate(c, clock, night, streetMask);
    if(night>.01){stadiumLighting(c,night);beachLights(c,night);}
    if (streetMask) {
      c.save();
      c.clip(streetMask, 'evenodd');
    }
    lotLighting(c, lots, clock, night);
    if (night > .01) {
      const { a, d, e, f } = c.getTransform();
      for (const layer of luminous) {
        const y = f + layer.y * d;
        if (y < -60*d || y > c.canvas.height + 120*d) continue;
        // Moving craft cull their own horizontal extent at the current time.
        if (layer.x !== undefined) {
          const x = e + layer.x * a;
          if (x < -100*a || x > c.canvas.width + 100*a) continue;
        }
        layer.glow?.(c, clock, night);
      }
    }
    if (cutouts?.length) {
      c.save();
      for (const cutout of cutouts) c.clip(cutout,'evenodd');
    }
    streets(c, night, 'glow');
    if (cutouts?.length) c.restore();
    if (night > .01) serviceLights(c, clock, night, incident, bypass);
    fairNeon(c, clock, night);
    lightPublicSigns(c, clock, night);
    if (streetMask) c.restore();
  };
}
