// Follow the exposed bank westwards. Each knot owns one tangent for both
// incident curves, including the turns into the two orchard coves.
const knots=[
  [2356,1490,-38,37],[2140,1552,-64,-31],[1796,1548,-64,-28],
  [1660,1446,-49,3],[1484,1588,-85,34],[1080,1560,-73,28],
  [842,1476,-26,-30],[748,1472,-41,16],[596,1536,-49,29],
  [350,1556,-88,31],[100,1336,-38,-138],
];
const segments=knots.slice(1).map(([x,y,u,v],i)=>{
  const [a,b,h,k]=knots[i];
  return [a,b,a+h,b+k,x-u,y-v,x,y];
});
export const gardenBank=segments.map(p=>'C'+p.slice(2).join(' ')).join(' ');

// Uniform distances along the shoreline keep the foam speed and spacing
// independent of the length and curvature of each cubic.
function samples(){
  const points=[];
  let x=knots[0][0],y=knots[0][1],travel=0,next=0;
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
export const bankSamples=samples();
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

export function gardenShoals(c:C){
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
