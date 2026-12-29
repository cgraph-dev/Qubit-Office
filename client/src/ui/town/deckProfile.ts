import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

// Side-on walkers need one upright sprite plus space for the foot shadow.
// The pathfinder still sees the same four-unit lanes on either side.
export const laneRise=Math.ceil((cityScale.standingHeight+4)/(2*groundPitch));
export const deckRadius=(vertical:boolean)=>vertical?10:Math.ceil(laneRise/cityScale.plan)+6;
