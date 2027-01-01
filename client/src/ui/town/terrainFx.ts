import { cityHeight, cityWidth } from './geography';


/** Windborne pollen drawn below lots and agents. */
export function drawTerrainFx(c: CanvasRenderingContext2D, time: number): void {
  const t = Number.isFinite(time) ? time : 0;
  const view = c.getTransform();
  const zoom = Math.min(4, Math.max(1, view.a / 1.15));
  const left = -view.e/view.a-4, right = (c.canvas.width-view.e)/view.a+4;
  const top = -view.f/view.d-4, bottom = (c.canvas.height-view.f)/view.d+4;
  if (bottom < 77 || top > 643 || right < 0 || left > cityWidth) return;
  c.save();
  c.beginPath(); c.rect(0, 0, cityWidth, cityHeight); c.clip();

  let seed = 193847;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < Math.floor(16 * zoom); i++) {
    const x = (next() * cityWidth + t * (5 + i % 4) * 8) % cityWidth;
    const y = 80 + next() * 560 + Math.sin(t + i) * 3, r = i % 5 === 0 ? 1.8 : .75;
    // Advance both random samples before culling so the wind stays in phase.
    if (x < left || x > right || y < top || y > bottom) continue;
    c.fillStyle = i % 3 ? '#dfffdc55' : '#fff2b855'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (i % 7 === 0) {
      c.strokeStyle = '#fff8c879'; c.lineWidth = .65;
      c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.moveTo(x, y - 3); c.lineTo(x, y + 3); c.stroke();
    }
  }
  c.restore();
}
