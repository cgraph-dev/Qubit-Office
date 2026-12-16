import { caravan } from './campground';
import { jet } from '../../art/town/flight';
import { impact } from '../../art/town/clips';
import { district } from './districtGround';

type C = CanvasRenderingContext2D;

// A strip beyond the rear wall, in world pixels. Never covers the room tags.
export function venueHorizon(c:C,place:string,width:number,t:number){
  const {kind,grove}=district(place);
  c.save();
  c.beginPath();c.rect(0,-120,width,88);c.clip();
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h);
  };
  if(place==='airport'){
    box(0,-102,width,63,'#30364a');
    for(const y of [-100,-43]){
      box(0,y,width,2,'#dde3e9');
      for(let x=10;x<width;x+=26)box(x,y,5,2,(Math.floor(t*5)+x/26)%7<1?'#fffbd9':'#71ceee');
    }
    for(let x=6;x<width;x+=39)box(x,-72,23,3,'#e5e3d8');
    for(let i=0;i<6;i++)box(20,-94+i*9,26,4,'#fffada');
    jet(c,Math.round((t*42+width*.43)%(width+180))-90,-71,0,.68,0,-1,t);
  }else if(place==='trailers'){
    // A looping gravel drive, strings of lanterns and a staggered row of campers.
    box(0,-50,width,18,'#aa8c60');
    for(let i=0;i<width;i+=7)box(i,-48+(i*7)%14,3,1,'#e1c895');
    for(let x=14;x<width-64;x+=126){
      caravan(c,x,-53-((x/126|0)%2)*8,(x/126|0)%2?'#c36143':'#267878');
      box(x+77,-82,3,34,'#564038');
      for(let j=0;j<42;j++){
        const v=-81+Math.sin(j*Math.PI/42)*7;
        box(x+78+j*3,v,3,1,'#413340');
        if(j%5===0)box(x+78+j*3,v+1,3,4,Math.sin(t*2+j)>.5?'#fffbd9':'#ffaf5d');
      }
      for(let i=0;i<4;i++)box(x+88+i*4,-55+Math.sin(t+i)*4,2,2,'#fffcae');
    }
  }else if(place==='base'){
    box(0,-97,width,60,'#4e5748');
    for(let x=10;x<width-80;x+=120){
      box(x,-91,108,2,'#c7c394');
      const phase=t+x*.03;
      const age=phase%3;
      for(let i=0;i<3;i++){
        const sx=x+19+i*21+Math.round(Math.sin(phase)*9);
        const step=Math.round(2*Math.sin(phase*8));
        box(sx-6,-51,14,3,'#20272f88');
        for(const s of [-1,1]){
          box(sx-1+s*3,-58,4,8+step*s,'#242b32');
          box(sx-1+s*6,-66+step*s,3,7,'#99985d');
        }
        box(sx-5,-67,12,11,'#354535');box(sx-4,-66,10,7,'#879461');
        box(sx-4,-74,9,7,'#dc9c65');box(sx-5,-78,11,6,'#42533c');
        box(sx-5,-73,14,2,'#252e29');box(sx+2,-71,1,2,'#352438');
      }
      box(x+95,-72,3,18,'#32383a');
      for(const [d,color] of [[11,'#242731'],[9,'#ffecb9'],[6,'#b64439'],[3,age<.6?'#fff978':'#ffdba2']] as const)
        box(x+96-d,-75-d,d*2,d*2,color);
      if(t && age<.5)impact(c,x+96,-75,age,.32);
    }
  }else if(['pier','sand','pool'].includes(kind)){
    for(let i=0;i<54;i++)box((i*73+t*9)%width,-88+(i*29)%50,6+i%10,1,'#c2fffb88');
    const x=(t*12+width*.55)%(width+70)-35;
    const y=-57+Math.sin(t*2)*2;
    box(x-24,y,48,5,'#233047');box(x-20,y+5,38,3,'#ca5444');
    box(x-12,y-10,23,10,'#fff1c8');box(x-10,y-8,19,4,'#436983');
    box(x-5,y-17,2,7,'#39476b');box(x-45,y+6,25,1,'#efffff');
  }else{
    const dark=kind==='crystal'||kind==='gothic';
    const neon=kind==='neon'||kind==='show';
    const light=dark?'#ac96ff':neon?'#fe66bf':kind==='blue'?'#75e4ff':'#ffce77';
    for(let x=12;x<width;x+=44){
      const h=21+Math.round(11*(1+Math.sin(x*2)));
      if(grove||dark){
        box(x,-56,4,19,'#382e3b');
        for(let i=0;i<7;i++){
          const d=2+i*2;
          box(x-d+Math.sin(t+x)*.4,-45-h+i*h/7,2*d,Math.ceil(h/7),dark?'#262043':i<2?'#689259':'#285745');
          box(x-d,-45-h+i*h/7,d*.65,Math.ceil(h/7),dark?'#54457d':'#48805a');
        }
        box(x+17+5*Math.sin(t+x),-54+9*Math.cos(t+x),2,2,dark?light:'#fff693');
      }else{
        box(x-12,-36-h,42,h,neon?'#291d42':kind==='brick'?'#623940':'#263748');
        box(x-12,-36-h,42,2,light);
        for(let u=0;u<5;u++)for(let v=0;v<h-9;v+=8)
          box(x-8+7*u,-30-h+v,4,4,Math.sin(x+v+u*5+t*.38)>.12?light:'#435576');
      }
    }
  }
  c.restore();
}
