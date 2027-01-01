// One pixel grid for the inventory, walking rig and cast. Origin is the grip.
type C=CanvasRenderingContext2D;
const ink='#15132d', steel='#7796be',gold='#efa34e',pale='#fff2ae',white='#f6ffff';
const crests=[
  ['...i...','..iWi..','.iWaci.','iWaacdi','.iacdi.','..idi..','...i...'],
  ['.ii.ii.','iacciwi','iaccadi','.icadi.','..iai..','...i...'],
  ['...iii.','..iWi..','.iWi...','.iaci..','.iaccdi','..idddi','...iii.'],
  ['...i...','.iiWii.','iWcaciW','.icaci.','iWacaci','.iicii.','...i...'],
];
const petals=[
 ['...ii..i','..iWi.ia','.iWaciac','iaccida.','.iddca..','...ia...'],
 ['.....iii','...iWWai','.iiWaai.','iWaci...','.ica....','..i.....'],
 ['....iii.','...iWai.','..iWai..','.iWaaai.','..iaci..','..iai...','.ii.....'],
 ['..iii..','.iWaci.','iWcWaci','icWgWci','.iaWci.','.icici.','..i.i..'],
];
export function weapon(c:C,kind:number,tier:number,dye:string,time=0){
  const tone:Record<string,string>={i:ink,c:dye,a:'#ffffff65',W:white,w:pale,d:'#060f426e',g:gold};
  const rect=(color:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const stamp=(pattern:string[],cx:number,cy:number)=>{
    const x=cx-Math.floor(pattern[0].length/2);
    pattern.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        const key=row[i];
        if(!tone[key])continue;
        if(key==='a'||key==='d')rect(dye,x+i,cy+j,1,1);
        rect(tone[key],x+i,cy+j,1,1);
      }
    });
  };
  const n=Math.max(tier,0), tip=kind===0?-12:kind===3?-11:kind===4?-10:-16;
  rect(ink,-2,-6,5,10);rect('#994f49',-1,-5,3,7);
  for(const y of [-3,-1,2]){rect(gold,-1,y,3,1);rect(pale,-1,y,1,1)}
  rect(dye,0,1,1,2);
  if(kind===0){
    // Curled lash, tapered brass end and braided wrapping.
    for(const [color,w] of [[ink,4],[dye,2.4],[white,.55]] as const){
      c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(0,-5);
      c.bezierCurveTo(-12-n*2,-10-n,5+n,-20-n,6,-9);
      c.bezierCurveTo(6,-6,-3+n*2,-7,4,-3);c.quadraticCurveTo(8,-2,7,2);c.stroke();
    }
    rect(gold,6,0,3,2);rect(dye,7,2,2,2);
    if(tier>=0)stamp(crests[n],0,-14);
  }else if(kind===1){
    const len=14+n;
    for(let i=0;i<len;i++){
      const y=-6-i,w=i===len-1?0:i===len-2?1:n===1?3:2;
      const x=n===2&&i>6?Math.floor((i-6)/2):0;
      rect(ink,x-w-1,y,2*w+3,1);
      rect(steel,x-w,y,w*2+1,1);rect(white,x-w,y,1,1);
      rect(dye,x,y,w,1);
      if(i%4===0)rect(pale,x,y,1,1);
      if(n===3 && i%4===2)rect(gold,x+w+1,y,2,1);
    }
    stamp(['i.........i','igi.iii.igi','iwggwcgggwi','.iiigwgiii.','....iii....'],0,-8);
  }else if(kind===3){
    stamp(['..iiiii..','..iwwwi..','.iiiiiii.','.iWccsii.','.iWccsiii','.iWccsigi','.iWccsigi','.iggggi..','..iwwiiii','..iii..wi','....iiiii'].map(r=>r.replaceAll('s','d')),0,-15);
    for(let i=0;i<3;i++)rect(ink,-2,-11+i*2,2,1);
    if(n===1||n===3){rect(ink,-6,-13,3,8);rect(dye,-5,-12,1,6)}
    if(n>=2){rect(ink,-3,-18,7,3);rect(dye,-2,-17,5,1)}
  }else{
    rect(ink,-1,tip,3,-tip-4);rect(gold,0,tip,1,-tip-4);
    rect(pale,-2,-6,5,1);
    if(kind===5)stamp(petals[n],0,tip-4);
    else{
      // Forked staff head, closed enamel ring on the orb. Draw all
      // outlines before the metal so neighboring pixels do not erase it.
      const orb=kind===4;
      for(const outline of [true,false]){
        const end=orb?12:7;
        for(let j=-end;j<=end;j++){
          const angle=j*Math.PI/12;
          const x=Math.round(Math.sin(angle)*(orb?6:5));
          const y=tip+Math.round(Math.cos(angle)*5);
          if(outline)rect(ink,x-1,y-1,4,4);
          else rect(j%5===0?white:orb?dye:gold,x,y,2,2);
        }
      }
      if(!orb){
        for(const x of [-5,5]){
          rect(ink,x-1,tip-6,4,5);rect(dye,x,tip-5,2,4);rect(pale,x,tip-5,1,2);
        }
      }
      stamp(crests[n],0,tip-3);
      if(kind===4){rect(pale,-1,tip+6,3,1);rect(white,-1,tip-1,2,1)}
    }
  }
  rect(gold,-2,-5,5,2);rect(pale,-2,-5,2,1);rect(dye,0,-5,2,2);
  if(time>0){
    c.save();
    const opacity=c.globalAlpha;
    for(let i=0;i<3;i++){
      const phase=(time*.68+i/3)%1;
      const x=Math.round(Math.cos(phase*6.28+n)*7),y=tip+5-Math.round(phase*13);
      c.globalAlpha=opacity*Math.sin(phase*Math.PI)*.82;
      rect(dye,x-1,y,3,1);rect(white,x,y-1,1,3);
    }
    c.restore();
  }
}
