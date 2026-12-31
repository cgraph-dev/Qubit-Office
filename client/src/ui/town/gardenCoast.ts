// Follow the exposed bank westwards. Each knot owns one tangent for both
// incident curves, including the turns into the two orchard coves.
const knots=[
  [2356,1490,-38,37],[2140,1552,-64,-31],[1796,1548,-64,-28],
  [1660,1446,-49,3],[1484,1588,-85,34],[1080,1560,-73,28],
  [842,1476,-26,-30],[748,1472,-41,16],[596,1536,-49,29],
  [350,1556,-88,31],[100,1336,-38,-138],
];
function curves(points:number[][]){
  return points.slice(1).map(([x,y,u,v],i)=>{
    const [a,b,h,k]=points[i];
    return [a,b,a+h,b+k,x-u,y-v,x,y];
  });
}
function commands(segments:number[][]){
  return segments.map(p=>'C'+p.slice(2).join(' ')).join(' ');
}
const segments=curves(knots);
export const gardenBank=commands(segments);

// Travel with land on the right, so the seaward normal also works on the
// opposite bank. The first and last controls meet the adjoining coast.
const estate=curves([
  [2216,780,28,1],[2304,718,36,-7],[2362,768,0,42],
  [2358,1176,14,92],[2388,1410,15,40],knots[0],
]);
const resort=curves([
  [2512,1440,-102,0],[2452,1272,-8,-80],[2450,976,13,-113],
  [2446,780,-10,-56],[2456,650,15,-34],
]);
export const estateBank=commands(estate);
export const resortBank='M2512 1440 '+commands(resort);
export const tideBridges=[[2344,736,2456,736],[2344,1280,2480,1280]];

// Uniform distances along the shoreline keep the foam speed and spacing
// independent of the length and curvature of each cubic.
function samples(segments:number[][]){
  const points=[];
  let x=segments[0][0],y=segments[0][1],travel=0,next=0;
  for(const [a,b,h,k,p,q,u,v] of segments){
    for(let i=1;i<=200;i++){
      const t=i/200,s=1-t;
      const X=s**3*a+3*s*t*(s*h+t*p)+t**3*u;
      const Y=s**3*b+3*s*t*(s*k+t*q)+t**3*v;
      const length=Math.hypot(X-x,Y-y),dx=(X-x)/length,dy=(Y-y)/length;
      while(next<travel+length){
        points.push({x:x+(next-travel)*dx,y:y+(next-travel)*dy,nx:dy,ny:-dx});
        next+=3;
      }
      x=X;y=Y;travel+=length;
    }
  }
  return points;
}
export const bankSamples=samples(segments);
// These three runs belong to separate terrain caches. Trace the exposed
// edge east to west so all three have the same normal as the inlet.
// The two half quadratics meet exactly where the exposed bluff starts.
// Continue west round the lighthouse, then north into the sheltered basin.
export const beaconJoin=[4330,1282];
const beaconCurve=[
  [...beaconJoin,4326,1304+2/3,4312,1328,4288,1352],
  [4288,1352,4240,1400,4328,1484,4168,1548],
  [4168,1548,4072,1586.4,3968,1518.8,3824,1544],
  [3824,1544,3717+1/3,1562+2/3,3674+2/3,1525+1/3,3696,1488],
  // Recess the inside bank around the outer berth's turning basin.
  [3696,1488,3736,1418,3892,1492,3896,1344],
];
export const beaconBank='Q4336 1248 '+beaconJoin.join(' ')+' '+commands(beaconCurve);
export const beaconSamples=samples(beaconCurve);
const saltCurve=[[2512,1440,2570,1440,2624,1376,2692,1378]];
const linkCurve=[[2692,1378,2800,1380,2844,1558,2992,1558]];
const clubCurve=[
  [3248,1320,3192,1408,3288,1412,3392,1428],
  [3392,1428,3496,1444,3520,1470,3488,1512],
  [3488,1512,3420,1600,3232,1496,3104,1536],
  [3104,1536,3050,1553,3030,1558,2992,1558],
];
function reverse(run:number[][]){
  return run.slice().reverse().map(([a,b,c,d,e,f,g,h])=>[g,h,e,f,c,d,a,b]);
}
export const saltReturn=commands(reverse(saltCurve));
export const linkBank='M2692 1378 '+commands(linkCurve);
export const clubBank=commands(clubCurve);
export const clubSamples=[samples(clubCurve),samples(reverse(linkCurve)),samples(reverse(saltCurve))];
export const inletSamples=[samples(estate),samples(resort)];
function tidalReach(bank:typeof bankSamples,bridges:boolean){
  return bank.map(({x,y,nx,ny},i)=>{
    const fade=Math.min(1,i/7,(bank.length-1-i)/7);
    const weight=bridges?Math.max(0,Math.min(fade,
      ...tideBridges.map(([,v])=>(Math.abs(v-y)-32)/18))):fade;
    return {x,y,nx,ny,weight};
  });
}
const reaches=inletSamples.map(bank=>tidalReach(bank,true));
const beaconReach=tidalReach(beaconSamples,false);
const clubReaches=clubSamples.map(bank=>tidalReach(bank,false));
type C=CanvasRenderingContext2D;

function stone(c:C,x:number,y:number,r:number){
  c.save();
  c.translate(x,y);c.scale(r,r);
  c.fillStyle='#153e5088';c.beginPath();c.ellipse(.15,.24,1.1,.46,0,0,7);c.fill();
  c.fillStyle='#374952';c.beginPath();c.moveTo(-1,.1);c.lineTo(-.65,-.55);
  c.lineTo(.25,-.78);c.lineTo(.82,-.38);c.lineTo(1,.17);c.lineTo(.38,.4);c.lineTo(-.72,.34);c.fill();
  c.fillStyle='#7e8d8a';c.beginPath();c.moveTo(-.92,0);c.lineTo(-.62,-.54);
  c.lineTo(.25,-.76);c.lineTo(.68,-.36);c.lineTo(.28,.11);c.lineTo(-.47,.19);c.fill();
  c.fillStyle='#d5ccaa';c.beginPath();c.moveTo(-.86,-.1);c.lineTo(-.62,-.54);
  c.lineTo(.24,-.76);c.lineTo(.08,-.48);c.lineTo(-.51,-.37);c.fill();
  c.restore();
}

function shoals(c:C,bank:typeof reaches[number]){
  for(const [i,{x,y,nx,ny,weight}] of bank.entries()){
    if(weight<.6)continue;
    const shelf=Math.sin(i*.115)+.6*Math.cos(i*.19);
    if(shelf>.48 && i%3===0){
      const size=(2.3+shelf*1.35+Math.sin(i*2))*weight;
      const inset=2+2*Math.sin(i*1.7);
      stone(c,x+nx*inset,y+ny*inset,size);
      if(i%2)stone(c,x+nx*6+ny*3,y+ny*6-nx*3,size*.48);
    }else if(i%2===0){
      c.fillStyle=i%4?'#d89c647f':'#fff3c4';
      c.fillRect(x+nx*2,y+ny*2,1.45,.85);
    }
  }
}

export function beaconShoals(c:C){
  shoals(c,beaconReach);
}
export function beaconSurf(c:C,t:number,night:number){
  tidalSurf(c,t,night,[beaconReach]);
}

export function clubShoals(c:C,section:'club'|'link'){
  shoals(c,clubReaches[section==='club'?0:1]);
}

export function gardenShoals(c:C){
  for(const bank of reaches)shoals(c,bank);
  shoals(c,clubReaches[2]);
  for(const [i,{x,y,nx,ny}] of bankSamples.entries()){
    if(i<12||i>bankSamples.length-12)continue;
    const shelf=Math.sin(i*.071)+.6*Math.cos(i*.12);
    if(shelf>.66 && i%3===0){
      const offset=2+2*Math.cos(i*8);
      stone(c,x+nx*offset,y+ny*offset,2.4+1.6*shelf+1.4*Math.sin(i));
    }else if(i%2===0){
      c.fillStyle=i%6?'#99744488':'#fff4cd';
      c.fillRect(x+nx*(2+Math.cos(i)),y+ny*(2+Math.cos(i)),1.6,.9);
    }
  }
}

export function gardenBreakers(c:C,t:number,night:number){
  c.save();c.lineCap='round';
  for(let i=5;i<bankSamples.length-14;i+=9){
    const phase=t*1.48-i*.12+Math.sin(i*.073);
    const crest=.5+.5*Math.sin(phase);
    c.globalAlpha=(.12+.56*crest)*(1-night*.65);
    c.strokeStyle='#e2ffff';c.lineWidth=.55+.65*crest;
    c.beginPath();
    for(let j=0;j<=7;j++){
      const {x,y,nx,ny}=bankSamples[i+j];
      const d=13+2*Math.cos(phase)+1.4*Math.sin(j*.55+i);
      c.lineTo(x+d*nx,y+d*ny);
    }
    c.stroke();
  }
  c.restore();
}


// Two staggered bands of reflected sky follow the tide. Draw before the
// yacht so the hull and its wake always occlude the ripples.
export function inletSurf(c:C,t:number,night:number){
  tidalSurf(c,t,night,reaches);
}
export function clubSurf(c:C,t:number,night:number){
  tidalSurf(c,t,night,clubReaches);
}
function tidalSurf(c:C,t:number,night:number,banks:typeof reaches){
  c.save();
  c.lineCap='round';
  for(const bank of banks){
    for(let i=0;i+6<bank.length;i+=7){
      const strength=Math.min(bank[i].weight,bank[i+6].weight);
      if(!strength)continue;
      const phase=t*1.6-i*.11+Math.cos(i*.09);
      const crest=.5+.5*Math.sin(phase);
      for(const outer of [false,true]){
        c.globalAlpha=strength*(1-night*.62)*(outer ? .14+.18*crest : .16+.55*crest);
        c.strokeStyle=outer?'#81ebe0':'#edfff8';
        c.lineWidth=outer?1.6:.6+.55*crest;
        c.beginPath();
        for(let j=0;j<=(outer?3:6);j++){
          const {x,y,nx,ny}=bank[i+j+(outer?2:0)];
          const d=(outer?19:12)+2*Math.cos(phase)+Math.sin((i+j)*.47+t);
          c.lineTo(x+nx*d,y+ny*d);
        }
        c.stroke();
      }
    }
  }
  c.restore();
}
