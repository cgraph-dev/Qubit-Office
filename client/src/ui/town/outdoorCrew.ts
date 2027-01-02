import {roomSprite} from './roomImpact';
import { appearanceFromSeed, characterSprite, type Dir, type Pose } from '../../art';
import { regulars, residents, residentLook, outdoorNames } from '../../../../shared/residents';
import { groundPitch } from '../../art/town/projection';

// The same permanent recruitment order supplies the artwork and hit targets.
// Like court visitors, these residents disappear on hiring and in replay.
export const crew = outdoorNames.map(name=>{
  const index=regulars.findIndex(([key])=>key===name);
  const {seed,look}=residentLook(residents.length+index);
  return {id:'resident/'+name,appearance:appearanceFromSeed(seed,{look})};
});
export function crewSprite(c:CanvasRenderingContext2D,index:number,pose:Pose,dir:Dir,t:number){
  const sprite=characterSprite({appearance:crew[index].appearance,pose,dir,
    seated:pose==='sit',held:'none',frame:Math.floor(t*8)});
  c.imageSmoothingEnabled=false;
  roomSprite(c,crew[index].id,sprite,0,0,pose==='sit');
}

export {skiAt,skiPose,fishingSpot} from './bayMotion';
import {skiPose,fishingSpot} from './bayMotion';
export function waterCrew(t:number){
  const {riderX:x,riderY:y}=skiPose(t);
  return [{x,y},fishingSpot].map(({x,y},i)=>({id:crew[6+i].id,x:x*2,y:y*2}));
}
export function seatedResident(c:CanvasRenderingContext2D,index:number,x:number,y:number,t:number,dir:Dir){
  c.save();
  c.translate(x,y);
  c.scale(.55,.55/groundPitch);
  crewSprite(c,index,'sit',dir,t);
  c.restore();
}
