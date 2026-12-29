import { grid } from '../../art/town/worldStyle';
type C = CanvasRenderingContext2D;

// Two fixed-size light maps, independent of camera scale and weather.
// The bright footprint lies just beyond the pole, with a much softer penumbra.
const pools = new Map<boolean, HTMLCanvasElement>();
function footprint(path:boolean) {
  let tile=pools.get(path);
  if(tile)return tile;
  tile=document.createElement('canvas');
  tile.width=144;
  tile.height=88;
  const g=tile.getContext('2d')!;
  g.translate(72,44);
  g.scale(1,.6);
  const falloff=g.createRadialGradient(0,-6,0,0,0,72);
  falloff.addColorStop(0,path?'#fff5cfce':'#fff0afdf');
  falloff.addColorStop(.21,path?'#ffe6ad99':'#ffce77a6');
  falloff.addColorStop(.56,path?'#edb57341':'#ff9b414a');
  falloff.addColorStop(1,'#ff994400');
  g.fillStyle=falloff;
  g.fillRect(-72,-74,144,148);
  pools.set(path,tile);
  return tile;
}

// Plan coordinates. Reflections are split across paving seams and attenuate
// with distance. Motion changes the highlights, never the light's position.
export function lampPool(c:C,x:number,y:number,path:boolean,wet:boolean,t:number,detail:boolean) {
  const size=path?21:32;
  c.save();
  c.translate(x,y);
  c.globalCompositeOperation='screen';
  c.globalAlpha*=wet?.76:.61;
  c.drawImage(footprint(path),-size,-size*.52,size*2,size*1.22);
  if(detail){
    const power=c.globalAlpha;
    const phase=x*.37+y*.23;
    const rows=wet?15:4;
    for(let i=0;i<rows;i++){
      const fade=1-i/rows;
      const ripple=Math.sin(phase+i*5.2+t*(wet?2.3:.55));
      const span=(path?3:4)*(.6+fade+.38*ripple);
      c.fillStyle=i%3===0?'#fffbe6':'#ffce77';
      c.globalAlpha=power*fade*(wet?.94:.38)*(.84+.16*ripple);
      const dy=3+i*(path?.86:1.24);
      const row=Math.floor((y+dy)/grid.tile);
      const joint=(y+dy)-row*grid.tile;
      if(joint>grid.tile-grid.edge)continue;
      const start=Math.round(ripple*(1+i*.11)-span/2);
      const period=2*grid.tile;
      const seam=Math.ceil((x+start+row*grid.tile)/period)*period-row*grid.tile-x;
      const height=Math.min(i%4===0?1:.56,grid.tile-grid.edge-joint);
      const first=Math.min(span,seam-start-grid.edge);
      if(first>0)c.fillRect(start,dy,first,height);
      if(start+span>seam)c.fillRect(seam,dy,start+span-seam,height);
    }
  }
  c.restore();
}
