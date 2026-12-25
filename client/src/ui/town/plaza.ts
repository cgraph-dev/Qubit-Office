import { groundFinish } from '../../art/town/surfaces';
import {fountain} from './fountain';
import { holiday } from './holiday';
import type { StreetLayer } from './frontage';

type C = CanvasRenderingContext2D;

// Local coordinates are centred on the basin. The arcades open at the
// four compass points, leaving the full perimeter walk outside the beds.
export function plaza(c: C, x: number, y: number, w: number, h: number): StreetLayer {
  const cy = y - h / 2;
  c.save();
  c.translate(x, cy);
  function circle(radius: number, color: string, dy = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, dy, radius, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 13);
  c.clip();
  c.fillStyle=groundFinish(c,'civic');
  c.fillRect(-w/2,-h/2,w,h);
  // Pale radial paving around the basin, with a continuous edge at each
  // compass opening instead of a second ornamental ring of dots.
  circle(39, '#806f65');
  circle(38, '#fff3d4');
  circle(37, '#ebd9b8');
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    c.strokeStyle='#baa585';
    c.lineWidth=.55;
    c.beginPath();
    c.moveTo(29*Math.cos(a),29*Math.sin(a));
    c.lineTo(37*Math.cos(a),37*Math.sin(a));
    c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    for (const [pad, col] of [
      [0, '#85664e'],
      [1, '#ffedbe'],
      [3, '#355d49'],
      [4, '#649a48'],
    ] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(13 + pad, 49 - pad);
      c.lineTo(13 + pad, 40 + pad / 2);
      c.quadraticCurveTo(32 + pad, 33 + pad, 40 + pad / 2, 13 + pad);
      c.lineTo(49 - pad, 13 + pad);
      c.arcTo(49 - pad, 49 - pad, 13 + pad, 49 - pad, 8);
      c.fill();
    }
    for (let n = 0; n < 34; n++) {
      const u = 19 + ((n * 17) % 25),
        v = 19 + ((n * 11) % 25);
      if (u + v < 65) continue;
      c.fillStyle = ['#ffbb6e', '#ffebbc', '#f07a87', '#a0c95d'][n % 4];
      c.fillRect(u, v, 1.8, 1.7);
    }
  }
  // A deep blue reflecting pool with a stepped limestone lip. The
  // southern reveal gives the rim thickness in the projected ground plane.
  circle(30, '#46344650', 3);
  circle(29, '#24334d', 2);
  circle(28, '#a47655', 1);
  circle(28, '#fff6db');
  circle(26, '#c6b7a2');
  circle(25, '#fff3d1');
  circle(24, '#193764');
  circle(23, '#175597');
  circle(21, '#207dd2',1);
  circle(17, '#2da9ed',1);
  circle(12, '#64dcff',1);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    for(const [u,v] of [[-8,20],[3,18],[-13,14]]){
      c.fillStyle='#b8f5ff';
      c.fillRect(u,v,3,.65);
    }
  }
  c.restore();
  return {
    x: x * 2,
    y: cy * 2,
    paint(ctx, t, _open, _night, _drill, _visitors, _age, theme = 'none') {
      ctx.save();
      ctx.translate(x * 2, cy * 2);
      ctx.save();
      ctx.scale(3.2,4.2);
      fountain(ctx,t,_night??0);
      ctx.restore();
      holiday(ctx, 'square', theme, t, w, h);
      ctx.restore();
    },
  };
}
