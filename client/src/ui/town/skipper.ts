import {roomSprite} from './roomImpact';
import {appearanceFromSeed,characterSprite} from '../../art';
import {groundPitch} from '../../art/town/projection';
import {crew} from './outdoorCrew';

export function skipper(name:string,seed:number){
  const id='resident/'+name;
  return {id,rider:crew.findIndex(person=>person.id===id),standIn:appearanceFromSeed(seed)};
}

// Keep people upright in the projected world, even as the deck rotates.
export function paintSkipper(c:CanvasRenderingContext2D,person:ReturnType<typeof skipper>,
  active:ReadonlySet<string>|undefined,angle:number,u:number,v:number,t:number,size=.55){
  const x=Math.cos(angle),y=Math.sin(angle);
  const dir=Math.abs(x)<.55?(y>0?'down':'up'):(x>0?'right':'left');
  const {id,rider,standIn}=person;
  const appearance=!active||active.has(id)?crew[rider].appearance:standIn;
  const sprite=characterSprite({appearance,pose:'sit',dir,seated:true,held:'none',frame:Math.floor(t*8)});
  c.save();
  c.translate(u,v);
  c.scale(size,size/groundPitch);
  c.imageSmoothingEnabled=false;
  if(!active||active.has(id))roomSprite(c,id,sprite,0,0,true);
  else c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
  c.restore();
}
