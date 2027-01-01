import type { PixelBuf } from '../core/pixbuf';
import { mix, type Ramp } from '../core/color';

// Fourteen columns from ear to ear. First profile is crown height, second
// is the fringe hem. Keep the saved IDs, but give each cut its own outline.
const cuts:Record<string,string[]> = {
  short:['64332111222346/88765556677888','65433322211235/88666776655578','54321112234556/88777766666688','65322233222136/88765445567788'],
  bob:['53221111111235/99777777777799','64321111122346/98876544556789','54322211112345/98766556677899','64221122112246/98877655667789'],
  wavy:['53211012211235/98766566787689','54321121012345/98787665456789','53211210121235/98767676767689','54211233211245/98876555667889'],
  long:['54321112222346/98765445677789','53221111112235/98777777777789','53211211211235/98766544556789','54322111122345/98765566556789'],
  curly:['43112012101134/98776677867689','52101210121025/98677767776789','41210121102124/98787676767879','53101233210135/98675666565789'],
  spiky:['64032103210346/88876656766788','63023023023036/88676767676788','64130120210346/88786556568788','63120244202136/88876555567888'],
  bun:['65432100123456/88766556677788','54321000012345/88777777777788','52101222210125/88676544657688','64321100112346/88766544566788'],
  pigtails:['41012333321014/88777766777788','53221111112235/88765677656788','42110222201124/88767676767688','32112344321123/88765444456788'],
  ponytail:['65210011222346/88765445677788','54322111122345/88777766555588','53211100111235/88776555667788','64211233211246/88766544566788'],
  side_part:['65443221110135/88777766554478','53101112233456/87655566777788','64322110112345/88777655667788','54211123432246/88765555667788'],
};
export function coiffure(b:PixelBuf,name:string,n:number,x:number,y:number,h: Ramp,side:boolean,back:boolean,bounce:boolean){
  const cut=cuts[name]?.[n-1];
  if(!cut)return;
  const [top,hem]=cut.split('/');
  const sheen=mix(h.hi,'#e1ddff',.24);
  for(let i=0;i<14;i++){
    const u=side?Math.min(13,i+2):back?13-i:i;
    const edge=Number(top[u]);
    const length=back?13-Math.floor(Math.abs(6-i)/4):side&&i>=7?i<10?9:13:Number(hem[u]);
    for(let j=edge;j<=length;j++){
      const cord=(u+Math.floor((length-j)/(n===3?2:4)))%5;
      const col=j===length?h.dd:j===edge?h.lt:j===length-1||cord===0?h.dk:
        j===edge+2&&cord<4&&i<10?sheen:cord===1?h.lt:h.base;
      const dye=n===1&&u===4||n===2&&j>=length-1||n===3&&cord===2&&j<5||n===4&&u>7;
      b.set(x+i,y+j,dye?mix(col,h.hi,.53):col);
    }
  }
  // Face-framing sections taper separately from the crown. The rear
  // silhouette and gathering point follow the direction of the head.
  const length:Record<string,number[]>={bob:[14,16,12,15],long:[20,18,21,19],
    wavy:[15,19,17,14],curly:[11,14,12,16],pigtails:[18,15,12,20],ponytail:[17,20,14,19]};
  const end=length[name]?.[n-1];
  if(!end)return;
  const tied=name==='pigtails'||name==='ponytail';
  for(const sign of side||name==='ponytail'?[1]:[-1,1]){
    for(let j=6;j<=end;j++){
      const swing=(name==='wavy'||name==='curly')?Math.round(Math.sin(j*1.1)):0;
      const curve=tied?2+(j>12&&bounce?1:0):0;
      const u=x+(sign<0?0:13)+sign*(swing+curve);
      const tip=end-j;
      b.set(u,y+j,tip?h.base:h.dk);
      if(tip>0)b.set(u+sign,y+j,h.dd);
      if(tip>2)b.set(u-sign,y+j,j%5===1?sheen:h.lt);
      if(tied&&j===7)b.rect(u-1,y+j,3,1,'#e5ac59');
    }
  }
}

// Draw from the nose outwards, mirrored for the two eyes. Brows and
// lower lashes occupy different rows from the pupils and catchlights.
const eyes:Record<string,string[]>={
  soft:['.bb.','..dd','whi.','.ic.'],
  sharp:['...b','bdd.','widh','.c..'],
  round:['.bb.','.dd.','whid','wicd'],
  sleepy:['bb..','....','dddb','.ic.'],
  bold:['bbb.','dddd','whid','.cid'],
};
const brows=['.bb.','..bb','bbb.','b..b','.bbb','bb..','b.b.','bbbb'];
export function irisArt(b:PixelBuf,name:string,n:number,x:number,y:number,dir:number,iris:string,hair:Ramp,skin:Ramp){
  const rows=eyes[name];
  if(!rows)return;
  const light=mix(iris,['#fcdd9e','#b3ffa6','#aeceff','#fbace1','#7dfbe7','#fea264','#cb92ff','#a2ec5c'][n-1],.52);
  const palette:Record<string,string>={b:hair.dk,d:mix(iris,'#100e28',.76),i:iris,c:light,h:'#fffaf3',w:mix(skin.hi,'#ffffff',.86)};
  for(let j=0;j<4;j++){
    const row=j===0?brows[n-1]:rows[j];
    for(let i=0;i<4;i++){
      const ch=row[i];
      if(ch!=='.')b.set(x+dir*(i-1),y+j-2,palette[ch]);
    }
  }
  if(n===2||n===6)b.set(x+2*dir,y-1,palette.d);
  if(n===3||n===7)b.set(x-dir,y+1,light);
  if(n===4||n===8)b.set(x+2*dir,y+1,hair.dk);
  if(n>4)b.set(x+dir,y,light);
  if(name!=='sleepy'){
    b.set(x,y,palette.d);
    b.set(x-dir,y,palette.h);
    b.set(x,y+1,light);
  }
}

// One light pass per cached pose, never a readback from the city canvas.
export function modelLight(b:PixelBuf){
  const {data,w,h}=b;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=4*(y*w+x);
    if(!data[i+3])continue;
    const top=!data[i-4*w+3],left=!data[i-1];
    if(top||left){
      const amount=top ? .23 : .14;
      data[i]+=(255-data[i])*amount;
      data[i+1]+=(236-data[i+1])*amount;
      data[i+2]+=(207-data[i+2])*amount;
    }else if(!data[i+7]||!data[i+4*w+3]){
      data[i]*=.74;data[i+1]*=.8;data[i+2]=data[i+2]*.9+7;
    }
  }
}

// Small fitted patterns. Each mark is a local seam, pocket or clasp, rather
// than a rectangle covering the torso. The jacket keeps its opening clear.
const panels=[
  ['Aa....','.Aa...','..Aa..','...Aa.','....Aa'],
  ['......','aaaaaa','......','hhhhhh','......'],
  ['......','hh..hh','da..da','dd..dd','......'],
  ['..aa..','.ahha.','ahddha','.ahha.','..aa..'],
  ['a....a','a....a','aa..aa','.ahha.','..dd..'],
  ['..hh..','..da..','..hh..','..da..','..hh..'],
  ['......','.ahha.','ahddha','ah..ha','dd..dd'],
  ['a....a','.a..a.','..hh..','.d..d.','d....d'],
];
const trims=[
 'ddggdd','a....a','hd..hd','aaaaaa','aahhaa','da..ad','dhdhdh',
 '.aghga','hdahda','ghddhg','gh..hg','adggda','dghhgd','haggah',
];
export function seams(b:PixelBuf,name:string,n:number,x:number,y:number,cloth:Ramp,accent:Ramp,back:boolean){
  if(!n)return;
  const pal={A:accent.lt,a:accent.base,h:accent.hi,d:cloth.dd,g:'#ffc666'};
  b.stamp(panels[n-1],x+1,y+1,pal);
  if(name==='hoodie'){
    b.rect(x,y,2,2,cloth.lt);b.rect(x+6,y,2,2,cloth.dk);
    if(!back)for(const i of [2,5])b.set(x+i,y+2,pal.g);
  }else if(name==='jacket'){
    b.rect(x+3,y+1,1,5,cloth.dd);
    b.set(x+4,y+2,back?cloth.dk:pal.g);
    for(const i of [0,7])b.rect(x+i,y+1,1,4,cloth.dk);
  }else if(name==='sweater'){
    for(let i=0;i<8;i+=2)b.set(x+i,y+5,cloth.dd);
  }else if(name==='polo'){
    b.stamp(['hh..hh','.ahha.','..gg..'],x+1,y,pal);
  }else if(name==='tshirt'){
    b.rect(x+2,y,4,1,cloth.dk);b.set(x+6,y+4,accent.lt);
  }
}
export function waistDetail(b:PixelBuf,name:string,n:number,x:number,y:number,p:Ramp,a:Ramp){
  const pal={d:p.dd,h:p.hi,g:'#ffcf76',a:a.base};
  b.stamp([trims[n-1]],x+1,y,pal);
  if(name==='skirt'){
    for(let i=0;i<10;i++)b.set(x+i-1,y+2,i%3===0?p.dd:i%3===1?p.lt:p.base);
    if(n%2===0)b.rect(x-1,y+3,10,1,a.dk);
  }else if(name==='shorts'){
    for(const i of [0,5])b.rect(x+i,y+2,3,1,n%2?p.hi:a.dk);
  }else{
    for(const i of [0,7])b.rect(x+i,y+1,1,3,n%2?p.lt:p.dk);
  }
  if([3,6,9,11].includes(n))for(const i of [-1,7])b.stamp(['hh','dg','dd'],x+i,y+1,pal);
}
const soles=['hhh','ada','dhd','gaa','aha','hag','gdd','aga'];
export function sneaker(b:PixelBuf,n:number,x:number,y:number,w:number,p:Ramp,trim:string){
  const pal={h:p.hi,a:trim,d:p.dd,g:'#ffcc7b'};
  b.stamp([soles[n-1]],x,y+1,pal);
  if(n%2===0)b.set(x+w-1,y-1,p.dk);
  if(n>=5)b.rect(x,y-1,w-1,1,n===6?p.hi:trim);
}
