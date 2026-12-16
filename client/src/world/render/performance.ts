// One stage clock drives the performers, light cues and the little recital rooms.
type C = CanvasRenderingContext2D;
const ink = '#251933', brass = '#ffc65e';

function spot(c: C, x: number, colour: string) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(96, 7);
  c.lineTo(x - 24, 66);
  c.lineTo(x + 24, 66);
  c.fill();
  c.beginPath();
  c.ellipse(x, 66, 24, 4, 0, 0, Math.PI * 2);
  c.fill();
}

export function recital(c: C, t: number, solo = false) {
  c.save();
  const bar = t * Math.PI;
  const centre = 96 + Math.round(6 * Math.sin(bar / 4));
  spot(c, centre, '#ffefac57');
  if (!solo) spot(c, 129 + 7*Math.cos(bar/2), '#78d9ff4f');
  for (const violin of solo ? [false] : [true, false]) {
    const x = violin ? 129 : solo ? centre : centre - 22;
    const skin = violin ? '#bb7259' : '#ffca95';
    const dress = violin ? '#19888e' : '#bf3058';
    const beat = Math.sin(bar * 2 + Number(violin));
    const bow = Math.cos(bar / 4) < -.93;
    c.save();
    c.translate(x, 66);
    function rect(x: number, y: number, w: number, h: number, color: string) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function line(x: number, y: number, u: number, v: number, w: number, color: string) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(u, v);
      c.lineWidth = w; c.strokeStyle = color; c.stroke();
    }
    rect(-13, -2, 26, 3, '#24112e78');
    for(let i=0;i<16;i++){
      const radius = Math.floor(4+i*.52);
      rect(-radius-1, i-17, radius*2+2, 1, ink);
      rect(-radius, i-17, radius*2-2, 1, dress);
      rect(-radius+2, i-17, 2, 1, '#ffffff58');
    }
    rect(-11,-4,22,1,brass);
    c.translate(0,-17);
    c.rotate(bow ? -.41 : .065 * beat);
    rect(-6,-11,12,11,ink); rect(-5,-10,10,10,dress); rect(-5,-2,10,2,brass);
    rect(-8,-23,16,13,ink); rect(-6,-20,12,10,skin);
    rect(-5,-25,10,6,ink); rect(-6,-22,3,2,brass);
    for(const d of [-1,1]) {
      rect(3*d,-17,1,bow ? 1 : 2,ink); rect(7*d,-14,2,3,brass);
      line(d*5,-9,d*12,violin ? -7 : -10+d*beat*6,5,ink);
      line(d*5,-9,d*12,violin ? -7 : -10+d*beat*6,3,skin);
    }
    rect(-1,-13,3,bow || violin ? 1 : beat>0 ? 3 : 2,ink);
    if(violin) {
      line(-1,-10,17,-13,3,ink);
      rect(-2,-13,9,7,'#994926'); rect(-1,-12,7,3,brass);
      line(-11+beat*6,-4-beat*4,11+beat*6,-19-beat*4,2,'#fff5ce');
    } else {
      line(-8,0,-3,-11,2,ink); rect(-5,-12,4,4,'#35253f');
      rect(-5,-12,3,1,'#ffeece');
    }
    c.restore();
    if (!bow) for (let i=0;i<2;i++) {
      const k=(t*.72+i/2)%1;
      const u=Math.round(x+14+Math.sin(k*6)*4), v=Math.round(36-k*24);
      c.fillStyle=i ? brass : '#fff6db';
      c.fillRect(u,v,4,2);c.fillRect(u+3,v-6,1,6);c.fillRect(u+3,v-6,3,1);
    }
  }
  c.restore();
}

// Separate boulevard frontage with two window bays and a concierge counter.
export function nightLobby(c: C, t: number) {
  c.save();
  function r(x:number,y:number,w:number,h:number,fill:string){
    c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  r(0,0,192,80,ink);
  for(let i=0;i<12;i++) for(let j=0;j<3;j++)
    r(i*16,50+j*10,15,9,(i+j)%2 ? '#763951':'#503456');
  for(const x of [3,136]) {
    r(x,3,53,47,'#d58b7a');r(x+2,5,49,43,'#251f45');
    for(let j=0;j<10;j++){
      const h=7+(j*19+x)%24;
      r(x+3+j*5,47-h,4,h,'#503963');
      for(let k=0;k<h-3;k+=5) r(x+4+j*5,46-h+k,2,2,(j+k)%3 ? '#ef7a9d':brass);
    }
    r(x+26,5,2,44,ink); r(x+1,17,51,2,ink);
    for(const dx of [6,43]){
      r(x+dx,4,2,46,'#ffb994');r(x+dx-2,14,6,9,'#fe5277');
    }
  }
  for(const x of [8,142]){
    r(x,57,42,13,ink);r(x+2,54,38,12,'#b74570');r(x+2,55,38,2,'#ff91ae');
    r(x+4,62,34,4,'#792e51');
  }
  r(59,4,74,45,'#552245'); r(61,6,70,41,ink);
  for(let i=0;i<12;i++) r(63+i*6,9,3,36,'#653856');
  const pulse=.5+.5*Math.sin(t*2);
  c.globalAlpha=.6+pulse*.4;
  for(const x of [29,163]){
    c.fillStyle='#ff4879'; c.beginPath(); c.moveTo(x,34);
    c.bezierCurveTo(x-25,18,x-7,13,x,22);c.bezierCurveTo(x+7,13,x+25,18,x,34);c.fill();
  }
  c.globalAlpha=1;
  for (const d of [-1,1]){
    const x=96+d*16;
    const lean=Math.round(Math.sin(t*1.6+d)*2);
    r(x-6+lean,17,13,19,ink);r(x-4+lean,21,9,8,d<0?'#e69873':'#ffd3ab');
    r(x-2+lean,24,1,2,ink);r(x+2+lean,24,1,2,ink);
    r(x-6,30,13,11,d<0?'#cb4267':'#8937a3');
    r(x-2,29,5,4,brass);
    r(x+7*d,31+lean,3,6,'#ffd3ab');
  }
  r(55,40,82,28,ink); r(56,41,80,4,brass);r(58,46,76,19,'#713854');
  for (let i=0;i<12;i++)r(61+i*6,47,2,17,'#a24e60');
  r(89,33,14,9,ink);r(90,34,12,6,'#72d3db');r(91,35,3+Math.floor(t*4)%8,1,'#f9ffff');
  r(76,67,40,13,'#b63463');r(79,67,2,13,brass);r(111,67,2,13,brass);
  c.restore();
}
