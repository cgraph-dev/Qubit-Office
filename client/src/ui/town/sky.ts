import { fly } from './flight';
import { ghostOffset } from './effects';
export function dragon(c: CanvasRenderingContext2D, x: number, y: number, t: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const flap = Math.sin(6 * t);
  function poly(pts: number[], fill: string) {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = '#352841';
    c.lineWidth = 1.5;
    c.stroke();
  }
  // The wrist leads the wing tip. Fold the outer fingers on the upstroke.
  const wing = (far: boolean) => {
    const lift = far ? Math.sin(6*t+.42) : flap;
    const wrist = -16-lift*10, tip = -16-14*Math.sin(6*t-.45);
    c.save();
    if (far) c.translate(-6,-3);
    poly([6,1, 1,wrist, -20,tip-5, -15,tip+3, -26,tip+8, -15,wrist+10, -13,1, -6,-2, 0,4], far ? '#77324d' : '#bf3646');
    poly([5,1, 0,wrist, -20,tip-5, -3,wrist+5, -13,0, 0,wrist+7], far ? '#c86646' : '#ffbb52');
    poly([-3,wrist+3, -24,tip+8, -8,wrist+8],far?'#933148':'#fc8143');
    c.restore();
  };
  wing(true);
  const tail = Math.sin(t*3)*6;
  poly([1,1,-17,4,-32,tail+2,-40,tail-3,-37,tail+5,-22,tail+8,0,9], '#db5345');
  poly([-37,tail+4,-44,tail-6,-34,tail-3,-31,tail+1], '#ffc24e');
  for (let j=0;j<4;j++) {
    const x=-27+j*5, y=4+tail*(4-j)/6;
    poly([x,y,x-3,y-5,x+4,y], '#ffbb54');
  }
  poly([21,-5,9,-7,-5,-4,-12,4,-2,10,10,8,18,3], '#db5247');
  poly([-6,6,6,4,14,-3,19,0,10,8,0,10], '#ffca66');
  for (const x of [-7,6]) {
    const y=12+Math.sin(6*t+x)*1.3;
    poly([x,6,x-3,y,x+1,y+1,x+5,6], '#a73448');
    poly([x-3,y,x+2,y-2,x+4,y+1], '#fff0bd');
  }
  wing(false);
  poly([10, 1, 10, -9, 6, -16, 16, -11, 23, -12, 25, -7, 31, -5, 30, 1, 21, 3], '#dc5147');
  poly([11,-9,4,-18,17,-11], '#ffd472');
  poly([18,-11,15,-17,23,-12], '#ffd472');
  poly([11,-4,4,-7,7,-1,12,1], '#fd984a');
  c.fillStyle = '#ffedab';
  c.fillRect(17, -8, 6, 5);
  c.fillRect(22, 0, 6, 2);
  c.fillStyle = '#30213e';
  c.fillRect(21, -8, 2, 4);
  c.fillRect(27,-4,1.5,1.5);
  if (t%4 < .13) c.fillRect(17,-8,6,5);
  c.fillStyle = '#fff';
  c.fillRect(20,-8,1.4,1.4);
  c.restore();
}
export function sky(c: CanvasRenderingContext2D, t: number, airport: readonly number[], width: number) {
  const a = ghostOffset(t);
  dragon(c, Math.round((t * 32 + 815) % (width + 120)) - 60, 66 + a.y, t);
  for (let i = 0; i < 8; i++) {
    const x = ((t * 38 + i * 121) % (width+40)) - 20,
      y = 800 + Math.sin(i * 15 + t) * 9;
    const beat = t*6+i, lift = Math.sin(beat)*6;
    c.save();
    c.translate(x,y);
    c.lineJoin = 'round';
    c.lineWidth = 1;
    c.strokeStyle = '#223657';
    for (const d of [-1,1]) {
      const tip = d * (4+lift);
      c.fillStyle = d>0 ? '#eaf6ff' : '#9eb6cc';
      c.beginPath();
      c.moveTo(-2,1);
      c.lineTo(-7,tip);
      c.lineTo(-2,tip*.85);
      c.lineTo(3,0);
      c.fill();
      c.stroke();
      c.fillStyle='#455879';
      c.fillRect(-7,tip-1,3,1.8);
    }
    c.fillStyle='#fffdf2';
    c.fillRect(-4,-1,9,3);
    c.fillRect(3,-3,4,4);
    c.fillStyle='#253550';
    c.fillRect(5,-2,1,1);
    c.fillStyle='#ffae3e';
    c.fillRect(7,-1,3,1.5);
    c.restore();
  }
  fly(c, t, airport, width);
}
