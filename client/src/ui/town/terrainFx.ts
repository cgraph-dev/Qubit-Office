import { cityHeight, cityWidth } from './geography';
import { streetSurface } from './avenues';

/** Animated depth, wind and material pass drawn below lots and agents. */
export function drawTerrainFx(c: CanvasRenderingContext2D, time: number): void {
  const t = Number.isFinite(time) ? time : 0;
  c.save();
  c.beginPath(); c.rect(0, 0, cityWidth, cityHeight); c.clip();

  const roads = streetSurface();
  c.save(); c.lineCap = 'round'; c.globalCompositeOperation = 'screen';
  c.strokeStyle = '#d9f8e51c'; c.lineWidth = 2.4; c.setLineDash([26, 74]);
  c.lineDashOffset = -((t * 26) % 100); c.stroke(roads);
  c.strokeStyle = '#fff4bd14'; c.lineWidth = 1; c.setLineDash([8, 92]);
  c.lineDashOffset = (t * 17) % 100; c.stroke(roads); c.restore();

  let seed = 193847;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  c.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = 26 + next() * (cityWidth - 52), y = 35 + next() * 700;
    if (nearRoad(x, y) || y > 632 && y < 758) continue;
    const h = 2.5 + next() * 8;
    const sway = Math.sin(t * (1.3 + next() * .8) + x * .027 + y * .011) * (1.2 + h * .12);
    c.strokeStyle = '#1b3d2c52'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x + 1.8, y + 1.5); c.lineTo(x + sway + 2.5, y - h + 1.5); c.stroke();
    c.strokeStyle = i % 4 === 0 ? '#e5d58aaf' : i % 3 === 0 ? '#75b96bba' : '#2d744eab';
    c.lineWidth = .65 + (i % 3) * .2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + sway, y - h); c.stroke();
    if (i % 13 === 0) { c.fillStyle = '#fff3b48e'; c.beginPath(); c.arc(x + sway, y - h, 1.25, 0, Math.PI * 2); c.fill(); }
  }

  for (let i = 0; i < 48; i++) {
    const x = 1040 + next() * 1130, y = 742 + next() * 220, drift = Math.sin(t * .45 + i * 1.7) * 4;
    c.strokeStyle = '#9b5b3b22'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + 12, y + drift + 5, x + 26, y + 2); c.stroke();
    c.strokeStyle = i % 3 ? '#ffe4a54d' : '#fff3c879'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y + drift, x + 26, y - 1); c.stroke();
  }

  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 34; i++) {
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
