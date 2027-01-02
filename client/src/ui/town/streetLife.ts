import { flagMount } from './districtRoofs';
import { tools } from '../../world/render/drawingTools';
import { setback } from '../../art/town/forecourt';
import { groundPitch } from '../../art/town/projection';
import { serviceDoors } from './serviceDoors';
import { dispatchAt } from './dispatch';
import {chairAsset} from './outdoorSeats';
import { frontageStop } from './excursions';

export function streetSeat(id:string,x:number,y:number){
  const dx=frontageStop(id);
  if(!dx)return;
  return {...chairAsset(x-dx,y+setback(id),'down'),visitSite:id,half:11,above:14};
}

// Coordinates in doubled city units, origin at the step. Keep fixtures to
// the side of the errand stop, leaving the full centre of the pavement free.
export function streetLife(c: CanvasRenderingContext2D, id: string, t: number, w: number, h: number, fireLift = 0, bypass = false) {
  const dx = frontageStop(id);
  if (!dx) return;
  const ink = '#282638',
    gold = '#ffd483',
    white = '#ffefc4';
  const { box: r } = tools(c);
  const rect = (x: number, y: number, a: number, b: number, col: string) => {
    r(x, y, a, b, ink);
    r(x + 1, y + 1, a - 2, b - 2, col);
    r(x + 1, y + 1, a - 2, 1, '#ffffff82');
  };
  // The return stop sits on the pavement opposite the shop's fixture.
  // Leave the doorway and step between them clear.
  c.save();
  c.translate(-dx, setback(id) * groundPitch);
  r(-10, -2, 23, 4, '#1b243c60');
  for (const u of [-8, 6]) rect(u, -10, 3, 11, '#648094');
  for (let i = 0; i < 3; i++) rect(-10, -11 + i * 3, 20, 3, i === 2 ? '#ebb36c' : '#b87855');
  r(-10, -5, 20, 2, '#fcc987');
  c.restore();
  c.save();
  c.translate(dx + Math.sign(dx) * Math.min(14, w - 45), setback(id) * groundPitch - 1);
  r(-7, -3, 17, 3, '#21152f66');
  if (id === 'hospital') {
    // The patient visitor stops just beside the machine before lifting the bottle.
    rect(-8, -24, 16, 23, '#347aa2');
    rect(-6, -22, 12, 13, '#153858');
    for (const y of [-20, -15]) {
      for (const x of [-5, -2, 1]) {
        r(x, y, 2, 4, '#62dadd');
        r(x, y, 1, 1, white);
      }
      r(-5, y + 4, 10, 1, '#a3bbc8');
    }
    r(4, -18, 1, 3, Math.sin(t * 3) > 0 ? gold : white);
    rect(-5, -7, 10, 5, '#16283c');
  } else if (['cafe', 'market', 'restaurant', 'cinema'].includes(id)) {
    if (id === 'cafe' || id === 'restaurant') c.scale(0.78, 0.72);
    const col = id === 'market' ? '#338165' : '#c2463e';
    rect(-9, -12, 18, 10, col);
    for (const a of [-7, 5]) {
      rect(a, -5, 4, 5, '#988478');
      r(a, -25, 2, 14, ink);
    }
    for (let j = 0; j < 7; j++) {
      r(-10.5 + j * 3, -25, 3, 7, j % 2 ? white : col);
      r(-10.5 + j * 3, -24, 3, 2, '#ffecb24d');
    }
    r(-10, -13, 20, 2, '#dda15f');
    for (let i = 0; i < 4; i++) r(-6 + i * 3, -16 + (i % 2), 3, 3, i % 2 ? gold : white);
    if (id !== 'market')
      for (let i = 0; i < 3; i++) {
        const a = (t + i / 3) % 1;
        r(1 + Math.sin(a * 7) * 2, -16 - a * 7, 2, 2, '#fffeedbe');
      }
  } else if (['bank', 'exchange', 'tech', 'brokerage', 'arcade', 'studio', 'station', 'tower'].includes(id)) {
    rect(-8, -22, 16, 21, '#495976');
    rect(-7, -20, 14, 10, '#14283e');
    for (let j = 0; j < 5; j++) {
      const a = 2 + Math.floor(2 + 2 * Math.sin(t * 2 + j * 4));
      r(-5 + 2 * j, -12 - a, 1.5, a, j % 3 ? '#5df6cb' : '#ffb070');
    }
    r(-4, -8, 8, 2, white);
    r(3, -5, 2, 1, Math.sin(t * 6) > 0 ? '#84ffd5' : ink);
    if (id === 'brokerage') {
      for (let j = 0; j < 3; j++) {
        const on = Math.sin(t * 4 + j * 2.1) > 0;
        r(-5 + j * 4, -3, 2, 1, on ? '#ffcf83' : '#26354b');
      }
    }
  } else if (id === 'cabaret') {
    for (let j = 0; j < 4; j++) {
      const on = (Math.floor(t * 5) + j) % 4 === 0;
      r(-7 + j * 4, -4, 2, 2, on ? '#ff8ed2' : '#54244f');
    }
    r(-2, -8, 4, 1, Math.sin(t * 3) > 0 ? '#ffd48c' : '#8f2f75');
  } else if (['castle', 'dungeon', 'cave'].includes(id)) {
    rect(-5, -6, 10, 6, '#846289');
    rect(-3, -16, 6, 12, '#78688b');
    rect(-6, -18, 12, 4, '#aea5b2');
    for (let i = 0; i < 5; i++) {
      const p = (t * 1.25 + i / 5) % 1;
      r(-2 + Math.sin(p * 6) * 2, -19 - p * 9, 4 - p * 3, 5 - 3 * p, p < 0.6 ? '#8a6bfd' : '#bcfff5');
    }
  } else if (['hotel', 'depot', 'suburb'].includes(id)) {
    for (const x of [-9, 3]) rect(x, -10, 10, 10, '#ba814e');
    rect(-5, -19, 11, 10, '#ecbc79');
    r(-1, -18, 3, 8, white);
  } else {
    r(-6, -17, 2, 17, ink);
    r(4, -17, 2, 17, ink);
    rect(-8, -21, 16, 16, '#ab6c42');
    r(-6, -19, 12, 12, white);
    for (let j = 0; j < 3; j++) r(-4, -16 + j * 3, 8 - j, 1, j ? '#656075' : '#ae4143');
    r(-9, -22, 18, 3, '#3a5265');
  }
  c.restore();
  if (id === 'fire') serviceDoors(c, id, t, fireLift);
  if (id === 'depot') serviceDoors(c, id, t, dispatchAt(id, t, null, bypass).lift);
  if (id === 'castle') {
    // Bats leave the belfry and wheel around the two outer turrets.
    for (let i = 0; i < 3; i++) {
      const u = t * 1.3 + i * 2,
        x = Math.sin(u) * w * 0.73,
        y = -1.63 * h + Math.sin(u * 2) * h * 0.19;
      r(x - 2, y - 2, 5, 4, ink);
      for (const d of [-1, 1])
        for (let j = 0; j < 6; j++)
          r(x + d * (2 + j), y - 2 + j * Math.sin(u * 8) * 0.8, 2, 3 - j * 0.26, ink);
    }
  } else if (['hall', 'school', 'hotel', 'theatre', 'fire'].includes(id)) {
    const mount = flagMount(id,w,h);
    const pole = 2*mount.x-w, foot = 2*(mount.y-h);
    const top = foot-24;
    r(pole-3,foot-2,7,2,ink);
    r(pole-2,foot-2,5,.75,gold);
    r(pole,top,1.8,23,ink);
    r(pole+.4,top,.6,22,'#d7e8e4');
    r(pole-.5,top-1,3,3,gold);
    for(let j=0;j<13;j++){
      const fold=Math.sin(t*3-j*.44+w);
      const y=top+3+fold*j*.16;
      r(pole+1.8+j,y,1,10,id==='fire'?'#ad3945':'#214576');
      r(pole+1.8+j,y,1,10,fold>0?'#9bdcff24':'#13183144');
      r(pole+1.8+j,y+6,1,2,gold);
    }
  }
}
