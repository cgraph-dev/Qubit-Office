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
// The same locks pass behind the jaw when facing the camera and over the
// shoulders when facing away. Lengths are measured from the head anchor.
const lengths:Record<string,number[]> = {
  bob:[14,16,12,15],long:[20,18,21,19],wavy:[15,19,17,14],curly:[11,14,12,16],
  pigtails:[18,15,12,20],ponytail:[17,20,14,19],
};
const rolls=[
  ['..hhha..','.haddda.','haahhadd','dadddaaa','.daaaad.','..gggg..'],
  ['.hha.','haadd','dhhad','adadd','.ddd.','.ggg.'],
  ['..hhaa.','.haaddd','hadhhaa','dahdadd','.daaadd','..gggg.'],
  ['.hh.','haad','dhad','.dd.','.gg.'],
];

export function coiffure(b:PixelBuf,name:string,n:number,x:number,y:number,h:Ramp,
  side:boolean,back:boolean,sway:number,layer:'front'|'back',covered:boolean){
  const cut=cuts[name]?.[n-1];
  if(!cut)return;
  const end=lengths[name]?.[n-1];
  const tied=name==='pigtails'||name==='ponytail';
  const paintLocks=end && (back ? layer==='front' : layer==='back');
  if(layer==='back'&&!paintLocks)return;
  const flowing=name==='wavy'||name==='curly';
  const sheen=mix(h.hi,'#e1ddff',.24);
  const tone=mix(h.base,['#ffce87','#7ee1ea','#e6bbff','#ff997b'][n-1],.58);
  const shadow=mix(h.dd,'#17132c',.48);
  const colors=[shadow,h.dk,h.base,h.lt,sheen];
  const tips=colors.map(c=>mix(c,tone,.74));
  const dyed=(u:number,j:number,length:number,cord:number)=>
    n===1?u===4||u===5&&j<5:n===2?j>=length-1:n===3?cord===2&&j<6:u>7;

  if(layer==='front'){
    const [top,hem]=cut.split('/');
    for(let i=0;i<14;i++){
      const u=side?Math.min(13,i+2):back?13-i:i;
      const edge=covered?5:side&&i>10?Number(top[i]):Number(top[u]);
      const length=back?13-Math.floor(Math.abs(6-i)/4):side&&i>=7?i<10?9:13:Number(hem[u]);
      for(let j=edge;j<=length;j++){
        const cord=(u+Math.floor((length-j)/(n===3?2:4)))%5;
        const shade=j===length?0:j===edge?3:j===length-1||cord===0?1:
          j===edge+2&&cord<4&&i<10?4:cord===1?3:2;
        b.set(x+i,y+j,(dyed(u,j,length,cord)?tips:colors)[shade]);
      }
    }
    // A knot needs to sit above the crown, otherwise its band disappears.
    if(name==='bun'&&!covered){
      const roll=rolls[n-1];
      const centers=n===4&&!side?[3,11]:[side?13:back?7:[5,7,9,7][n-1]];
      for(const center of centers)b.stamp(roll,x+center-Math.floor(roll[0].length/2),
        Math.max(1,y+(side?2:back?1:-1)),{a:h.base,d:shadow,h:sheen,g:tone});
    }
  }
  if(!paintLocks)return;
  if(!tied){
    for(let j=6;j<=end;j++){
      const curl=flowing?Math.round(Math.sin((j-6)*(name==='curly'?1.5:.76))):0;
      const drift=Math.round(sway*(j-6)/(end-6));
      const inset=Math.max(0,8-j,end===j?2:j===end-1?1:0);
      const left=(side?9:-1)+curl+drift+inset;
      const right=14+(side?1:0)+(name==='curly'?-curl:curl)+drift-inset;
      for(let i=left;i<=right;i++){
        const u=i-left;
        const strand=(u+Math.floor((j+curl)/4))%4;
        const hem=end-(n===1?Math.floor(Math.abs(i-(side?12:7))/3):n===2?u%2:n===3?(u+2)%3:Math.floor(u/5));
        if(j>hem)continue;
        const shade=i===left||i===right||j===hem?0:j===hem-1||strand===0?1:
          (j===9+u%2||flowing&&j===14)&&strand===2?4:strand===1?3:2;
        b.set(x+i,y+j,(dyed(i,j,hem,strand)?tips:colors)[shade]);
      }
    }
    return;
  }
  const single=name==='ponytail';
  const roots=side?[12]:single?[back?7:n===2||n===4?1:12]:[1,12];
  for(const root of roots){
    const sign=root<7?-1:1;
    const start=covered?7:[5,8,4,6][n-1];
    for(let j=start;j<=end;j++){
      const progress=(j-start)/(end-start);
      const lift=Math.min(2,j-start);
      const braid=n===4&&j>start+2&&j%4<2?-sign:0;
      const bend=back&&single?0:sign*(lift-(progress>.76?1:0));
      const u=x+root+bend+Math.round(sway*progress)+braid;
      const width=j===end?0:j===start||j===end-1||n===4||progress>.72?1:2;
      for(let k=-width;k<=width;k++){
        const shade=k===width||j===end?0:k===-width?1:k===-1?3:2;
        b.set(u+k,y+j,(dyed(root,j,end,k+2)?tips:colors)[shade]);
      }
      if(j===start+1||n===4&&j===end-2){
        b.rect(u-width,y+j,width*2+1,1,'#c67a43');
        b.set(u-1,y+j,'#ffe7a2');
      }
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
export function irisArt(b:PixelBuf,name:string,n:number,x:number,y:number,dir:number,iris:string,hair:Ramp,skin:Ramp,state: "open"|"closed"|"happy"|"half",profile:boolean){
  const rows=eyes[name];
  if(!rows)return;
  const light=mix(iris,['#fcdd9e','#b3ffa6','#aeceff','#fbace1','#7dfbe7','#fea264','#cb92ff','#a2ec5c'][n-1],.23);
  const palette:Record<string,string>={b:hair.dk,d:mix(iris,'#100e28',.76),i:iris,c:light,h:'#fffaf3',w:mix(skin.lt,'#f1e7db',.54)};
  // Start with bare skin so open spaces in a lash pattern stay open.
  for(let j=0;j<4;j++){
    if(j>=1)for(let i=0;i<4;i++)b.set(x+dir*(i-1),y+j-2,skin.base);
    // The brow stays attached to the face while the eyelid moves.
    const row=j===0?brows[n-1]:state==='open'?rows[j]:'....';
    for(let i=0;i<4;i++){
      const ch=row[i];
      if(ch!=='.')b.set(x+dir*(i-1),y+j-2,palette[ch]);
    }
  }
  if(state!=='open'){
    const ink=mix(hair.dd,'#211929',.72);
    const outer=x+dir;
    if(state==='half'){
      b.rect(x-1,y,3,1,ink);
      b.set(x,y+1,iris);
    }else{
      b.set(x-dir,y+1,ink);
      b.set(x,y+(state==='happy'?0:1),ink);
      b.set(outer,y+1,ink);
    }
    if(name==='bold'||name==='sharp')b.set(outer+dir,y,ink);
    return;
  }
  if(!profile&&(name==='sharp'||name==='bold'))b.set(x+dir*3,y-1,palette.d);
  if(name==='round')b.set(x+dir,y+1,light);
  if(name==='soft')b.set(x+dir*2,y+1,skin.lt);
  if(n===2||n===6)b.set(x+2*dir,y-1,palette.d);
  if(n===3||n===7)b.set(x-dir,y+1,light);
  if(n===4||n===8)b.set(x+2*dir,y+1,hair.dk);
  if(n>4)b.set(x+dir,y,light);
  if(name!=='sleepy'){
    b.set(x,y,palette.d);
    b.set(x-dir,y,palette.h);
    b.set(x,y+1,iris);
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

// Eight columns across the chest. A garment owns the entire cloth panel,
// including the negative space around lapels and the back of the collar.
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
const collars:Record<string,string[]>={
  jacket:['hld..dlh','.hadgah.','..ldal..','...db...','...dg...','...dd...'],
  hoodie:['lddaaddm','dlh..hmd','..g..g..','..llll..','.lmbbmd.','.dddddd.'],
  sweater:['.lddddmm','..lmm...','........','........','........','mdmdmdmd'],
  polo:['.hhddhh.','..adbA..','...dg...','...db...'],
  tshirt:['..mddm..','...mm...'],
};
const backs:Record<string,string[]>={
  jacket:['.lddddm.','llmmmmmm','.d....d.'],
  hoodie:['.mmmmmm.','.lddddm.','..lbbm..','...dm...'],
  sweater:['.mdmdmd.'],
  polo:['.aaaaaa.','..mmmm..'],
  tshirt:['..mmmm..'],
};
const trims=[
 'ddggdd','a....a','hd..hd','aaaaaa','aahhaa','da..ad','dhdhdh',
 '.aghga','hdahda','ghddhg','gh..hg','adggda','dghhgd','haggah',
];
export function seams(b:PixelBuf,name:string,n:number,x:number,y:number,cloth:Ramp,accent:Ramp,view:'up'|'down'|'side'){
  const side=view==='side',back=view==='up';
  const w=side?7:8;
  const pal={A:accent.lt,a:accent.base,h:accent.hi,d:cloth.dd,g:'#ffc666',
    b:cloth.base,m:cloth.dk,l:cloth.lt};
  b.rect(x,y,w,6,cloth.base);
  b.rect(x,y,1,5,cloth.lt);
  b.rect(x+w-1,y,1,6,cloth.dk);
  b.rect(x,y+5,w,1,cloth.dk);
  const pattern=panels[n-1];
  if(side){
    // Wrap the outside columns around the side seam. Plackets stay at
    // the forward edge and the hood projects behind the shoulder.
    for(let i=0;i<5;i++){
      const row=pattern[i];
      b.stamp([row.slice(0,2)+'...'+row.slice(-2)],x,y+i+1,pal);
    }
    if(name==='hoodie')b.stamp(['.llm','lbmm','.mdd'],x+4,y-1,pal);
    if(name==='jacket')b.stamp(['lh','da','g.','d.','g.'],x,y,pal);
    if(name==='polo')b.stamp(['ahh','.ad','g..'],x,y,pal);
    if(name==='sweater')b.stamp(['mdmdmdm'],x,y+5,pal);
    if(name==='tshirt')b.stamp(['llm','m..'],x,y,pal);
    return;
  }
  // The pocket edition has a plain rear yoke, never rear breast pockets.
  if(back&&n===3)b.stamp(['hhhhhh','mmmmmm'],x+1,y+2,pal);
  else b.stamp(pattern,x+1,y+1,pal);
  b.stamp((back?backs:collars)[name],x,y,pal);
  if(name==='jacket'&&!back){
    b.set(x,y+4,cloth.dd);b.set(x+7,y+4,cloth.dd);
  }
  if(name==='hoodie'&&!back){
    b.set(x+1,y+4,accent.lt);b.set(x+6,y+4,accent.base);
  }
}
// One belt and one construction per edition. The outside seam wraps onto
// the hip. No stripe crosses the gap between the legs during a stride.
const pockets=[
 ['ll..mm','md..md'],['a....a','a....a'],['hh..hh','dg..dg'],
 ['.l..m.','mm..mm'],['ah..ha','.a..a.'],['ld..ld','gg..gg'],
 ['md..md','ld..ld'],['aA..Aa','mm..mm'],['ha..ha','ad..ad'],
 ['dg..dg','ld..ld'],['g....g','da..ad'],['.a..a.','ah..ha'],
 ['hl..hl','mm..mm'],['aA..Aa','gh..hg'],
];
const hems=['ldm','add','dgm','aaa','aah','gdd','ldl','hah','ama','mgh','gdm','dam','hlm','hga'];
export function waistDetail(b:PixelBuf,name:string,n:number,x:number,y:number,p:Ramp,a:Ramp,view:'up'|'down'|'side'){
  const side=view==='side',back=view==='up';
  const pal={d:p.dd,h:p.hi,g:'#ffcf76',a:a.base,A:a.hi,l:p.lt,m:p.dk};
  const width=side?5:8;
  b.rect(x,y,width,1,p.dk);
  const belt=trims[n-1];
  b.stamp([side?belt.slice(-2)+'d'+belt.slice(0,2):back?belt.slice(0,2)+'dd'+belt.slice(-2):belt],x+(side?0:1),y,pal);
  if(name==='skirt'){
    const flare=n%2===0?2:1;
    const edge=x-flare;
    const span=width+flare*2;
    b.rect(x-1,y+1,width+2,2,p.base);
    for(let i=0;i<span;i++){
      const fold=(i+n)%3;
      if(i>=flare&&i<span-flare)b.set(edge+i,y+1,fold===0?p.lt:p.base);
      b.set(edge+i,y+2,fold===0?p.lt:fold===1?p.base:p.dk);
      const hem=hems[n-1][i%3];
      b.set(edge+i,y+3,pal[hem as keyof typeof pal]);
    }
    return;
  }
  const [flap,seam]=pockets[n-1];
  if(side){
    b.stamp([flap.slice(0,2),seam.slice(0,2)],x+2,y+1,pal);
    if(name==='shorts')b.stamp([hems[n-1]],x+1,y+2,pal);
    return;
  }
  for(const right of [false,true]){
    const u=x+(right?5:0);
    const start=right?4:0;
    b.stamp([flap.slice(start,start+2),seam.slice(start,start+2)],u+Number(right),y+1,pal);
    if(name==='shorts'){
      const trim=hems[n-1];
      b.stamp([right?trim.split('').reverse().join(''):trim],u,y+2,pal);
    }
    if(n===3||n===6||n===9||n===11){
      b.stamp(['hl','dg','md'],u+(right?2:-1),y+1,pal);
    }
  }
}
// A half-profile follows the jaw from the outer cheek to the chin.
// Negative offsets tuck the tips under the lip. Leave the mouth readable.
const whiskers = [
  ['....ah','...d..'],['..ahaa','..d...'],['...haa','..ad..','..d...'],
  ['.h..aa','.adha.'],['....ha','....d.'],['..h.aa','..aad.'],
  ['.hhaaa','.d....'],['...haa','...a..','...d..'],['..g.aa','..dah.'],['h..haa','dad...']
];
const jaws=['012221','012233','001234','122222','000123','012321','123332','011111','122343','012344'];
export function whiskerArt(b:PixelBuf,name:string,n:number,x:number,y:number,h:Ramp,skin:Ramp,profile:boolean){
  const pal={a:h.base,d:h.dd,h:h.lt,g:'#ffd379'};
  // Project the same half-jaw and moustache onto the visible cheek.
  // The sideburn is adjacent to the ear, the chin follows the lower lip.
  if(profile){
    if(name==='mustache'||name==='goatee'){
      whiskers[n-1].forEach((row,j)=>{
        for(let i=0;i<6;i++){
          const key=row[i];
          if(key!=='.')b.set(x+6-i,y+12+j,pal[key as keyof typeof pal]);
        }
      });
      if(name==='mustache')return;
    }
    const stubble=mix(skin.base,h.dk,.55);
    for(let i=name==='goatee'?3:0;i<6;i++){
      const depth=Number(jaws[n-1][i]);
      const u=x+7-i;
      if(name==='stubble'){
        for(let j=0;j<=Math.min(2,depth);j++){
          if((i+j+n)%3)b.set(u,y+12+j,stubble);
        }
        continue;
      }
      const top=name==='goatee'||i===5?14:i===0?11:12;
      const bottom=13+depth;
      for(let j=top;j<=bottom;j++){
        b.set(u,y+j,j===bottom?h.dd:i===0?h.dk:(i+j+n)%4===0?h.lt:h.base);
      }
      if(n===9&&i===4)b.set(u,y+15,pal.g);
    }
    return;
  }
  for(const sign of [-1,1]){
    const at=(i:number)=>x+(sign<0?i:13-i);
    if(name==='mustache'||name==='goatee'){
      whiskers[n-1].forEach((row,j)=>{
        for(let i=0;i<6;i++)if(row[i]!=='.')b.set(at(i+1),y+12+j,pal[row[i] as keyof typeof pal]);
      });
      if(name==='mustache')continue;
    }
    for(let i=0;i<6;i++){
      const depth=Number(jaws[n-1][i]);
      if(name==='goatee'&&i<3)continue;
      if(name==='stubble'){
        for(let j=0;j<=Math.min(2,depth);j++){
          if(i===5&&j===1)continue;
          if((i+j+n)%3!==0)b.set(at(i+1),y+12+j,mix(skin.base,h.dk,.36+.11*(j+(n%2))));
        }
        continue;
      }
      const top=name==='goatee'?14:i===5?14:12;
      const bottom=13+depth;
      for(let j=top;j<=bottom;j++){
        b.set(at(i+1),y+j,j===bottom?h.dd:(i+j+n)%4===0?h.lt:sign<0?h.base:h.dk);
      }
      if(n===9&&i===4)b.set(at(5),y+15,pal.g);
    }
  }
}

// One drawing per cheek, read from temple to nose. The third row is
// inset at the jaw. Reserve the central four columns for speech.
const cheekMarks:Record<string,string[]> = {
  freckles:['a.d./.a../..d.', 'd..h/.a../....', '.a.d/d.h./..a.', 'a.h./.d.a/...h',
    'd.a./.h.d/..a.', 'h..a/.d../..h.', '.d.h/a.a./...d', 'a.da/.h../..ah'],
  blush:['.ha./.aa./....','aa../.ah./...a','..ha/.aa./..a.', '.hha/.aaa/....',
    'a.a./.a.a/....','ha../.aha/..a.','..ah/.haa/....','ahha/.aa./..a.'],
  paint:['haa./.da./..d.', 'aahh/.aad/....', 'a.a./.a.a/..h.', 'aaad/.hh./..d.',
    '.ha./.ahd/..a.', 'h.a./.ha./..ha','aa.h/.ada/...h','hada/.hah/..d.'],
  scar:['...h/..a./.d..','ha../.d../..a.','..h./.ad./..d.', '...a/.ddh/..a.',
    'd..h/.aa./..d.', 'ah../.da./..ah', '.h.h/.dad/..a.', 'h..a/.hd./..dh'],
  star:['..h./.hah/..d.', '.h../hah./.d..','...h/..ha/...h', '.h.h/.aha/..h.',
    'h.h./.hah/..a.', 'ah../hah./.ha.', '.h.a/.ahh/..h.', 'a.ha/.hhh/..a.'],
};
export function cheekArt(b:PixelBuf,name:string,n:number,x:number,y:number,side:boolean,skin:Ramp){
  const tone=['#a93649','#dc6346','#734052','#ffbd56','#bc3676','#ff844a','#6342b4','#fcba61'][n-1];
  const natural=name==='freckles'||name==='blush'||name==='scar';
  const base=name==='freckles'?mix(skin.dd,'#51282b',.5):name==='blush'?mix('#e75158',tone,.28):tone;
  const pal={a:mix(skin.base,base,natural?.59:.88),h:mix(natural?skin.lt:tone,'#fff7cd',natural?.35:.76),
    d:mix(natural?skin.dd:tone,'#482338',.52)};
  const rows=cheekMarks[name][n-1].split('/');
  for(const sign of side?[1]:n===2||n===6?[-1]:n===3||n===7?[1]:[-1,1]){
    rows.forEach((row,j)=>{
      for(let i=0;i<4;i++){
        const key=row[i];
        if(key==='.'||(!side&&i<j))continue;
        const u=side?7-i:sign<0?1+i:12-i;
        b.set(x+u,y+12+j,pal[key as keyof typeof pal]);
      }
    });
  }
}
// Continuous side profiles rather than applying a flat stripe to every shoe.
const uppers:Record<string,string[]> = {
  boot:['.ddd.','.aha.','.bdb.','hbbbd','dggdd'],
  runner:['.....','....a','..hba','.habd','aaadd'],
  sneaker:['.....','...bb','..hah','hbbba','hhhhh'],
  skate:['.....','..bb.','.habb','bbbba','adada'],
  loafer:['.....','.....','..gg.','hbbbd','ddd.d']
};
// The camera sees the tongue from the front and a heel tab from behind.
const toes:Record<string,string[]>={
  boot:['.ddd','.hba','.agd','hbbd','ddgd'],
  runner:['....','..a.','.hab','ahbd','aadd'],
  sneaker:['....','.bbd','.hah','hbba','hhhh'],
  skate:['....','....','.abd','bhha','adad'],
  loafer:['....','....','..g.','hbbd','dd.d'],
};
const heels:Record<string,string[]>={
  boot:['.ddd','.bab','.bad','dbbd','dddd'],
  runner:['....','..a.','.hah','dbba','aadd'],
  sneaker:['....','.bbd','.dad','hbbh','hhhh'],
  skate:['....','....','.ddd','abba','adad'],
  loafer:['....','....','....','dbbd','dd.d'],
};
const details=[
  ['..h.','.a..'],['.aa.','a...'],['...h','..aa'],['.gg.','.g..'],
  ['..a.','ah..'],['.g..','..ga'],['.ha.','a..h'],['...a','ah.a'],
];
export function shoeProfile(b:PixelBuf,kind:string,n:number,x:number,y:number,p:Ramp,trim:string,
  reverse:boolean,view:'down'|'side'|'up'){
  const pal={d:p.dd,h:p.hi,b:p.base,g:'#ffcb71',a:trim};
  const profile=(view==='side'?uppers:view==='up'?heels:toes)[kind];
  const w=profile[0].length;
  const at=(i:number)=>reverse?x+w-1-i:x+i;
  for(let j=0;j<5;j++)for(let i=0;i<w;i++){
    const ch=profile[j][i];
    if(ch!=='.')b.set(at(i),y+j-3,pal[ch as keyof typeof pal]);
  }
  // The accent runs along the vamp, leaving tread and the heel intact.
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const ch=details[n-1][j][i];
    const column=i+w-4;
    // Leave the buckle visible. The rear gets a narrow pull tab instead
    // of carrying the lace pattern through to the heel.
    if(profile[j+2][column]==='g'||view==='up')continue;
    if(ch!=='.')b.set(at(column),y+j-1,pal[ch as keyof typeof pal]);
  }
  if(view==='up'){
    b.set(at(2),y,trim);
    if(kind!=='loafer')b.set(at(2),y-1,p.dk);
  }
}

// Two-pixel fabric strips run along the posed shoulder-to-wrist path.
// The same pattern is sampled at the seam in the flat gallery piece.
const sleeves=[
  ['ad','ha','bd','bd','ad'], ['bd','ha','bd','ha','bd'],
  ['gg','bd','dd','ga','dd'], ['ah','da','ah','da','ah'],
  ['ha','aa','ab','ab','da'], ['gd','bd','gd','bd','ga'],
  ['hd','ah','aa','bd','dd'], ['aa','dd','ha','dd','aa'],
];
export function sleeveStitch(b:PixelBuf,n:number,index:number,len:number,x:number,y:number,cloth:Ramp,accent:Ramp){
  if(!n||index>=len)return;
  const row=sleeves[n-1][Math.round(index*4/Math.max(1,len-1))];
  const pal={a:accent.base,h:accent.lt,d:cloth.dd,g:'#ffcf73',b:cloth.base};
  b.stamp([row],x,y,pal);
}

// Fold the design over a seated knee rather than repainting standing legs.
export function lapArt(b:PixelBuf,kind:string,n:number,x:number,y:number,p:Ramp,a:Ramp,side:boolean){
  if(!n)return;
  const pal={d:p.dd,h:p.hi,g:'#ffcf76',a:a.base};
  const width=side?5:8;
  b.stamp([trims[n-1].slice(0,width)],x+(side?0:1),y,pal);
  if(kind==='skirt'){
    b.rect(x-1,y+1,width+2,1,p.dk);
    for(let i=0;i<width;i+=2)b.set(x+i,y+1,n%2?p.lt:a.lt);
  }else if(kind==='shorts'){
    for(const i of side?[0]:[0,5])b.rect(x+i,y+1,3,1,n%2?p.hi:a.lt);
  }else{
    b.set(x,y+1,p.lt);b.set(x+width-1,y+1,n%2?p.dd:a.base);
  }
  if(n===3||n===6||n===9)b.set(x+1,y+1,pal.g);
}
