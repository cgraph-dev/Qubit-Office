import { reactionFx } from './wetPixels';

// Age starts at contact, independent of the pedestrian's stride or idle clock.
// The cached sulk sprites already carry the tears and wiping hand.
export function streetReaction(age:number,magic:boolean){
  if(!(age>=0 && age<(magic ? .37 : .94)))return;
  const frame=magic ? Number(age<.17) : Number(age>=.18 && age<.64);
  return {pose:'sulk' as const,frame,impact:magic?undefined:age};
}

// Called inside the pedestrian's transform, before any nearer occluders.
// Offset the small burst toward the incoming ribbon, clear of the face.
export function streetImpact(c:CanvasRenderingContext2D,x:number,y:number,fromX:number,
  age:number|undefined,seated:boolean){
  if(age===undefined||age>=.32)return;
  reactionFx(c,'impact',x+(fromX<x?-10:10),y-(seated?11:15),age,.32,.28);
}
