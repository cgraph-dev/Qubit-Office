export function drawRallyBall(
  ctx: CanvasRenderingContext2D,
  left: number,
  right: number,
  y: number,
  elapsed: number,
) {
  const period = 1100;
  const ph = (elapsed % (period * 2)) / period;
  const u = ph < 1 ? ph : 2 - ph;
  const x = left + 9 + (right - left - 18) * u;
  const baseY = y - 9;
  const arc = Math.sin(Math.PI * ((u * 2) % 1)) * 6;
  ctx.fillStyle = 'rgba(30,40,60,0.35)';
  ctx.fillRect(Math.round(x) - 1, Math.round(baseY) + 1, 2, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(x) - 1, Math.round(baseY - arc) - 1, 2, 2);
}
