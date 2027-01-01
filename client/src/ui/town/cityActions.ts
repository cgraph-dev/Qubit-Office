import { spellCue, spellSeconds } from '../../audio/spells';
import { familiar } from './familiars';
import { gearEffect, handheld, type gearBag } from './gear';
import type { UiContext } from '../context';
import type { CityActions } from '../../world/api';

export function cityActions(item:ReturnType<ReturnType<typeof gearBag>['selected']>,ctx:UiContext):CityActions {
  const {pet,index,color}=item;
  return {
    duration:index ? spellSeconds : .54,
    play:()=>ctx.citySound?.(spellCue(index)),
    draw(c,x,y,age,still){
      gearEffect(c,index,color,{x:0,y:0},{x,y},1,age,still);
    },
    wear(c,now,still,age){
      familiar(c,pet,-17,0,now/1000,still,age);
      if(age>=spellSeconds && index){
        c.save();c.translate(8,-13);c.rotate(.55);
        handheld(c,index,color);c.restore();
      }
    },
  };
}
