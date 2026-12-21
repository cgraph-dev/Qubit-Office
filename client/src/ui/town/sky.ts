import { gull } from './seaLife';
import { fly } from '../../art/town/flight';
import { ghostOffset } from './effects';
export function dragon(c: CanvasRenderingContext2D, x: number, y: number, t: number, size = 1, jaw = 0) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const flap = Math.sin(6 * t);
  // Counter-rotate the chest as the wings load up.
  c.translate(0, -1.6*Math.cos(6*t));
  c.rotate(.065*Math.sin(6*t-.6));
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
    c.scale(1.16,1.12);
    poly([6,1, 1,wrist, -20,tip-5, -15,tip+3, -26,tip+8, -15,wrist+10, -13,1, -6,-2, 0,4], far ? '#77324d' : '#bf3646');
    poly([5,1, 0,wrist, -20,tip-5, -3,wrist+5, -13,0, 0,wrist+7], far ? '#c86646' : '#ffbb52');
    poly([-3,wrist+3, -24,tip+8, -8,wrist+8],far?'#933148':'#fc8143');
    c.lineWidth=.85;
    for (let j=0;j<4;j++) {
      c.beginPath();
      c.moveTo(0,wrist+1);
      c.quadraticCurveTo(-4-j*2,wrist+4,-13-j*3,j===3?tip+7:wrist+9-j*2);
      c.strokeStyle=far?'#6c2a43':'#8c2339';
      c.stroke();
    }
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
  for (let i = 0; i < 5; i++) {
    const u = -12 + i * 5;
    poly([u, 3, u + 2, 6, u + 4, 3], '#ff9944');
  }
  for(let i=0;i<6;i++) {
    c.fillStyle=i%2?'#ff8b46':'#e56f46';
    c.fillRect(4+i*2,-2+Math.sin(i)*1.5,2,2);
  }
  wing(false);
  c.save();
  c.translate(10,0);
  c.rotate(.1*Math.sin(t*2.7)+jaw*.13);
  c.translate(-10,0);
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
  poly([13,-9,24,-11,19,-8],'#ffb537');
  c.fillStyle='#ffdfa1';
  c.fillRect(25,-6,4,1);
  c.fillRect(12,-2,3,1);
  if (t % 4 < .13) {
    c.fillStyle = '#dc5147';
    c.fillRect(17, -8, 6, 5);
    c.fillStyle = '#30213e';
    c.fillRect(17, -6, 6, 1);
  } else {
    c.fillStyle = '#fff';
    c.fillRect(20, -8, 1.4, 1.4);
  }
  if (jaw > 0) {
    poly([19, 0, 30, 0, 29, 1 + jaw * 6, 20, 3], '#812641');
    poly([20, 2, 29, 1 + jaw * 6, 26, 4 + jaw * 6, 18, 3], '#ffb440');
  }
  c.restore();
  c.restore();
}

// Stagger fishing dives across the flock. Keep the shadow on the water.
export function gullFlight(t: number, i: number, width: number) {
  const phase = (t + 13 - i * .48) % 13;
  const dive = Math.max(0, 1 - Math.abs(phase - 6) / 2);
  const height = (31 + Math.abs(4 - i) * 4 + 4 * Math.sin(t + i)) * (1 - dive * dive * (3 - 2 * dive));
  const x = ((t * 38 + i * 47 + 12 * Math.sin(phase * 2 * Math.PI / 13)) % (width + 60)) - 30;
  return { x, height, phase };
}

export function sky(c: CanvasRenderingContext2D, t: number, airport: readonly number[], width: number, mapHeight: number, night = 0) {
  const a = ghostOffset(t);
  const x = (t * 32 + 815) % (width + 120) - 60;
  const swoop = Math.max(0, Math.sin(t * .49)) ** 4;
  c.save();
  c.fillStyle = '#19244235';
  c.beginPath();
  c.ellipse(x + 10, 124, 19 + 8 * swoop, 5 + swoop, 0, 0, Math.PI * 2);
  c.fill();
  c.translate(x, 58 + a.y + 38 * swoop);
  c.rotate(.28 * Math.sin(.98 * t) * Math.sqrt(swoop));
  // Frost crystals and a warm ember wake follow each low pass.
  for(let i=0;i<18;i++) {
    const age=(t*1.35+i*.618)%1, dx=-38-age*55;
    c.globalAlpha=(1-age)*swoop;
    c.fillStyle=i%3?'#ffc458':'#fff4cd';
    c.fillRect(dx,Math.sin(i*9+t*3)*(5+age*10)-12*age,4-3*age,1.8);
  }
  c.globalAlpha=1;
  dragon(c, 0, 0, t, 1.52 - .19 * swoop, swoop*.6);
  c.restore();
  for (let i = 0; i < 8; i++) {
    const { x, height, phase } = gullFlight(t, i, width);
    const water = mapHeight - 42 + 9 * Math.sin(i * 4 + t * .24);
    c.save();
    c.fillStyle = '#14325460';
    c.beginPath();
    c.ellipse(x + height * .16, water, 7, 1.6, 0, 0, Math.PI * 2);
    c.fill();
    const u = phase - 6;
    if (u >= 0 && u < 1) {
      c.globalAlpha *= 1 - u;
      c.strokeStyle = '#c9ffff';
      c.beginPath();
      const splash = gullFlight(t - u, i, width);
      c.ellipse(splash.x, mapHeight - 42 + 9 * Math.sin(i * 4 + (t - u) * .24), 3 + u * 13, 1 + u * 4, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    c.save();
    c.translate(x,water-height);
    c.rotate(-.43*Math.sin(Math.PI*(phase-6)/2)*Math.max(0,1-Math.abs(phase-6)/2));
    gull(c, 0, 0, t * 6 + i, 1.24);
    if(u>0 && u<2.2 && i%3===0) {
      c.fillStyle='#ffb556';
      c.fillRect(7,0,2,4);
      c.fillRect(6,4,4,1);
    }
    c.restore();
  }
  fly(c, t, airport, width, night);
}
