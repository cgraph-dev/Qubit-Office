import { impact } from './clips';
import { pixelClip } from './pixel';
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
  const side = Math.sign(actorX);
  const k = unit((age - 1.6) / 1.15) * unit((6.2 - age) / 1.1);
  const x = -side * 24,
    y = -21 - k * (30 + Math.sin(age * 5) * 4);
  c.save();
  c.translate(x, y);
  c.scale(side * k, k);
  if (id === 'castle') dragon(c, 0, 0, age, 1.05);
  else pixelClip(c, id === 'cave' ? 'slime' : 'bat', 0, 0, age, 1.05);
  c.restore();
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
  }
}

// Visual drill in the demo depot. Use strips of the actual cached facade
// and rebuild from the plinth. The simulation owns no project/session data.
export function collapse(age: number) {
  return Math.min(unit((age - 2.5) / 1.35) ** 2, unit((8.5 - age) / 2.5));
}
export function meteor(c: C, age: number, rise: number) {
  if (age < 0.6 || age > 8.5) return;
  const f = unit((age - 0.6) / 1.9);
  c.save();
  c.translate(0, -rise);
  if (age < 2.5) {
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
  const gap = 13 + 66 * (1 - roll) ** 1.4 + 4 * bounce + 65 * away;
  c.save();
  c.translate(2140, 65);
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
