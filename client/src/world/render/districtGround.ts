import type { Place } from '../layout/grounds';

const districts = {
  beach:'sand', marina:'pier', pool:'pool', island:'pier', port:'pier', prison:'pier',
  zoo:'green', garden:'green', farm:'green', fair:'green', park:'green', forest:'green',
  trailers:'suburb', homes:'suburb', suburb:'suburb', school:'suburb', base:'base',
  court:'green', football:'green', pingpong:'green',
  square:'plaza', cinema:'show', theatre:'show', studio:'show', alley:'neon', cabaret:'neon',
  borough:'brick', vice:'neon', redstreet:'neon', arcade:'neon',
  hospital:'blue', police:'blue', fire:'brick', depot:'base', airport:'ice', station:'base',
  bank:'plaza', exchange:'blue', brokerage:'blue', hall:'plaza', tech:'blue', hotel:'show',
  cafe:'brick', restaurant:'brick', market:'brick', cave:'crystal', castle:'gothic',
  dungeon:'gothic', cemetery:'gothic',
} as const satisfies Record<Place,string>;
const colors = {
  sand:['#e8c58a','#fff2bc'],pier:['#28798d','#84dfdb'],pool:['#5f99ad','#a4f5ef'],
  green:['#628557','#acd472'],suburb:['#76975e','#d1dc7d'],base:['#555e61','#ffbf53'],
  plaza:['#aa9684','#ffdc9a'],show:['#664453','#ffce71'],neon:['#352540','#ff479f'],
  brick:['#855c54','#ffd185'],blue:['#536b80','#74e2ff'],ice:['#bdd4e4','#ffffff'],
  crystal:['#22273d','#7ce9ff'],gothic:['#39344b','#bd8bff'],
};
export function district(place: string) {
  const kind = districts[place as Place] ?? "plaza";
  const grove = kind==='green'||kind==='suburb';
  const road = !['sand','pier','pool','green','gothic','crystal'].includes(kind);
  return {kind,grove,road};
}
export function ground(c:CanvasRenderingContext2D, place:string, x:number,y:number,street:number) {
  const {kind,grove,road}=district(place);
  const [base,accent]=colors[kind];
  const tile=document.createElement('canvas');
  tile.width=tile.height=64;
  const g=tile.getContext('2d')!;
  g.fillStyle=base; g.fillRect(0,0,64,64);
  for(let i=0;i<32;i++){
    const u=(i*17+i*i*5)%64, v=i*13%64;
    g.fillStyle=i%2?'#ffffff19':'#12112c24';
    g.fillRect(u,v,kind==='pier'?10:3,1);
    if(grove)g.fillRect(u+1,v-2,1,2);
  }
  if(!grove && !['sand','pier','ice'].includes(kind)){
    for(let j=0;j<64;j+=16) for(let i=0;i<64;i+=32){
      const offset=(i+j)%32+i;
      g.fillStyle='#100e264f';g.fillRect(i,j,32,1);g.fillRect(offset,j,1,16);
      g.fillStyle='#ffffff22';g.fillRect(i,j+1,32,1);g.fillRect(offset+3,j+4,2,1);
    }
  }
  c.fillStyle=c.createPattern(tile,'repeat')!;
  c.fillRect(x,y,c.canvas.width,c.canvas.height);
  if(grove)return;
  for(let i=x;i<x+c.canvas.width;i+=32){
    if(kind==='pier'||kind==='sand'){
      c.fillStyle='#945d44';c.fillRect(i,street,32,35);
      for(let j=0;j<32;j+=8){
        c.fillStyle='#ca9365';c.fillRect(i+j,street,7,31);
        c.fillStyle='#624238';c.fillRect(i+j+3,street+3,1,1);
      }
      c.fillStyle='#553748';c.fillRect(i,street+27,6,12);
      c.fillStyle='#f0c287';c.fillRect(i,street+26,6,4);
    }else if(!road){
      if(kind==='pool')continue;
      const h=12+Math.abs(i*13)%21;
      c.fillStyle='#17172c';c.beginPath();c.moveTo(i,street+h);c.lineTo(i+13,street);c.lineTo(i+26,street+h);c.fill();
      c.fillStyle=accent;c.fillRect(i+12,street+4,2,6);
    }
  }
}

export function curb(c:CanvasRenderingContext2D,place:string,x:number,street:number,h:number){
  const {kind}=district(place);
  for(const y of [street,street+h-2]){
    for(let i=x;i<x+c.canvas.width;i+=32){
      const color=kind==='neon'&&i%64?'#41ecff':colors[kind][1];
      c.fillStyle=color;c.fillRect(i,y,kind==='neon'?26:8,2);
      if(kind==='show'||kind==='neon'){
        const glow=c.createLinearGradient(i,y-10,i,y+10);
        glow.addColorStop(0,color+'00');glow.addColorStop(.5,color+'70');glow.addColorStop(1,color+'00');
        c.fillStyle=glow;c.fillRect(i,y-10,26,20);
      }
    }
  }
}
