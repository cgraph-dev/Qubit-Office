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
  c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
}

export function skiAt(t:number){
  const phase=t*.43;
  return {x:592+50*Math.sin(phase),y:831+10*Math.cos(phase),heading:Math.cos(phase)};
}
// The hull compresses through a turn, the rider stays upright. Project
// the saddle through the same bob and roll for the camera and hit box.
export function skiPose(t:number){
  const {x,y,heading}=skiAt(t);
  const beam=.48+.52*Math.abs(heading);
  const roll=-.07+Math.sin(t*7)*.055;
  const level=y+Math.sin(t*9);
  const seat=-3*heading/beam;
  return {x,y,level,heading,beam,roll,
    riderX:x+beam*(seat*Math.cos(roll)+5*Math.sin(roll)),
    riderY:level+seat*Math.sin(roll)-5*Math.cos(roll)};
}
export const fishingSpot={x:1746,y:866};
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
