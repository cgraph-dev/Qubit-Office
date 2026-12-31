import {soundNames} from '../../../../shared/residents';
import {model,sailings} from './harborFleet';
import {soundBoat} from './marinaTraffic';
import {crew} from './outdoorCrew';
import {appearanceFromSeed,characterSprite} from '../../art';
import {groundPitch} from '../../art/town/projection';
import {berths} from './soundPlan';

const scale=1.13;
export const soundFleet=berths.map(({i,side},index)=>{
  const route=sailings[(i+(side>0?1:0))%2?1:6];
  const id='resident/'+soundNames[index];
  return {id,standIn:appearanceFromSeed(8356+index),rider:crew.findIndex(person=>person.id===id),route:{
    ...route,paint:['#d65043','#28a897','#efa338','#245f99','#45a7be','#bf4265','#715199','#eb8b38'][index],
  }};
});

// Apply swell and yaw once, including for follow targets outside the camera.
export function soundPose(index:number,t:number){
  const {i,side}=berths[index];
  const boat=soundBoat(index,t);
  const level=boat.y+Math.sin(t*1.6+i+side);
  const angle=boat.angle+.028*Math.sin(t+i);
  const sloop=soundFleet[index].route.kind==='sloop';
  const [u,v]=model(angle)(sloop?-17:-8,sloop?-5:0,sloop?10:23);
  return {index,boat,level,angle,scale,u,v};
}

export function registerSoundResidents(t:number,active:ReadonlySet<string>,feet:Map<string,{x:number;y:number}>){
  soundFleet.forEach(({id},index)=>{
    if(!active.has(id))return;
    const {boat,level,u,v}=soundPose(index,t);
    feet.set(id,{x:2*(boat.x+scale*u),y:2*(level+scale*v)});
  });
}

export function soundHelm(c:CanvasRenderingContext2D,p:ReturnType<typeof soundPose>,t:number,
    active?:ReadonlySet<string>){
  const {rider,id,standIn}=soundFleet[p.index];
  const x=Math.cos(p.angle),y=Math.sin(p.angle);
  const dir=Math.abs(x)<.55?(y>0?'down':'up'):(x>0?'right':'left');
  return {canvas:p.boat.canvas,paint(){
    const appearance=!active||active.has(id)?crew[rider].appearance:standIn;
    const sprite=characterSprite({appearance,pose:'sit',dir,seated:true,held:'none',frame:Math.floor(t*8)});
    c.save();
    c.translate(p.u,p.v);
    c.scale(.55,.55/groundPitch);
    c.imageSmoothingEnabled=false;
    c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
    c.restore();
  }};
}
