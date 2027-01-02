import { spellCue, spellSeconds } from '../../audio/spells';
import type { appearanceFromSeed } from '../../art';
import { castHand, gearEffect, visitorLoadout, type gearBag } from './gear';
import type { UiContext } from '../context';
import type { CityActions } from '../../world/api';

export function cityActions(bag:ReturnType<typeof gearBag>,look:ReturnType<typeof appearanceFromSeed>,ctx:UiContext,plume?:boolean):CityActions {
  const wear=visitorLoadout();
  let item=bag.selected();
  let cast=item, dx=0, dy=0;
  const refresh=()=>{item=bag.selected()};
  return {
    gear(slot,quiet){
      if(slot<0)bag.show(look,quiet,refresh,plume);
      else if(bag.recall(slot))refresh();
      else return false;
      return true;
    },
    get duration(){return cast.index ? spellSeconds : .54},
    get equippedMagic(){return item.index!==0},
    get magic(){return cast.index!==0},
    play(x,y){
      // Keep the cast and its cooldown paired if gear changes mid-flight.
      cast=item;dx=x;dy=y;
      ctx.citySound?.(spellCue(cast.index));
    },
    draw(c,x,y,age,still){
      gearEffect(c,cast.index,cast.color,{x:0,y:0},{x,y},1,age,still);
    },
    wear(c,now,still,age,dir,walking){
      wear(c,item,dir,walking,now/1000,still,age,age>=this.duration,plume);
      castHand(c,cast.index,cast.color,dx,dy,age,still);
    },
  };
}
