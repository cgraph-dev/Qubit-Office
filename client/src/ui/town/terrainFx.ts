import { cityHeight, cityWidth } from './geography';
import { streetSurface } from './avenues';

/** Animated depth, wind and material pass drawn below lots and agents. */
export function drawTerrainFx(c: CanvasRenderingContext2D, time: number): void {
  const t = Number.isFinite(time) ? time : 0;
  const zoom = Math.min(4, Math.max(1, c.getTransform().a / 1.15));
  c.save();
  c.beginPath(); c.rect(0, 0, cityWidth, cityHeight); c.clip();

  const roads = streetSurface();
  c.save(); c.lineCap = 'round'; c.globalCompositeOperation = 'screen';
  // One continuous bevel keeps the road smooth at every bend. The previous
  // dashed pass looked like painted gradient lines and has been removed.
  c.strokeStyle = '#e9f1d51c'; c.lineWidth = 1.35; c.stroke(roads); c.restore();

  let seed = 193847;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  c.lineCap = 'round';
  const grassCount = Math.floor(120 * zoom);
  for (let i = 0; i < grassCount; i++) {
    const x = 26 + next() * (cityWidth - 52), y = 35 + next() * 700;
    if (nearRoad(x, y) || y > 632 && y < 758) continue;
    const h = 2.5 + next() * 8;
    const sway = Math.sin(t * (1.3 + next() * .8) + x * .027 + y * .011) * (1.2 + h * .12);
    c.strokeStyle = '#1b3d2c38'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x + 1.8, y + 1.5); c.quadraticCurveTo(x + sway * .4 + 2.5, y - h * .55, x + sway + 2.5, y - h + 1.5); c.stroke();
    c.strokeStyle = i % 4 === 0 ? '#e5d58a75' : i % 3 === 0 ? '#75b96b78' : '#2d744e78';
    c.lineWidth = .65 + (i % 3) * .2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sway * .4, y - h * .55, x + sway, y - h); c.stroke();
    if (i % 19 === 0) { c.fillStyle = '#fff3b45e'; c.beginPath(); c.arc(x + sway, y - h, .8, 0, Math.PI * 2); c.fill(); }
  }

  for (let i = 0; i < Math.floor(24 * zoom); i++) {
    const x = 1040 + next() * 1130, y = 742 + next() * 220, drift = Math.sin(t * .45 + i * 1.7) * 4;
    c.strokeStyle = '#9b5b3b18'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + 12, y + drift + 5, x + 26, y + 2); c.stroke();
    c.strokeStyle = i % 3 ? '#ffe4a538' : '#fff3c85c'; c.lineWidth = .8;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y + drift, x + 26, y - 1); c.stroke();
  }

  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < Math.floor(16 * zoom); i++) {
    const x = (next() * cityWidth + t * (5 + i % 4) * 8) % cityWidth;
    const y = 80 + next() * 560 + Math.sin(t + i) * 3, r = i % 5 === 0 ? 1.8 : .75;
    c.fillStyle = i % 3 ? '#dfffdc55' : '#fff2b855'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (i % 7 === 0) {
      c.strokeStyle = '#fff8c879'; c.lineWidth = .65;
      c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.moveTo(x, y - 3); c.lineTo(x, y + 3); c.stroke();
    }
  }
  c.restore();
}

function nearRoad(x: number, y: number): boolean {
  if ([328, 608, 592, 620].some(v => Math.abs(y - v) < 30)) return true;
  if ([972, 1278, 1611, 484, 306].some(v => Math.abs(x - v) < 28)) return true;
  return false;
}
