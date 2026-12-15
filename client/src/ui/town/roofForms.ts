// Orthographic architectural forms. Local y increases towards the street.
// Draw the visible top first, then its front fascia and cast shadow.
type C = CanvasRenderingContext2D;
const ink = '#201d35';
function plane(c: C, fill: string, ...points: number[]) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
  c.closePath();
  c.fill();
}

export function ledge(c: C, x: number, y: number, w: number, depth: number, face: string, edge: string) {
  const d = Math.min(depth * 0.62, w * 0.2);
  c.save();
  c.translate(x, y);
  plane(c, ink, 0,0, d,-depth, w-d,-depth, w,0, w,2, 0,2);
  plane(c, face, 1,-0.5, d+0.5,1-depth, w-d-0.5,1-depth, w-1,-0.5);
  plane(c, '#ffefaf55', 1,0, d+0.5,1-depth, w*0.4,1-depth, w*0.3,0);
  plane(c, '#15162b66', w-d-1,1-depth, w-1,0, w-d*2,0);
  c.fillStyle = edge;
  c.fillRect(0.6,0,w-1.2,0.9);
  c.fillStyle = '#17132e66';
  c.fillRect(1,2,w-2,depth*0.4);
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
  plane(c,'#2319337f',w,0,w+d,d,w+d,h-d,w,h);
  plane(c,'#ffd99866',0,0,d*.45,d*.6,d*.45,h,0,h);
  c.fillStyle='#1d172e44';
  c.fillRect(w-d*.7,0,d*.7,h);
  c.fillRect(0,0,w,d*.6);
  c.restore();
}
