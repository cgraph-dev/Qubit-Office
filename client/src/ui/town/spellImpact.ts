// Indexed by the baked clip name so changes in bag order cannot change a
// spell's material. Only heavy impacts displace the ground.
export const impacts = {
  'zap-hit':'spark','ground-slam':'stone','ice-shatter':'ice','fire-ring':'ember',
  'sword-slash':'steel','heavy-cleave':'stone','double-slash':'steel','spin-slash':'steel',
  'lightning-strike':'spark','earth-spike':'stone',smite:'star',meteor:'ember',
  'plasma-explosion':'spark','dirt-explosion':'stone',implosion:'void','small-explosion':'ember',
  'frost-nova':'ice','mana-burst':'star','dark-explosion':'void','holy-pillar':'star',
  'root-snare':'leaf','feather-burst':'feather',thunderclap:'spark','healing-bloom':'petal',
} as const;

export function impactDebris(c:CanvasRenderingContext2D,name:string,dye:string,age:number,seed:number){
  const kind=impacts[name as keyof typeof impacts];
  if(!kind||age<0||age>=.8)return;
  c.save();
  c.lineWidth=1;
  const opacity=c.globalAlpha;
  const drifting=kind==='leaf'||kind==='petal'||kind==='feather';
  const flash=kind==='steel'||kind==='spark';
  const hue=kind==='leaf'?'#9ae97b':kind==='petal'?'#ff9bce':kind==='ice'?'#93ebff':
    kind==='ember'?'#ff9249':kind==='star'?'#ffde8a':dye;
  for(let i=0;i<12;i++){
    const angle=i*2.4+seed;
    const dx=Math.cos(angle),dy=Math.sin(angle)*.42;
    const distance=10+(i*7)%17;
    const u=age/((flash?.23:.46)+.08*(i%5));
    if(u>=1)continue;
    c.globalAlpha=opacity*Math.min(1,(1-u)*3);
    const reach=distance*(kind==='void'?1-u:1-(1-u)**3);
    const x=dx*reach,y=dy*reach;
    const high=4*u*(1-u)*(8+i%4*4);
    if(kind==='stone'){
      if(i%2===0){
        c.strokeStyle='#352341a8';
        c.beginPath();c.moveTo(0,0);c.lineTo(x*.45+2,y*.55-1);c.lineTo(x,y);c.stroke();
      }
      c.fillStyle='#241f3650';c.fillRect(x,y,3,1);
      c.fillStyle=i%3?'#443650':dye;c.fillRect(x,y-high,3,3);
      c.fillStyle=i%3?dye:'#fff1d2';c.fillRect(x,y-high,2,1);
      continue;
    }
    const px=Math.round(x+(drifting?Math.sin(9*u+i)*4:0));
    const py=Math.round(y-(kind==='ember'?u*28:kind==='void'?0:high));
    c.fillStyle=i%3?hue:dye;
    if(flash){
      c.strokeStyle=c.fillStyle;
      c.beginPath();c.moveTo(px,py);
      if(kind==='spark')c.lineTo(px+dx*3,py+3);
      c.lineTo(px+dx*7,py+dy*8-4);c.stroke();
    }else if(drifting){
      const tilt=Math.sin(8*u+i)>0?1:-1;
      c.fillRect(px-1,py,3,2);
      c.fillRect(px+tilt,py-1,2,kind==='feather'?4:2);
      if(kind==='leaf'){c.fillStyle='#428656';c.fillRect(px-tilt,py+2,1,1)}
    }else if(kind==='star'||kind==='ice'){
      c.fillRect(px,py-3,1,7);c.fillRect(px-2,py,5,1);
      if(kind==='ice')c.fillRect(px-1,py-1,3,3);
    }else{
      c.fillRect(px-1,py-1,3,3);
      if(kind==='ember')c.fillRect(px,py+2,1,3);
    }
    c.fillStyle='#fff7dd';c.fillRect(px,py,1,1);
  }
  c.restore();
}
