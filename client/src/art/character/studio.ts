import type { PixelBuf } from '../core/pixbuf';
import { mix, type Ramp } from '../core/color';

// Fourteen columns from ear to ear. First profile is crown height, second
// is the fringe hem. Keep the saved IDs, but give each cut its own outline.
const cuts:Record<string,string[]> = {
  short:['64332111222346/88765556677888','65433322211235/88666776655578','54321112234556/88777766666688','65322233222136/88765445567788'],
  bob:['53221111111235/99777777777799','53211111222345/99766556667789','54322211112345/98766556677899','64221122112246/98877655667789'],
  wavy:['53211012211235/98766566787689','54321121012345/98787665456789','53211210121235/98767676767689','54211233211245/98876555667889'],
  long:['54321112222346/98765445677789','53221111112235/98777777777789','53211211211235/98766544556789','54322111122345/98765566556789'],
  curly:['43112012101134/98776677867689','52101210121025/98677767776789','41210121102124/98787676767879','53101233210135/98675666565789'],
  spiky:['64032103210346/88876656766788','63023023023036/88676767676788','64130120210346/88786556568788','63120244202136/88876555567888'],
  bun:['65432100123456/88766556677788','54321000012345/88777777777788','52101222210125/88676544657688','64321100112346/88766544566788'],
  pigtails:['41012333321014/88777766777788','53221111112235/88765677656788','42110222201124/88767676767688','32112344321123/88765444456788'],
  ponytail:['65210011222346/88765445677788','54322111122345/88777766555588','53211100111235/88776555667788','64211233211246/88766544566788'],
  side_part:['65443221110135/88777766554478','53101112233456/87655566777788','54221111222345/98765455666789','54211123432246/88765555667788'],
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

// Seven columns from temple to centre, mirrored around the neck. Profiles
// run from the ear to the back of the skull. Longer locks hang over this cut.
const napes:Record<string,number[][]>={
  short:[[9,10,11,11,12,12,12],[9,9,10,11,11,11,11],[10,11,11,12,12,13,14],[9,10,11,12,11,12,12]],
  spiky:[[10,12,10,13,11,12,14],[9,11,10,12,11,13,11],[10,11,13,11,12,14,12],[9,10,9,11,10,12,13]],
  side_part:[[10,11,12,13,13,13,13],[9,10,10,11,12,12,12],[10,10,11,12,13,14,14],[9,10,10,11,11,12,11]],
  bun:[[9,10,11,12,12,12,11],[9,9,10,11,12,12,13],[9,10,11,11,12,11,11],[10,11,12,12,11,11,10]],
};
const hairProfiles:Record<string,number[]>={
  short:[9,9,10,11,12,12,11], spiky:[9,10,9,12,11,13,10],
  side_part:[9,9,10,12,13,13,12], bun:[9,9,10,11,12,11,10],
  ponytail:[9,9,10,11,11,10,9], pigtails:[9,10,11,12,11,11,10],
};
const undercut=[9,10,11,12,12,12,12];
const behindEar=[9,9,10,12,13,13,12];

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
    n===1?u===4||u===5&&j<5:n===2?j>=length-1&&(length>=9||u%4===0):n===3?cord===2&&j<6:u>7;

  if(layer==='front'){
    const [top,hem]=cut.split('/');
    const nape=napes[name]?.[n-1]??undercut;
    const profile=hairProfiles[name]??behindEar;
    for(let i=0;i<14;i++){
      const u=side?Math.min(13,i+2):back?13-i:i;
      const edge=covered?5:side&&i>10?Number(top[i]):Number(top[u]);
      const length=back?nape[Math.min(i,13-i)]:side&&i>=7?profile[i-7]:Number(hem[u]);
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
  const roots=side?[12]:single?[back?[7,5,8,6][n-1]:n===2||n===4?1:12]:[1,12];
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
// From the nose towards the temple. The middle column carries a dark
// pupil over the exact chosen iris. Keep the lash attached to the lid and
// leave a skin pixel between the inner corner and the nose on the last row.
const eyes:Record<string,string[][]>={
  soft:[
    ['.bb.','hdw.','.i..'],['.bd.','wdh.','.i..'],['bb..','hdc.','.i..'],['.bbb','wdh.','.i..'],
    ['.bd.','hdb.','.i..'],['.db.','wdh.','.ic.'],['.bb.','hdc.','.ic.'],['bbbd','hdw.','.i..'],
  ],
  sharp:[
    ['.ddb','wdh.','.i..'],['..dd','wdd.','.i..'],['.bdd','hdc.','.i..'],['.dbb','wdc.','.i..'],
    ['.bd.','hdd.','.id.'],['..dd','hdd.','.ic.'],['..db','wdb.','.ic.'],['.ddd','cdd.','.i..'],
  ],
  round:[
    ['.dd.','hdw.','.ic.'],['.dd.','wdh.','.ib.'],['.dd.','wdh.','.i..'],['bdd.','wdh.','.ic.'],
    ['.dd.','hdc.','.ib.'],['.db.','wdh.','.id.'],['.dd.','cdh.','.ic.'],['bddb','hdw.','.ic.'],
  ],
  sleepy:[
    ['....','dddb','.iw.'],['....','wdd.','.ic.'],['....','bdd.','.ib.'],['....','ddbd','.i..'],
    ['.bb.','wdd.','.i..'],['..b.','bdd.','.ic.'],['b...','ddw.','.i..'],['..bb','wdd.','.ic.'],
  ],
  bold:[
    ['dddd','hdd.','.ic.'],['.ddd','hdcd','.id.'],['ddb.','wdh.','.id.'],['bddd','hdd.','.ii.'],
    ['ddd.','hdc.','.id.'],['.ddd','wdhd','.ii.'],['bddb','cdd.','.ii.'],['dddd','hddd','.id.'],
  ],
};
// Brow height relative to the pupil. Leave gaps for tapered and split ends.
const brows=['.22.','..32','23..','2332','.322','22.3','32.2','2222'];
export function irisArt(b:PixelBuf,name:string,n:number,x:number,y:number,dir:number,iris:string,hair:Ramp,skin:Ramp,state: "open"|"closed"|"happy"|"half",profile:boolean,framed=false,sad=false){
  const rows=eyes[name]?.[n-1];
  if(!rows)return;
  const light=mix(iris,'#a4e6ff',.34);
  const ink=mix(iris,'#110e21',.91);
  const palette:Record<string,string>={b:mix(hair.dk,skin.base,.55),d:ink,i:iris,c:light,h:mix(skin.lt,'#fff5dc',.72),w:mix(skin.lt,'#fff3de',.62)};
  for(let i=0;i<4;i++){
    const u=x+dir*(i-1);
    const height=sad?'332.'[i]:brows[n-1][i];
    if(height!=='.'){
      const lift=state==='happy'&&i<2?1:0;
      const top=y-Number(height)-Number(framed)-lift;
      b.set(u,top,palette.b);
      if(name==='bold'&&i===1)b.set(u,top-1,palette.b);
    }
    // The hinge occupies the outer lash column, even on half rims.
    if(framed&&i===3)continue;
    for(let j=0;j<3;j++){
      const key=rows[j][i];
      b.set(u,y+j-1,state==='open'&&key!=='.'?palette[key]:skin.base);
    }
  }
  if(state==='open'){
    // Keep a connected pupil, with one warm corner and an iris below.
    // The top silhouette and brow carry the style even on very pale skin.
    const outer=rows[1][2],inner=rows[1][0];
    const sleepy=name==='sleepy';
    const wide=name==='bold'||name==='round';
    const shadow=mix(iris,ink,.84);
    b.set(x,y,ink);
    // A three-pixel eye has room for a warm sclera, pupil and either
    // an outer lash or a glint. Avoid filling all three with dark ink.
    const lash=sleepy || name==='sharp' || outer==='d';
    b.set(x+dir,y,lash?shadow:outer==='c'?light:palette.h);
    b.set(x-dir,y,inner==='h'?palette.h:palette.w);
    b.set(x,y+1,iris);
    if(wide||outer==='c')b.set(x+dir,y+1,rows[2][2]==='d'?shadow:light);
    if(!sleepy){
      b.set(x,y-1,rows[0][1]==='b'?shadow:ink);
      if(name==='round'){
        // Rounded eyes have a narrow crown over a wider coloured iris.
        b.set(x+dir,y-1,mix(skin.base,shadow,.28));
        b.set(x+dir,y,shadow);
        b.set(x+dir,y+1,rows[2][2]==='d'?shadow:light);
      }
      if(name==='soft'){
        // Taper the lid towards the temple without a second square corner.
        b.set(x+dir,y-1,mix(shadow,skin.base,.34));
        b.set(x-dir,y-1,skin.base);
      }
      if(name==='bold'){
        b.set(x-dir,y-1,mix(skin.base,ink,.24));
        b.set(x+dir,y,outer==='d'?palette.w:palette.h);
      }
    }
    // In profile the far corner is foreshortened towards the nose.
    if(profile&&name==='sharp'&&!framed)b.set(x+dir*2,y-1,skin.dk);
    return;
  }
  if(state==='half'){
    b.rect(x-1,y,3,1,ink);
    b.set(x,y+1,iris);
  }else{
    const lid=state==='happy'?y:y+1;
    b.set(x-dir,y+1,ink);
    b.set(x,lid,ink);
    b.set(x+dir,y+1,ink);
    if(state==='happy')b.set(x+dir,y,palette.b);
  }
  if(!framed&&(name==='bold'||name==='sharp'))b.set(x+2*dir,y+Number(state==='closed'),ink);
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
// Unpatterned garments still have construction details. Leave the base
// fabric visible through the dots so dark dyes keep their folds.
const basics:Record<string,string[]>={
  tshirt:['..mddm..','...mm...','.Aa.....','.ad.....','.....mm.','.mmmmmm.'],
  hoodie:['lddaaddm','dlh..Amd','..a..a..','..llll..','.lmbbmd.','mdmddmdm'],
  shirt_tie:['.llAall.','..lmal..','.m.aa.m.','...aD...','...aD...','mmmDmmmm'],
  sweater:['.mddddm.','..mmmm..','AaaAAaaa','maammaam','.m....m.','mdmdmdmd'],
  jacket:['lldaadlm','.ldaAdm.','..lddm..','lm.gdmml','.d.dd.d.','mmmddmmm'],
  blouse:['.Ah..hA.','..AaaA..','...g....','...D....','.m.g..m.','daaaaamd'],
  polo:['.Aaddaa.','..admA..','...g.Aa.','...d.mm.','.m....m.','mmmmmmmd'],
};
const profiles:Record<string,string[]>={
  tshirt:['lm.....','m......','a......','D......','....m..','mmmmmmm'],
  hoodie:['m...llm','A....mm','a.....d','..ll...','mmd....','mdmdmdm'],
  shirt_tie:['la.....','al.....','Dm.....','a......','D......','mmmmmmm'],
  sweater:['md.....','m......','Aaaaaam','aammamm','....m..','mdmdmdm'],
  jacket:['la.....','da.....','ld.....','g...lm.','d....d.','dmmmmmm'],
  blouse:['hA.....','a......','g......','.......','...m...','daaaamd'],
  polo:['ha.....','Aa.....','dg.....','m......','...m...','mmmmmmm'],
};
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
  shirt_tie:['.llllll.','..mmmm..','...m....','...m....'],
  blouse:['.aaaaaa.','..m..m..','...g....','........','........','daaaaamd'],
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
  const pal={A:accent.lt,a:accent.base,D:accent.dk,h:accent.hi,d:cloth.dd,g:'#ffc666',
    b:cloth.base,m:cloth.dk,l:cloth.lt};
  b.rect(x,y,w,6,cloth.base);
  b.rect(x,y,1,5,cloth.lt);
  b.rect(x+w-1,y,1,6,cloth.dk);
  b.rect(x,y+5,w,1,cloth.dk);
  if(!n){
    const patch=side?profiles[name]:back?backs[name]:basics[name];
    if(patch)b.stamp(patch,x,y,pal);
    if(side&&name==='hoodie')b.stamp(['.llm','lbmm','.mdd'],x+4,y-1,pal);
    if(back&&name==='sweater')b.stamp(['AaaAAaaa','maammaam','........','mdmdmdmd'],x,y+2,pal);
    return;
  }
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
// Row offsets from the waistband. The knee and the cuff move with the leg.
const shortLengths=[2,3,2,3,2,2,3,3,2,3,2,3,2,3];
export function clothEnd(kind:string,n:number){
  return kind==='shorts'?shortLengths[n]:kind==='skirt'?2:Infinity;
}
export function legTrim(b:PixelBuf,x:number,y:number,row:number,left:number,end:number,
  n:number,p:Ramp,a:Ramp,mirror:boolean,far=false){
  const outer=mirror?x+2:x;
  if(row===end){
    const trim=hems[n-1]??'llm';
    const pal={d:p.dd,h:p.hi,g:'#ffcf76',a:a.base,l:p.lt,m:p.dk};
    for(let i=0;i<3;i++){
      const ink=pal[trim[i] as keyof typeof pal];
      b.set(mirror?x+2-i:x+i,y,far?p.dk:ink);
    }
    return;
  }
  if(left===0&&end===Infinity){
    b.rect(x,y,3,1,p.dd);
    b.set(x+1,y,n===4||n===8?p.hi:p.dk);
  }else if(n===2||n===4||n===8||n===11){
    b.set(outer,y,far?p.dd:n===11?'#ffcf76':a.base);
  }else if((n===3||n===6||n===9||n===14)&&left===2){
    b.rect(x,y,3,1,p.dk);
    b.set(x+1,y,n===14?a.base:p.lt);
  }else if(left===1&&(n===5||n===7||n===12)){
    b.rect(x,y,3,1,n===5?a.base:p.lt);
  }else{
    b.set(outer,y,p.lt);
    if(row===3)b.set(x+1,y,p.dk);
  }
}

// Radius, drop and pleat pitch at the hem. The waist stays on the hips.
const skirts=[
  [1,3,4],[2,3,3],[1,2,2],[2,3,4],[1,3,3],[2,2,3],[1,3,2],
  [2,3,5],[1,2,4],[2,3,2],[1,3,5],[2,2,4],[1,3,4],[2,3,3],
];
export function waistDetail(b:PixelBuf,name:string,n:number,x:number,y:number,p:Ramp,a:Ramp,view:'up'|'down'|'side',sway:number){
  const side=view==='side',back=view==='up';
  const pal={d:p.dd,h:p.hi,g:'#ffcf76',a:a.base,A:a.hi,l:p.lt,m:p.dk};
  const width=side?5:8;
  b.rect(x,y,width,1,p.dk);
  const belt=trims[n-1]??'llmmdm';
  b.stamp([side?belt.slice(-2)+'d'+belt.slice(0,2):back?belt.slice(0,2)+'dd'+belt.slice(-2):belt],x+(side?0:1),y,pal);
  if(name==='skirt'){
    const [flare,drop,pitch]=skirts[n];
    const trim=hems[n-1]??'mmd';
    for(let row=1;row<=drop;row++){
      const spread=Math.round(flare*row/drop);
      const shift=row===drop?sway:0;
      const span=width+spread*2;
      for(let i=0;i<span;i++){
        const fold=(i-spread+n+pitch)%pitch;
        const cloth=fold===0?p.lt:fold===pitch-1?p.dk:p.base;
        const hem=pal[trim[i%3] as keyof typeof pal];
        b.set(x-spread+shift+i,y+row,i===span-1?p.dd:row===drop?hem:cloth);
      }
    }
    return;
  }
  if(!n){
    b.set(x+1,y,p.hi);
    b.set(x+width-2,y+1,p.dk);
    b.set(x+width-3,y+1,p.lt);
    return;
  }
  const [flap,seam]=pockets[n-1];
  // Profile pockets stop at the hip. The next row belongs to the moving leg.
  if(side){
    b.stamp([flap.slice(0,2)],x+2,y+1,pal);
    return;
  }
  for(const right of [false,true]){
    const u=x+(right?5:0);
    const start=right?4:0;
    const patch=[flap.slice(start,start+2)];
    if(name==='pants')patch.push(seam.slice(start,start+2));
    b.stamp(patch,u+Number(right),y+1,pal);
    if(n===3||n===6||n===9||n===11){
      b.stamp(['hl','dg','md'],u+(right?2:-1),y+1,pal);
    }
  }
}
// Six columns from sideburn to chin. Front patterns mirror at the
// center of the face and leave room for the mouth.
const facialCuts:Record<string,string[][]>={
  stubble:[
    ['.s....', '..s...', '...ss.'],
    ['s.s...','.s.s..','..s.s.'],['s.....','ss....','..s.s.'],
    ['...sss','..s.s.','...s.s'],['ss....','.ss...','..ssss'],
    ['....ss','....s.','....ss'],['s.s.s.','.s.s..','..s.ss'],
    ['ss...s','.sss..','..s.s.'],['......','...s..','..ssss'],
    ['.s.sss','..s...','..ss.s'],['sss.ss','.s.ss.','..ssss'],
  ],
  mustache:[
    ['....ha'],
    ['...aha'],['..haaa','..da..'],['...haa','...a..','...d..'],
    ['h..aha','ahha..','.dd...'],['....ah'],['..hhaa','..da..','..d...'],
    ['.ahhaa','.d....'],['...aha','...a..'],
    ['.ghaah','.daa..','..dd..'],['h..haa','ahah..','.dd...','..d...'],
  ],
  beard:[
    ['a.....', '.aa...', '..haa.', '...aaa', '....dd'],
    ['a.....','.haa..','..aaah','...ddd'],
    ['ah..aa','.aaa..','.ahaaa','..daad','...ddd'],
    ['a...ha','.a..a.','..ahaa','...aaa','....aa','.....d'],
    ['ha....','ahaa..','.aaaaa','.hhaaa','..dddd'],
    ['....aa','...a..','..aaha','...daa','....dd'],
    ['a.....','ah....','.aahaa','..aha.','...d..'],
    ['ah..aa','haa.a.','.aaaha','..haaa','..adda','..d..d'],
    ['a.....','.a....','..aaaa','..dddd'],
    ['a...ha','.a.aa.','..aaha','..aagd','...aad','....d.'],
    ['ah..aa','.aaa..','.ahaaa','..aaah','...aaa','...ddd'],
  ],
  goatee:[
    ['......', '......', '...ah.', '....aa', '.....d'],
    ['....ha','....a.','....ad','....dd'],
    ['...aha','...a..','...aha','....dd'],
    ['......','......','....ha','....aa','.....a','.....d'],
    ['......','...a..','...haa','....dd'],
    ['....hh','......','.....a','.....d'],
    ['...aha','...d..','....ha','...ada','...d.d'],
    ['..ahaa','..d...','...aaa','...hah','....dd'],
    ['......','....a.','...aha','...ddd'],
    ['....ha','......','....aa','....ag','.....d'],
    ['.hhaha','.ada..','....ha','....aa','....da','.....d'],
  ],
};
// Profile runs from the lip towards the ear, starting at head column 1.
// Rows 13 and 14 leave columns 2 and 3 for speech. The far side is
// hidden by the nose, so a curled tip can project in front of the lip.
const profileCuts:Record<string,string[][]>={
  mustache:[
    ['.ha'],
    ['haa'],['haaa','...dd'],['.haa','...a','...d'],
    ['haahh','...ad'],['.ah'],['hhaa','...da','....d'],
    ['haaah','...ad'],['.haa','...da'],
    ['haag','...d','...d'],['haaahh','...aha','...dd'],
  ],
  beard:[
    ['......a', '.....aa', '...haa.', '..aaa..', '...dd..'],
    ['......a','.....ha','..haaa.','..ddd..'],
    ['.aa..ah','....aaa','..ahaa.','.daad..','..dd...'],
    ['.ha...a','...a..a','..ahaa.','.aaad..','.aad...','..d....'],
    ['.....ha','....aha','..ahaaa','.hhaad.','.dddd..'],
    ['.ha.','...a','..aha','.aad','..dd'],
    ['......a','.....ah','...ahaa','..aha..','..d....'],
    ['.aa..ha','...a.ah','..ahaaa','.haaad.','.adda..','.d.d...'],
    ['......a','.....a.','...aaa.','..dddd.'],
    ['.ha...a','...a.aa','..ahaa.','.agad..','..ad...','..d....'],
    ['.aa..ah','....aaa','..ahaaa','.haaad.','.aaad..','.ddd...'],
  ],
  goatee:[
    ['....', '....', '..ha', '.aa.', '..d.'],
    ['.ha','...a','..ah','..dd'],['haa','...d','..ha','.dd.'],
    ['...','...','..h','.aa','.a.','.d.'],['....','...a','..ha','.ddd'],
    ['.hh','...','..a','..d'],['haa','...d','..ah','.ada','.d.d'],
    ['haaa','....d','..aaa','.hah.','.dd..'],['....','...a','..ha','..ad.'],
    ['.ha','...','..a','.ag','..d'],['haahh','...ad','..aa','.ada','.aa.','..d.'],
  ],
  stubble:[
    ['......s', '....s..', '...s..s'],
    ['....s.s','...s.s.','..s.s..'],['......s','.....ss','...s.s.'],
    ['.sss','...s','..s.s'],['.....ss','....ss.','..ssss.'],
    ['.ss','...s','..ss'],['..s.s.s','...s.s.','..ss.s.'],
    ['.s...ss','....sss','..s.s..'],['....','...s','..sss'],
    ['.sss.s','....s.','..s.ss'],['.ss.sss','...ss.s','..ssss.'],
  ],
};
export function whiskerArt(b:PixelBuf,name:string,n:number,x:number,y:number,h:Ramp,skin:Ramp,profile:boolean){
  const rows=(profile?profileCuts:facialCuts)[name]?.[n];
  if(!rows)return;
  // Soften the transition from skin into hair, especially just below a
  // lens. Light catches the left cheek and fades into the lower jaw.
  const shade=mix(h.dd,'#291c2c',.28);
  // Bristles are short and catch skin light, unlike a solid beard.
  const bristle=mix(skin.base,h.dk,.35);
  for(const sign of profile?[-1]:[-1,1]){
    const base=sign<0?h.base:mix(h.base,h.dk,.6);
    const sheen=mix(base,h.lt,sign<0 ? .75 : .36);
    // A one-pixel curl needs a softer tip than the underside of a full beard.
    const tip=name==='mustache'?mix(base,skin.base,.18):shade;
    const pal:Record<string,string>={a:base,h:sheen,d:tip,g:'#e5b375',s:bristle};
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      for(let i=0;i<row.length;i++){
        const key=row[i];
        if(key==='.')continue;
        const u=sign<0?i+1:12-i;
        // A close shave follows the skin contour. Longer cuts can extend
        // below it, but bristles must never tint the collar or background.
        if(name==='stubble'){
          const inset=profile ? [1,1,2][j] : [1,2,4][j];
          if(j>2 || u<inset || u>(profile ? [10,9,7][j] : 13-inset))continue;
        }
        const color=pal[key];
        b.set(x+u,y+12+j,j===0?mix(color,skin.base,.24):color);
      }
    }
  }
}

// Follow the jaw inward on each row. The three rows contain 4, 3 and
// 2 pixels respectively, clear of the eyelids and the widest smile.
const cheekMarks:Record<string,string[][]> = {
  freckles:[
    ['a.d.','.a.','.d'],['d.a.','.d.','a.'],['.a.d','d.h','.a'],['a.hd','.da','.h'],
    ['d..a','a.d','h.'],['h.da','d.a','.d'],['.d.h','a.a','d.'],['a.da','dha','.a'],
  ],
  blush:[
    ['.ha.','aa.','..'],['haa.','aa.','a.'],['..ha','.aa','.a'],['.hha','aaa','a.'],
    ['a.a.','a.a','..'],['ha..','aha','aa'],['..ah','haa','.h'],['ahha','aaa','aa'],
  ],
  paint:[
    ['haa.','da.','d.'],['aahh','aad','..'],['a.a.','a.a','h.'],['aaad','hh.','d.'],
    ['.ha.','ahd','a.'],['h.a.','ha.','ha'],['aa.h','ada','.h'],['hada','hah','d.'],
  ],
  scar:[
    ['...h','.ad','d.'],['ha..','dh.','a.'],['..h.','.ad','dh'],['...a','ddh','a.'],
    ['d..h','aa.','d.'],['ah..','da.','ah'],['.h.h','dad','a.'],['h..a','hd.','dh'],
  ],
  star:[
    ['..a.','aha','a.'],['.ha.','aha','d.'],['...h','.ha','.h'],['.h.h','aha','h.'],
    ['h.h.','hah','a.'],['ah..','hah','ha'],['.h.a','ahh','h.'],['.ha.','aha','.a'],
  ],
};
const pigments=['#db384b','#eb7136','#8545b2','#ffbd56','#d42a79','#ff844a','#297bc2','#fcba61'];

// Sign in front view. Turning left exposes the cheek on the viewer's right.
const markedSide=[0,-1,1,0,0,-1,1,0];
export function cheekArt(b:PixelBuf,name:string,n:number,x:number,y:number,view:'down'|'left'|'right',skin:Ramp){
  const rows=cheekMarks[name]?.[n-1];
  if(!rows)return;
  const side=markedSide[n-1];
  const profile=view!=='down';
  const near=view==='left'?1:-1;
  if(profile&&side&&side!==near)return;
  const tone=pigments[n-1];
  const base=name==='freckles'?mix(skin.dd,'#51282b',.65)
    :name==='scar'?mix(skin.dd,'#ac434d',.5)
    :name==='blush'?mix('#e75158',tone,.28):tone;
  const pal:Record<string,string>={
    a:mix(skin.base,base,name==='blush'?.46:name==='star'?.73:.8),
    h:name==='freckles'?mix(skin.lt,'#f59655',.42)
      :name==='blush'?mix(skin.lt,base,.31)
      :name==='star'?mix(tone,'#fff7cd',.75)
      :mix(skin.lt,name==='scar'?'#fff7cd':tone,.48),
    d:mix(base,'#301633',.56),
  };
  for(const sign of [-1,1]){
    if((profile&&sign!==near)||(side&&sign!==side))continue;
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      for(let i=0;i<row.length;i++){
        if(row[i]==='.')continue;
        const inset=i+j;
        const u=profile?7-inset:sign<0?1+inset:12-inset;
        b.set(x+u,y+12+j,pal[row[i]]);
      }
    }
  }
}

// Continuous side profiles rather than applying a flat stripe to every shoe.
const uppers:Record<string,string[]> = {
  none:['.....','.....','...bb','.hlbm','.dddd'],
  boot:['.ddd.','.aha.','.bdb.','hbbbd','dggdd'],
  runner:['.....','....a','..hba','.habd','aaadd'],
  sneaker:['.....','...bb','..hah','hbbba','hhhhh'],
  skate:['.....','..bb.','.habb','bbbba','adada'],
  loafer:['.....','.....','..gg.','hbbbd','ddd.d']
};
// The camera sees the tongue from the front and a heel tab from behind.
const toes:Record<string,string[]>={
  none:['....','....','....','.hlb','.ddd'],
  boot:['.ddd','.hba','.agd','hbbd','ddgd'],
  runner:['....','..a.','.hab','ahbd','aadd'],
  sneaker:['....','.bbd','.hah','hbba','hhhh'],
  skate:['....','....','.abd','bhha','adad'],
  loafer:['....','....','..g.','hbbd','dd.d'],
};
const heels:Record<string,string[]>={
  none:['....','....','....','.bmm','.ddd'],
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
// Seated feet have three rows below the knee. The sole shares the
// standing baseline, with the ankle tucked below the trouser cuff.
const seatedSide:Record<string,string[]>={
  none:['...lm','.hlbm','.dddd'],
  boot:['..aga','hlbmd','ddgdd'],
  runner:['...ba','.habd','aaadd'],
  sneaker:['..hah','hlbba','hhhhh'],
  skate:['.aabb','bbbla','adada'],
  loafer:['..gg.','hlbbm','ddd.d'],
};
const seatedFront:Record<string,string[]>={
  none:['....','.hlb','.ddd'],
  boot:['.agd','hlbd','ddgd'],
  runner:['..ab','ahbd','aadd'],
  sneaker:['.hah','hbba','hhhh'],
  skate:['.abd','bhha','adad'],
  loafer:['..g.','hlbd','dd.d'],
};
export function shoeProfile(b:PixelBuf,kind:string,n:number,x:number,sole:number,p:Ramp,trim:string,
  reverse:boolean,view:'down'|'side'|'up',seated=false,roll:'flat'|'toeUp'|'heelUp'='flat'){
  const pal:Record<string,string>={d:p.dd,m:p.dk,h:p.hi,l:p.lt,b:p.base,g:'#ffcb71',a:trim};
  const side=view==='side';
  const table=seated?(side?seatedSide:seatedFront):side?uppers:view==='up'?heels:toes;
  const profile=table[kind];
  const w=profile[0].length;
  // Pivot both the upper and its trim about the same contact point.
  // Columns run from toe to heel in profile, outside to inside in front.
  for(let i=0;i<w;i++){
    const u=reverse?x+w-1-i:x+i;
    const raised=roll==='toeUp'?i<3:roll==='heelUp'&&i>=3;
    const ground=sole-Number(raised);
    for(let j=0;j<profile.length;j++){
      const depth=profile.length-1-j;
      let key=profile[j][i];
      if(key==='.')continue;
      if(n&&view==='up'&&i===2){
        if(depth===1)key='a';
        if(depth===2&&kind!=='loafer')key='m';
      }else if(n&&view!=='up'&&depth>=1&&depth<=2&&i>=w-4&&key!=='g'){
        const accent=details[n-1][2-depth][i-(w-4)];
        if(accent!=='.')key=accent;
      }
      b.set(u,ground-depth,pal[key]);
    }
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
  const pal={d:p.dd,h:p.hi,g:'#ffcf76',a:a.base,l:p.lt,m:p.dk};
  const belt=trims[n-1]??'llmmdm';
  const row=side?y+1:y;
  if(kind==='skirt'){
    const [flare,,pitch]=skirts[n];
    const edge=x-flare;
    const span=side?6+flare:8+flare*2;
    const trim=hems[n-1]??'mmd';
    for(let i=0;i<span;i++){
      const fold=(i+n)%pitch;
      b.set(edge+i,row,fold===0?p.hi:fold===1?p.dk:p.base);
      b.set(edge+i,row+1,pal[trim[i%3] as keyof typeof pal]);
    }
  }else if(kind==='shorts'){
    // Rolled fabric ends before the knee, including in profile.
    b.rect(x-1,row,1,2,p.lt);
    if(!side)b.rect(x+8,row,1,2,p.dk);
    b.rect(x+(side?1:3),row+1,2,1,p.dd);
    b.stamp([hems[n-1]??'llm'],x+(side?2:3),row,pal);
  }else{
    b.set(x+(side?2:3),row+1,p.dd);
    b.set(x+4,row+1,n%2?p.lt:p.base);
    if(side)b.stamp([belt.slice(1,5)],x+2,row,pal);
    else b.stamp([belt],x+1,row,pal);
  }
}
