import {reactionFx,type Effect} from './wetPixels';
// Grids are anchored at the paws so the same sprite can travel between scenes.
export const familiars = [
  ['','#000000'],
  ['Miso','#faac54'],
  ['Lumi','#70e7ef'],
  ['Pip','#bc9aff'],
  ['Kiwi','#96da6c'],
  ['Ember','#f67959'],
  ['Echo','#9385e8'],
  ['Mochi','#ffc0ce'],
  ['Bolt','#54d9fb'],
  ['Basil','#96d885'],
  ['Coral','#ff8876'],
  ['Flint','#53d2bc'],
  ['Honey','#ffcf54'],
  ['Frost','#5b78ac'],
  ['Bamboo','#f6eddb'],
  ['Bandit','#afa9bd'],
  ['Maple','#e5a56e'],
] as const;

export type Facing = 'left'|'right'|'up'|'down';

// One follower per scene. Integrate in seconds so turns take the same time at
// low frame rates. Vertical travel keeps the previous side to avoid zigzags.
export function companionMotion(){
  let side=-1, position=-1, last=-Infinity, pet=0;
  return (id:number,dir:Facing,walking:boolean,now:number,still:boolean)=>{
    const dt=now-last;
    const reset=id!==pet || dt<0 || dt>.45;
    if(dir==='left')side=1;
    else if(dir==='right'||reset)side=-1;
    position=reset||still ? side : position+Math.sign(side-position)*Math.min(Math.abs(side-position),dt*6);
    last=now;
    pet=id;
    const turn=Math.cos(position*Math.PI/2);
    return {
      x:Math.round((walking?20:18)*Math.sin(position*Math.PI/2)),
      y:Math.round(17*turn)+(walking&&dir==='up'?4:0),
      left:side>0,
    };
  };
}

const shade=['','#b25b3c','#379ebf','#7754ab','#529552','#ad3742','#5a47a0','#cd729a','#36749c','#399376','#c94770','#346785','#b76a31','#354368','#48425b','#645979','#965544'];
const ink='#201d38',cream='#fff0ce',shine='#edffff',pink='#ff8d8a';
// Keep the cast behind the pet and offset from its eyes, even on a turn.
const affinities = [
  'explosion','sparkle','lightning','sparkle','heal','explosion','lightning',
  'sparkle','lightning','heal','bubbles','lightning','sparkle','ice','heal','impact','heal',
] as const satisfies readonly Effect[];

export function familiar(c:CanvasRenderingContext2D,id:number,x:number,y:number,time:number,still:boolean,castAge=Infinity,walking=false,left=false){
  if(!id||!familiars[id])return;
  const a=familiars[id][1], dark=shade[id];
  const phase=still?0:time*6+id;
  const pulse=!still&&castAge>=0&&castAge<.54?Math.sin(Math.PI*castAge/.54):0;
  const wing=id===3||id===6||id===11, flying=wing||id===12||id===2||id===8||id===10;
  const hop=id===7||id===9||id===4;
  const stride=still||!walking?0:Math.sin(time*14);
  const lift=flying?5+Math.round(2*Math.sin(phase)):hop?Math.round(5*Math.max(0,stride)):Math.round(Math.abs(stride));
  const rect=(color:string,u:number,v:number,w:number,h:number)=>{
    c.fillStyle=color;c.fillRect(u,v,w,h);
  };
  const box=(color:string,u:number,v:number,w:number,h:number)=>{
    rect(ink,u+1,v,w-2,h);rect(ink,u,v+1,w,h-2);
    rect(color,u+1,v+1,w-2,h-2);
  };
  c.save();
  c.translate(Math.round(x),Math.round(y));
  if(left)c.scale(-1,1);
  const radius=7-Math.round((lift+4*pulse)/3);
  rect('#10143540',-radius,-2,radius*2,3);
  rect('#10143545',-radius+2,-1,radius*2-4,1);
  c.translate(0,-lift-Math.round(4*pulse));
  if(pulse>0){
    const effect=affinities[id];
    reactionFx(c,effect,-7,flying?-6:-2,castAge,.54,effect==='bubbles'?.46:.82);
  }
  if(id===1||id===5){
    const swish=Math.round(2*Math.sin(phase)),w=id===5?7:4;
    box(dark,-10,-6,9,5);box(a,-9-Math.floor(w/2),-10+swish,w,8-swish);
    rect(cream,-8-Math.floor(w/2),-9+swish,w-2,2);
  }
  if(id===15||id===11){
    for(let i=0;i<5;i++){
      const v=-5-i+Math.round(Math.sin(phase-i*.4)*2);
      box(id===15&&i%2?ink:a,-7-i*2,v,5,5);
      if(id===11&&i===4){
        rect('#f97644',-14,v-3,3,5);rect('#ffec87',-13,v-2,1,3);
      }
    }
  }
  if(id===12){
    for(const s of [-1,1]){
      const v=-15+Math.round(Math.sin(phase*3)*3);
      box('#87cdef',s*8-3,v,6,9);
      rect(shine,s*8-1,v+1,2,4);
    }
  }
  if(wing){
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      for(let j=0;j<4;j++){
        const v=-10+Math.round(j*(Math.sin(phase*2)*2-1));
        rect(ink,4+j*2,v,3,8-j);
        rect(j===3?cream:dark,4+j*2,v+1,2,6-j);
        rect(a,4+j*2,v+1,2,2);
      }
      c.restore();
    }
  }
  if(id===13){
    for(const s of [-1,1])box(dark,s*5-2,-8+Math.round(s*Math.sin(phase)),5,6);
  }
  if(!flying){
    box(dark,-5,-9,10,8);
    rect(cream,-3,-6,6,4);
    for(const s of [-1,1])box(id===13?"#f5ae45":id===5||id===14?dark:cream,s*(hop?4:3)-2,-4-(s*stride>.4&&!hop?2:0),5,4);
  }else if(id===10||id===2){
    for(let j=-2;j<=2;j++){
      const drift=still?0:Math.round(Math.sin(phase+j));
      rect(dark,j*2-1,-7,2,4);
      rect(j%2?a:cream,j*2+drift-1,-5,2,3+(j%2===0?2:0));
    }
  }else if(id===8){
    box(dark,-5,-8,10,6);
    for(const u of [-4,2]){
      rect(a,u,-3,2,4+Math.round(Math.sin(phase*3)));
      rect(shine,u,-3,1,2);
    }
  }else{
    box(a,-5,-9,10,9);rect(cream,-3,-6,6,4);
    for(const u of [-3,1])rect('#ffbb50',u,-2,2,2);
  }
  if(!still&&!walking&&Math.sin(phase*.5)>.5)c.translate(0,-1);
  if(id===12){
    rect(ink,-4,-5,8,2);
    for(const s of [-1,1]){
      rect(ink,s*3,-18,1,4);rect(a,s*3-1,-19,3,2);
    }
  }else if(id===11||id===16){
    for(const s of [-1,1]){
      const base=s*4;
      rect(ink,base-1,-20,3,7);
      rect(id===11?cream:dark,base,-20,1,6);
      if(id===16){
        rect(dark,base+(s<0?-3:0),-18,4,2);
        rect(dark,base+s*3,-20,1,3);
        box(a,s*7-2,-15,5,4);
      }
    }
  }else if(id===14||id===15){
    for(const s of [-1,1])box(ink,s*5-3,-18,6,6);
  }else if(id===7){
    const twitch=Math.sin(phase)>.85?2:0;
    box(cream,-6,-22+twitch,5,11);box(cream,1,-22,5,11);
    rect(a,-4,-20+twitch,2,6);rect(a,2,-20,2,6);
  }else if(id===1||id===5||wing){
    for(const s of [-1,1]){
      const u=s*5;
      box(id===5?ink:a,u-2,-18,5,7);
      rect(pink,u-1,-16,2,4);
    }
  }else if(id===4){
    rect(ink,-1,-18,2,5);box('#61b574',0,-20,7,5);rect(cream,2,-19,2,1);
  }else if(id===8){
    rect(ink,-1,-18,2,5);box(pink,-2,-20,4,4);
    for(const u of [-9,6])box(dark,u,-13,4,7);
  }
  box(dark,-7,-15,14,11);
  const fur=id===7?cream:a;
  rect(fur,-6,-14,12,8);rect(fur,-4,-15,8,2);rect(ink,-4,-16,8,1);
  rect(shine,-4,-14,4,1);
  if(id===8)box(ink,-6,-13,12,7);
  if(id===1||id===5||id===7)rect(cream,-4,-8,8,3);
  if(id===1)for(const u of [-2,0,2])rect(dark,u,-14,1,2);
  if(id===10)for(const u of [-5,0,4])rect(cream,u,-13,2,1);
  if(id===15)rect(ink,-6,-12,12,4);
  if(id===11)for(const u of [-2,1])rect('#ffd369',u,-15,1,3);
  if(id===13||id===14||id===15||id===16){
    rect(cream,-3,-9,6,4);
    for(const s of [-1,1]){
      if(id===13||id===14)box(id===13?cream:ink,s*3-3,-13,6,6);
      else rect(cream,s*4-1,-14,2,1);
    }
  }
  // Ear rims, directional fur and a shaded muzzle keep the same paw anchor
  // on the card, during movement and in the character preview.
  rect(dark,5,-13,1,7);rect(dark,3,-7,2,2);
  rect(shine,-5,-13,1,2);
  if(id===1||id===5||id===15){
    for(const s of [-1,1]){
      rect(cream,s*6-1,-7,3,1);rect(ink,s*7,-6,2,1);
    }
  }
  if(id===8||id===2||id===10){
    rect(shine,-2,-13,3,1);
    rect(ink,-3,-5,6,2);rect(a,-2,-5,4,1);
  }else if(!flying){
    rect(ink,-5,-5,10,2);rect('#db6254',-4,-5,8,1);
    rect('#a85b33',0,-5,3,3);rect('#ffd768',0,-5,2,2);rect(shine,0,-5,1,1);
  }
  if(!still && (flying||walking)){
    for(let i=0;i<2;i++){
      const drift=(time*1.1+i*.5)%1;
      const u=-8-Math.round(drift*7),v=-2-Math.round(drift*(flying?11:4));
      rect(flying?a:'#eac599',u,v,2,1);
      if(flying)rect(shine,u,v-1,1,2);
    }
  }
  const blink=!still&&(time+id*.43)%3.1<.12;
  for(const s of [-1,1]){
    const u=s*(id===9?4:3)-1,v=id===9?-16:-11;
    if(id===9)box(a,u-2,v-2,6,7);
    if(id===3)box(cream,u-2,v-2,6,7);
    rect(id===8?a:id===14||id===15?'#b8e4ff':ink,u,v+(blink?2:0),2,blink?1:3);
    if(!blink)rect(shine,u,v,1,1);
    if(id!==8)rect(pink,u,-8,2,1);
  }
  if(id===13){
    rect('#ef8a3c',-2,-9,4,2);rect('#ffd255',-1,-7,2,1);
  }else if(id===9)rect(ink,-3,-10,6,1);
  else if(id!==8)rect(id===3?'#ffc44f':ink,-1,-8,2,id===3?3:1);
  c.restore();
}
