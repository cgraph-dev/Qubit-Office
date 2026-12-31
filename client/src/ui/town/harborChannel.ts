// Plan units. Both bridge piers stand outside the two navigation lanes.
// The crown of the elevated crossing is free of piles and low lamps.
export const fairway={axis:908,approach:780,north:848,south:958,clearance:58};
export const highDecks=[
  {x:432,half:10,cycle:false},
  {x:856,half:21,cycle:true},
] as const;

const length=fairway.south-fairway.north;
function bow(v:number){
  return 7*4*v*(length-v)/(length*length);
}
export function paintHighDecks(c:CanvasRenderingContext2D){
  const {north}=fairway;
  for(const {x,half,cycle} of highDecks){
    c.save();
    c.translate(x,north);

    const rect=(u:number,v:number,w:number,h:number,color:string)=>{
      c.fillStyle=color;c.fillRect(u,v,w,h);
    };
    const shade=c.createLinearGradient(-half-14,0,half+8,0);
    shade.addColorStop(0,'#12396000');shade.addColorStop(.28,'#0b234a89');
    shade.addColorStop(1,'#0b234a00');
    c.fillStyle=shade;c.fillRect(-half-14,0,2*half+22,length);
    rect(-half,-2,2*half,length+4,'#1c3551');
    for(let i=0;i<length;i+=4){
      rect(1-half,i,2*half-2,3.8,i%8?'#ba7848':'#d2955e');
      rect(1-half,i,2*half-2,.65,'#efbf83');
    }
    if(cycle){
      rect(-3,0,6,length,'#294462');
      for(let y=2;y<length;y+=8)rect(-1,y,2,4,'#ffe6ac');
    }
    for(const side of [-1,1]){
      const u=side*half;
      for(const v of [0,length]){
        rect(u-5,v-5,10,12,'#23304a');rect(u-4,v-4,8,8,'#718ca0');
        rect(u-4,v-4,8,2,'#fff0c1');
      }
      // A steel bowstring truss on each outside edge. Hangers follow
      // the same parabola as the rail, and leave the traffic deck clear.
      const offset=(v:number)=>u+side*bow(v);
      rect(u-1.6,0,3.2,length,'#183452');
      rect(u-.6,0,1.2,length,'#f8cea1');
      for(let i=1;i<8;i++){
        const v=length*i/8;
        rect(u,v-1,offset(v)-u,2,'#30445b');
        rect(u,v-.6,offset(v)-u,.65,'#95dce1');
      }
      c.beginPath();c.moveTo(u,0);c.quadraticCurveTo(u+14*side,length/2,u,length);
      c.strokeStyle='#122943';c.lineWidth=3.6;c.stroke();
      c.strokeStyle='#6ebcce';c.lineWidth=1.6;c.stroke();
      for(const i of [1,3,5,7]){
        const v=length*i/8;
        rect(offset(v)-1.5,v-1.6,3,3.2,'#152c49');
        rect(offset(v)-.85,v-1,1.7,2,'#ffe09b');
      }
      for(const v of [0,length]){
        rect(u-2,v-3,4,5,'#162a47');
        rect(u-1,v-2,2,3,v?'#ff785f':'#65ffda');
      }
    }
    c.restore();
  }
}

// Keep the reflections on the channel side of each abutment. The phase
// follows the city clock, so panning across the bridge never restarts it.
export function channelLights(c:CanvasRenderingContext2D,t:number,night:number){
  if(night<.02)return;
  c.save();
  c.globalCompositeOperation='screen';
  for(const {x,half} of highDecks)for(const side of [-1,1]){
    for(const i of [1,3,5,7]){
      const v=length*i/8,u=x+side*(half+bow(v)),y=fairway.north+v;
      const light=c.createRadialGradient(u,y,0,u,y,9);
      light.addColorStop(0,'#ffeac5');light.addColorStop(1,'#ffb55400');
      c.globalAlpha=night*.8;c.fillStyle=light;c.fillRect(u-9,y-9,18,18);
      c.fillStyle='#ffdc96';
      for(let j=0;j<5;j++){
        const wave=Math.sin(t*3+i+u+j*1.6);
        c.globalAlpha=night*(5-j)*.08;
        c.fillRect(u+side*(5+wave)-1.4,y+2*j+2,2.8+wave,.8);
      }
    }
    for(const y of [fairway.north,fairway.south]){
      const u=x+side*half;
      const tint=y===fairway.north?'#56ffdf':'#ff7450';
      const glow=c.createRadialGradient(u,y,0,u,y,14);
      glow.addColorStop(0,tint);glow.addColorStop(1,tint+'00');
      c.globalAlpha=night*.72;c.fillStyle=glow;
      c.fillRect(u-14,y-14,28,28);
      c.fillStyle='#fffbdb';c.globalAlpha=night;c.fillRect(u-1,y-2,2,3);
      c.fillStyle=tint;
      for(let i=0;i<8;i++){
        const phase=t*2.7+u+i*1.6;
        c.globalAlpha=night*(.5+.18*Math.sin(phase))*(1-i/8);
        const v=y+(y===fairway.north?1:-1)*(8+2*i);
        const reach=2+Math.cos(phase);
        c.fillRect(u+side*(7+i*.45+Math.sin(phase))-reach/2,v,reach,.85);
      }
    }
  }
  c.restore();
}
