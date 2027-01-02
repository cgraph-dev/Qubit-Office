import { isSeated, SEAT_DROP } from '../../art/character/render';
import type { Pose } from '../../art/api';
import { contactTime } from '../../audio/spells';
import { ribbonWhip } from '../../art/town/gesture';
import { reactionFx } from './wetPixels';

// A bench visit can switch to reading, drinking or chatting without
// standing up. Retain the seat even when a reaction replaces that pose.
export function streetSeat(step:{pose:Pose;seated?:boolean}|undefined){
  return !!step && isSeated(step.pose,step.seated);
}

// Age starts at contact, independent of the pedestrian's stride or idle clock.
// The cached sulk sprites already carry the tears and wiping hand.
export function streetReaction(age:number,magic:boolean){
  if(!(age>=0 && age<(magic ? .37 : .94)))return;
  const frame=magic ? Number(age<.17) : Number(age>=.18 && age<.64);
  return {pose:'sulk' as const,frame,impact:magic?undefined:age};
}

type Point={x:number;y:number};

// Sample the first frame at or after contact as well. A slow frame
// can straddle contact while the recipient is still crossing a street.
export type StreetAim=Point & {onBench?:boolean; landed?:boolean};
export function trackSpell(point:StreetAim,x:number,y:number,seated:boolean,age:number,still:boolean){
  if(point.landed)return;
  point.x=x;
  point.y=y;
  point.onBench=seated;
  point.landed=still || age>=contactTime;
}

// Aim at the incoming shoulder. Both effects use the same head drop.
// All offsets are sprite pixels, so unproject the vertical offset once.
export function shoulder(x:number,y:number,fromX:number,seated:boolean,pitch:number){
  return {x:x+(fromX<x?-10:10),y:y-(15-(seated?SEAT_DROP:0))/pitch};
}

// Paint the ribbon at the receiver's depth, just behind their sprite.
// The generic ground strike would otherwise cover the face a second time.
export function streetRibbon(c:CanvasRenderingContext2D,from:Point,x:number,y:number,
  seated:boolean,pitch:number,age:number,color:string){
  const hit=shoulder(x,y,from.x,seated,pitch);
  ribbonWhip(c,from,{x:hit.x,y:hit.y+16/pitch},pitch,age,false,color,false);
}

// Called inside the pedestrian's transform, before any nearer occluders.
// Offset the small burst toward the incoming ribbon, clear of the face.
export function streetImpact(c:CanvasRenderingContext2D,x:number,y:number,fromX:number,
  age:number|undefined,seated:boolean){
  if(age===undefined||age>=.32)return;
  const hit=shoulder(x,y,fromX,seated,1);
  reactionFx(c,'impact',hit.x,hit.y,age,.32,.28);
}
