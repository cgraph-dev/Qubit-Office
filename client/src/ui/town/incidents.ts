import { impact } from '../../art/town/clips';
import { pixelClip } from '../../art/town/pixel';
import { dragon } from './sky';
import { sideCar } from './vehicles';

type C = CanvasRenderingContext2D;
const unit = (t: number) => Math.min(1, Math.max(0, t));
export function guardianSite(id: string) {
  return id === 'castle' || id === 'cave' || id === 'dungeon';
}

// The same clock drives approach, ability poses and the impact frame.
export function guardPose(age: number) {
  return age < 3.6 ? 'raise_hand' : age < 4.45 ? 'use' : age < 5 ? 'raise_hand' : 'cheer';
}

export function guardian(c: C, id: string, age: number, actorX: number) {
  if (age < 1.6 || age > 6.2) return;
  const side = Math.sign(actorX) || 1;
  const recoil = [3.96, 4.93].reduce((v, hit) => v + Math.sin(Math.PI * unit((age - hit) / .32)), 0);
  const breath = age > 2.85 && age < 3.55 ? Math.sin(Math.PI * (age - 2.85) / .70) : 0;
  const k = unit((age - 1.6) / 1.15) * unit((6.2 - age) / 1.1);
  const x = -side * (24 + 9 * recoil),
    y = -21 - k * (30 + Math.sin(age * 5) * 4);
  c.save();
  c.fillStyle = '#24153155';
  c.beginPath();
  c.ellipse(x, 0, 20 * k, 4 * k, 0, 0, Math.PI * 2);
  c.fill();
  c.translate(x, y);
  c.rotate(side * -.2 * recoil);
  c.scale(side * k, k);
  if (id === 'castle') dragon(c, 0, 0, age, 1.05, breath);
  else pixelClip(c, id === 'cave' ? 'slime' : 'bat', 0, 0, age, 1.05);
  c.restore();
  if (id === 'castle' && breath > 0) {
    c.save();
    const mouth = x + side * 31;
    for (let i = 0; i < 26; i++) {
      const u = (age * 3.4 + i / 26) % 1;
      const spread = Math.sin(age * 19 + i * 13) * u * 7;
      c.fillStyle = '#ff673ab5';
      c.beginPath();
      c.arc(mouth + (actorX - mouth) * u + spread, y + 3 + (-22 - y) * u, (3 + 4 * u) * breath, 0, Math.PI * 2);
      c.fill();
    }
    c.beginPath();
    c.moveTo(mouth, y + 3);
    c.quadraticCurveTo(mouth + side * 4, y + 15, actorX, -21);
    c.lineWidth = 3 * breath;
    c.strokeStyle = '#fff493';
    c.stroke();
    c.strokeStyle = '#a1faff';
    c.lineWidth = 2 * breath;
    c.beginPath();
    c.arc(actorX, -10, 14, Math.PI, 2 * Math.PI);
    c.stroke();
    c.restore();
  }
  pixelClip(c, 'guard', actorX, -14, age - 2.85, 0.58);
  for (const start of [3.55, 4.52]) {
    const f = unit((age - start) / 0.41);
    if (f > 0 && f < 1) {
      c.save();
      c.strokeStyle = start === 3.55 ? '#9dfbff' : '#ffce69';
      c.lineWidth = 2;
      c.beginPath();
      for (let j = 0; j <= 8; j++) {
        const a = Math.max(0, f - j * 0.045);
        c.lineTo(actorX + (x - actorX) * a, -17 + (y + 17) * a - 10 * Math.sin(Math.PI * a));
      }
      c.stroke();
      c.restore();
    }
    const hit = age - start - 0.41;
    pixelClip(c, 'strike', x, y, hit, 0.6);
    impact(c, x, y, hit, 0.82);
    if (hit>0 && hit<.85 && id==='castle') {
      c.save();
      const f=hit/.85;
      c.globalAlpha=(1-f)**.65;
      c.translate(-side*24,-51);
      c.strokeStyle=start===3.55?'#c2fffd':'#fff6ab';
      c.lineWidth=2*(1-f);
      c.beginPath();
      c.ellipse(0,0,42*Math.sqrt(f),24*Math.sqrt(f),0,0,Math.PI*2);
      c.stroke();
      for(let j=0;j<19;j++) {
        const a=j*2.4, r=(26+j%6*5)*f;
        c.save();
        c.translate(r*Math.cos(a),r*Math.sin(a)-43*f+65*f*f);
        c.rotate(a+f*7);
        c.fillStyle=['#813656','#ffc55c','#ff6942'][j%3];
        c.fillRect(-2,-1,j%4+2,2);
        c.fillStyle='#fff4ae';
        c.fillRect(-2,-1,2,1);
        c.restore();
      }
      c.restore();
    }
  }
}

// The demo meteor only raises dust. The garage stays fixed to its foundations.
export function collapse(age: number) {
  return Math.min(unit((age - 2.5) / 1.35) ** 2, unit((8.5 - age) / 2.5));
}
export function meteor(c: C, age: number, rise: number) {
  if (age < 0.6 || age > 8.5) return;
  const f = unit((age - 0.6) / 1.9);
  c.save();
  c.translate(0, -rise);
  if (age < 2.5) {
    c.fillStyle = '#361e3c66';
    c.beginPath();
    c.ellipse(94 * (1 - f), 0, 3 + 9 * f, 2 + 3 * f, 0, 0, Math.PI * 2);
    c.fill();
    c.translate(94 * (1 - f), -170 * (1 - f));
    for (let i = 12; i >= 0; i--) {
      c.fillStyle = i > 6 ? '#fb684777' : i > 1 ? '#ffaf47' : '#fff79d';
      c.beginPath();
      c.arc(i * 2.7, -i * 5, 12 - i * 0.85, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#653a43';
    c.beginPath();
    c.arc(0, 0, 8, 0, Math.PI * 2);
    c.fill();
    c.rotate(age * 6);
    c.fillStyle = '#a85542';
    c.fillRect(-6, -4, 7, 6);
    c.strokeStyle = '#ffae45';
    c.stroke(new Path2D('M-6 5L0 2L-2 -2L3 -7M0 2L7 3'));
  } else if (age < 4) {
    const u = (age - 2.5) / 1.5;
    c.save();
    c.globalAlpha *= (1 - u) ** 2;
    c.strokeStyle = '#ffe587';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, 0, u * 96, u * 33, 0, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 24; i++) {
      const theta = i * 2.4;
      const d = (46 + i * 2) * u;
      const h = (32 + i % 6 * 6) * 4 * u * (1 - u);
      const x = Math.cos(theta) * d, y = Math.sin(theta) * d * .44 - h;
      c.fillStyle = '#573047';
      c.fillRect(x, y, 4, 4);
      c.fillStyle = i % 2 ? '#ff8744' : '#fff498';
      c.fillRect(x, y, 3, 2);
    }
    c.restore();
  }
  impact(c, 0, 0, age - 2.5, 2);
  c.restore();
  const depth = collapse(age);
  if (depth > 0)
    for (let i = 0; i < 22; i++) {
      const u = (age * 0.83 + i * 0.67) % 1;
      c.fillStyle = i % 2 ? '#f4e3b58c' : '#57446380';
      c.beginPath();
      c.arc(((i * 71) % 130) - 65, -10 - u * 70 * depth, (3 + 7 * u) * depth, 0, Math.PI * 2);
      c.fill();
    }
}

// A staged low-speed bumper collision in the airport car park. No live
// traffic paths or crossing priorities are modified by this vignette.
export function parkingIncident(c: C, time: number) {
  const t = time % 34;
  if (t > 10) return;
  const roll = unit(t / 3),
    bounce = Math.sin(unit((t - 3) / 0.6) * Math.PI);
  const away = unit((t - 6) / 4);
  // The west aisle spans 2111–2177. Both cars must clear the solar
  // canopy, the parking boundary and the striped pedestrian spine.
  const gap = 9 + 12 * (1 - roll) ** 1.4 + 2 * bounce + 12 * away;
  c.save();
  c.translate(2144, 59);
  c.globalAlpha = Math.min(unit(t * 2), unit(10 - t));
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(sign * gap, 0);
    c.rotate(-sign * bounce * 0.11);
    sideCar(c, sign < 0 ? 2 : 4, sign > 0, gap, t > 2.65 && t < 6);
    c.restore();
  }
  impact(c, 0, -3, t - 3, 0.74);
  if (t > 3 && t < 6)
    for (let i = 0; i < 7; i++) {
      const u = (t + i / 7) % 1;
      c.fillStyle = '#ffedcd8c';
      c.beginPath();
      c.arc(4 * Math.sin(i + t), -4 - u * 14, 3 * u, 0, Math.PI * 2);
      c.fill();
    }
  c.restore();
}
