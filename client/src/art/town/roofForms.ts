import { deckSlope } from './deckSlope';
import { soffit } from './facadeLights';
// Orthographic architectural forms. Local y increases towards the street.
// Draw the visible top first, then its front fascia and cast shadow.
type C = CanvasRenderingContext2D;
const ink = '#201d35';
function plane(c: C, fill: string, ...points: number[]) {
  c.fillStyle = fill;
  c.beginPath();
  // Start at the first vertex. Calling lineTo from the canvas origin created
  // a hidden diagonal on every non-origin polygon, which surfaced as stray
  // triangles on roof returns and lot furniture.
  if (points.length >= 2) c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}

export function ledge(c: C, x: number, y: number, w: number, depth: number, face: string, edge: string) {
  // The footprint includes the return. Both ends recede along the same
  // axis as the facade instead of converging towards a vanishing point.
  const run = Math.min(depth / deckSlope, w * .17);
  drawLedge(c,x,y,w-run,run,run*deckSlope,face,edge,depth>=3);
}

// Normalized street elevations specify the visible front span and the
// horizontal return separately. Undo the unequal facade scales for depth.
export function frontLedge(c:C,x:number,y:number,front:number,run:number,face:string,edge:string) {
  const {a,d}=c.getTransform();
  const rise=run*deckSlope*Math.abs(a/d);
  drawLedge(c,x,y,front,run,rise,face,edge,false);
}

function drawLedge(c:C,x:number,y:number,front:number,run:number,rise:number,face:string,edge:string,lights:boolean){
  const w=front+run;
  c.save();
  c.translate(x, y);
  plane(c, '#10142e68', 0,1,front,1,w,1-rise,w,2-rise,front,2+rise*.42,0,2+rise*.42);
  plane(c, ink, 0,0,run,-rise,w,-rise,front,0,front,1.8,0,1.8);
  plane(c, face, .7,-.2,run+.3,.35-rise,w-.8,.35-rise,front-.5,-.2);
  plane(c, '#ffefaf4d', 1,0,run+1,-rise,run+front*.32,-rise,front*.32,0);
  plane(c, ink, front,0,w,-rise,w,1.8-rise,front,1.8);
  plane(c, face, front,0,w,-rise,w,1-rise,front,1);
  plane(c, '#141d39a3', front,0,w,-rise,w,1-rise,front,1);
  c.fillStyle = edge;
  c.fillRect(.3,0,front-.3,.85);
  if(front>=9){
    // Folded drip edge and mitred fascia joints follow the deck axis.
    c.fillStyle='#fff7d966';
    c.fillRect(.4,0,front-.8,.25);
    c.fillStyle='#080e2088';
    c.fillRect(.3,.85,front-.3,.35);
    const count=Math.floor(front/9);
    for(let i=1;i<count;i++){
      const u=i*front/count;
      c.fillRect(u,0,.32,1.1);
      if(rise>1)plane(c,'#111a334d',u,0,u+.28,0,u+run+.28,-rise,u+run,-rise);
    }
  }
  if(lights && front>2)soffit(c,1,0,front-2);
  c.restore();
}

// Front and side facets meet at ribs. Shingle courses follow the sloping
// eaves, instead of passing horizontally across the entire spire.
export function crown(c: C, x: number, y: number, w: number, h: number, tile: string, edge: string) {
  c.save();
  c.translate(x, y);
  const mid = w/2, rise = Math.min(w*0.15,h*0.27);
  plane(c, ink, 0,h-rise, mid,0, w,h-rise, w,h-rise+2, w*.78,h+2, w*.22,h+2, 0,h-rise+2);
  plane(c, tile, 1,h-rise, mid,1, w-1,h-rise, w*.78,h, w*.22,h);
  plane(c, '#fff0ac52', 1,h-rise, mid,1, w*.22,h);
  plane(c, '#25143748', mid,1, w*.78,h, w*.55,h);
  plane(c, '#100f286f', mid,1, w-1,h-rise, w*.78,h);
  c.lineWidth = Math.min(.85,w/20);
  for (let i=3;i<h-1;i+=3) {
    const k=i/h;
    c.strokeStyle='#15132d88';
    c.beginPath();
    c.moveTo(mid-(mid-1)*k,i-rise*k);
    c.lineTo(mid-.28*w*k,i);
    c.lineTo(mid+.28*w*k,i);
    c.lineTo(mid+(mid-1)*k,i-rise*k);
    c.stroke();
  }
  soffit(c,w*.22,h,w*.56);
  for (const [a,b] of [[1,h-rise],[w*.22,h],[w*.78,h],[w-1,h-rise]]) {
    c.strokeStyle=a<mid ? edge : '#38233a';
    c.beginPath();
    c.moveTo(mid,1);
    c.lineTo(a,b);
    c.stroke();
  }
  plane(c, edge, 0,h-rise, w*.22,h, w*.78,h, w,h-rise, w,h-rise+1, w*.78,h+1, w*.22,h+1, 0,h-rise+1);
  c.fillStyle='#190f2f66';
  c.fillRect(w*.12,h+2,w*.76,2);
  c.restore();
}

// Cast shadows run down the inside of a projecting bay. Stop at the
// floor line so that windows, sidewalks and door hit areas stay clear.
export function returns(c: C, x: number, y: number, w: number, h: number, d: number) {
  c.save();
  c.translate(x,y);
  const lift = d * deckSlope;
  plane(c,'#2319337f',w,0,w+d,-lift,w+d,h-lift,w,h);
  plane(c,'#ffd99866',0,0,d*.45,d*.6,d*.45,h,0,h);
  c.fillStyle='#1d172e44';
  c.fillRect(w-d*.7,0,d*.7,h);
  c.fillRect(0,0,w,d*.6);
  c.restore();
}

// Front-facing ridge with two receding planes. Keep the entire roof, including
// the cornice, inside the caller's footprint so narrow plots need no clipping.
export function gable(c: C, x: number, y: number, w: number, h: number,
  sunny: string, dark: string, wall: string, trim: string, ribs = 6) {
  const mid = w / 2, rise = h * .42, depth = h - rise - 2;
  c.save();
  c.translate(x, y);
  plane(c, ink, 0,rise, mid,0, w,rise, w,h, 0,h);
  plane(c, wall, 2,h, mid,depth + 1, w-2,h);
  for (const side of [-1, 1]) {
    const end = mid + side * (mid - 1);
    plane(c, side < 0 ? sunny : dark, mid,1, end,rise+1, end,h-3, mid,depth);
    // Folded seams follow both slopes, under the raised standing ribs.
    for (let course=5; course<depth-2; course+=5) {
      const tip = rise+course;
      plane(c, '#18244366', mid,course, end,tip, end,tip+.85, mid,course+.85);
      plane(c, '#fff0bd44', mid,course+1, end,tip+1, end,tip+1.6, mid,course+1.6);
    }
    for (let j = 1; j < ribs; j++) {
      const t = j / ribs, u = mid + (end-mid)*t;
      c.fillStyle = '#13152d88';
      c.fillRect(u-.55,rise*t+.8,1,depth-1);
      c.fillStyle = '#fff1be66';
      c.fillRect(u+.45,rise*t+1,.55,depth-1.5);
    }
    plane(c, ink, mid,depth-1, end,h-3, end,h, mid,depth+2);
    plane(c, trim, mid,depth, end,h-2, end,h-.8, mid,depth+1.2);
    plane(c, '#38192b66', mid,depth+2, end,h, mid,depth+3.5);
  }
  if(w>=30 && h>=12){
    // Louvered attic vent fitted between the two inner bargeboards.
    const bottom=h-1.6, vent=Math.min(w*.105,rise*.55);
    plane(c,ink,mid-vent,bottom,mid,depth+2.35,mid+vent,bottom);
    for(let i=1;i<4;i++){
      const span=vent*i/5;
      c.fillStyle=i===3?dark:trim;
      c.fillRect(mid-span,depth+2.35+(bottom-depth-2.35)*i/4,span*2,.48);
    }
    for(const side of [-1,1]){
      const u=mid+side*(mid-1);
      plane(c,'#ffffff3d',mid,1,u,rise+1,u,rise+1.6,mid,1.6);
    }
  }
  c.fillStyle = trim;
  c.fillRect(mid-.55,1,1.1,depth);
  c.fillStyle = ink;
  c.fillRect(1,h-1,w-2,1.4);
  c.fillStyle = '#260d2c50';
  c.fillRect(2,h+.4,w-4,1.5);
  soffit(c,2,h-1,w-4);
  c.restore();
}

// Curved sheet-metal courses and a projecting drum, in the same light as the gables.
export function cupola(c: C, x: number, y: number, rx: number, ry: number,
  light: string, body: string, shade: string, brass: string) {
  c.save();
  c.translate(x,y);
  const surface = c.createRadialGradient(-rx*.43,-ry*.66,0,0,0,rx);
  surface.addColorStop(0,light);
  surface.addColorStop(.52,body);
  surface.addColorStop(1,shade);
  c.beginPath();
  c.ellipse(0,0,rx,ry,0,Math.PI,2*Math.PI);
  c.fillStyle = surface;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 1.4;
  c.stroke();
  // Horizontal copper joints bend around the drum, behind the standing ribs.
  c.save();
  c.clip();
  for(const t of [.29,.56,.78]){
    const radius=rx*Math.sqrt(1-t*t);
    for(const offset of [0,.45]){
      c.beginPath();
      c.ellipse(0,-ry*t+offset,radius,ry*.12,0,0,Math.PI);
      c.strokeStyle=offset?'#fffbd04d':'#111f4288';
      c.lineWidth=.48;
      c.stroke();
    }
  }
  plane(c,'#eeffff26',-rx*.75,-ry,-rx*.47,-ry,-rx*.27,0,-rx*.61,0);
  c.restore();
  for (const ratio of [.34,.65,.88]) {
    c.beginPath();
    c.ellipse(0,0,rx*ratio,ry-.5,0,Math.PI,2*Math.PI);
    c.lineWidth = 1.45;
    c.strokeStyle = '#18172d99';
    c.stroke();
    c.lineWidth = .65;
    c.strokeStyle = brass;
    c.stroke();
  }
  c.beginPath();
  c.ellipse(0,0,rx,ry*.12,0,0,Math.PI);
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = brass;
  c.lineWidth = 1;
  c.stroke();
  c.restore();
}


// Keep the clerestory, sill and shadow on the same projected edge.
// A circular chamber uses foreshortened bays, a flat shopfront equal ones.
export function drumEdge(t:number,half:number,bow:number){
  return bow ? {x:-half*Math.cos(Math.PI*t),drop:bow*Math.sin(Math.PI*t)}
    : {x:half*(2*t-1),drop:0};
}

export function lanternDome(c:C,mid:number,foot:number,span:number,height:number,
  light:string,body:string,shade:string,brass:string,bays:number,bow=0){
  const half=span/2,rx=half-.9,drum=Math.min(4,height*.32);
  const spring=foot-drum,ry=height-drum;
  c.save();
  c.translate(mid,spring);
  const edge=(t:number)=>drumEdge(t,half,bow);
  function band(left:number,right:number,top:number,bottom:number,color:string){
    const a=edge(left),b=edge(right);
    plane(c,color,a.x,top+a.drop,b.x,top+b.drop,b.x,bottom+b.drop,a.x,bottom+a.drop);
  }
  // An opaque backing joins the recessed panes to the shell at the shoulders.
  c.fillStyle=ink;c.fillRect(-half,-.6,span,drum+.6);
  for(let i=0;i<bays;i++){
    const a=i/bays,b=(i+1)/bays;
    const inset=Math.min(.35,.52/(edge(b).x-edge(a).x))/bays;
    band(a,b,-.5,drum+1.5,ink);
    band(a+inset,b-inset,.2,drum-.4,i<bays*.6?body:shade);
    band(a+inset,b-inset,.65,drum*.62,i<bays*.6?light:'#78a6bc');
    band(a+inset,b-inset,drum*.64,drum*.76,'#ffffff55');
    band(a,b,drum,drum+.55,brass);
    band(a,b,drum+.55,drum+.94,shade);
    band(a,b,drum+1.45,drum+2,'#1218314d');
  }
  cupola(c,0,-ry*.095,rx-.75,ry*.905,light,body,shade,brass);
  c.fillStyle=ink;c.fillRect(-3,-ry-1.4,6,2.1);
  c.fillStyle=brass;c.fillRect(-2.5,-ry-1,5,.65);
  c.fillStyle=shade;c.fillRect(-1.7,-ry-3,3.4,2);
  c.fillStyle=light;c.fillRect(-1.25,-ry-2.8,1,1.6);
  c.fillStyle=ink;c.fillRect(-2,-ry-3.7,4,.85);
  c.restore();
}
