import { mulberry32 } from '../../../../shared/hash';

export function ridgeTrail(c:CanvasRenderingContext2D,trail:Path2D,paths:readonly (readonly number[])[]){
  c.save();
  c.lineJoin=c.lineCap='round';
  c.save();c.translate(1,2);c.lineWidth=24;c.strokeStyle='#1f342948';c.stroke(trail);c.restore();
  for(const [width,color] of [[23,'#665234'],[21,'#c89a5f'],[19,'#f1cb85'],[16,'#d5a467'],[11,'#dfb374']] as const){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(trail);
  }
  const grain=mulberry32(1728);
  for(const path of paths){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const length=Math.hypot(dx,dy);
      for(let d=0;d<length;d+=1.3){
        const off=(grain()-.5)*17;
        c.fillStyle=grain()<.52?'#fff5cd73':'#84543150';
        c.fillRect(x+(dx*d-dy*off)/length,y+(dy*d+dx*off)/length,.7+grain()*1.7,.7);
      }
    }
  }
  c.restore();
}
