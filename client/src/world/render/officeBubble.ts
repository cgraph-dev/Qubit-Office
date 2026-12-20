export const UI_FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';
export const SAY_FONT = `500 10.5px ${UI_FONT}`;
export const BUBBLE_FONT = `500 11.5px ${UI_FONT}`;
export const SAY_H = 17;
export const BUBBLE_H = 20;
export const SAY_MAX_W = 170;
export const BUBBLE_MAX_W = 220;
export type Tone = 'info' | 'alert' | 'deliver' | 'shell' | 'say';

type PaintBubble={
  x:number;y:number;w:number;h:number;tone:Tone;alpha:number;
  lifted:boolean;chip:boolean;icon:string;fitted:string;
};
export type SceneLine={speaker?:string;x:number;y:number;text:string;speech:boolean;priority:number;alpha:number};
// Scene artwork is a texture, so send captions to the final screen-space overlay.
export const sceneLines=new WeakMap<HTMLCanvasElement,SceneLine[]>();

export function paintOfficeBubble(ctx:CanvasRenderingContext2D,b:PaintBubble,headX:number,now:number){
  const { x, y, w, h } = b;
  const tone = b.tone;
  const bg = tone === 'alert' ? '#ffcf4a' : tone === 'deliver' ? '#e2f0ff' : tone === 'shell' ? '#1d2433' : tone === 'say' ? '#ffffff' : '#fffdf8';
  const border = tone === 'alert' ? '#c58f10' : tone === 'deliver' ? '#7aa7d9' : tone === 'shell' ? '#4b5d7e' : tone === 'say' ? 'rgba(40,48,66,0.38)' : 'rgba(40,48,66,0.22)';
  const fg = tone === 'alert' ? '#3b2a00' : tone === 'deliver' ? '#17324f' : tone === 'shell' ? '#b9f6b4' : tone === 'say' ? '#1d2330' : '#232a36';
  const pulse = tone === 'alert' ? 1 + Math.sin(now / 160) * 0.035 : 1;
  ctx.save();
  ctx.globalAlpha = b.alpha;
  if (b.lifted) {
    // conector até a posição normal do rabicho (o balão subiu para desviar de outro)
    const tx = Math.max(x + 8, Math.min(x + w - 8, Math.round(headX)));
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx + 0.5, y + h);
    ctx.lineTo(tx + 0.5, y + 2 * h + 11);
    ctx.stroke();
  }
  if (pulse !== 1) {
    ctx.translate(headX, y + h);
    ctx.scale(pulse, pulse);
    ctx.translate(-headX, -(y + h));
  }
  const tailX = Math.max(x + 8, Math.min(x + w - 8, Math.round(headX)));
  // sombra
  ctx.fillStyle = 'rgba(16,20,32,0.22)';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, w, h, 7);
  ctx.fill();
  // corpo + rabicho
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tailX - 4.5, y + h - 1);
  ctx.lineTo(tailX, y + h + 5);
  ctx.lineTo(tailX + 4.5, y + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tailX - 4.5, y + h - 0.5);
  ctx.lineTo(tailX, y + h + 5);
  ctx.lineTo(tailX + 4.5, y + h - 0.5);
  ctx.stroke();
  ctx.fillStyle = bg;
  ctx.fillRect(tailX - 4, y + h - 2, 8, 2);
  // conteúdo
  ctx.font = tone === 'say' && !b.chip ? SAY_FONT : BUBBLE_FONT;
  ctx.fillStyle = fg;
  if (tone === 'say' && !b.chip && b.fitted) {
    ctx.textAlign = 'center';
    ctx.fillText(b.fitted, x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left';
  } else if (b.chip || !b.fitted) {
    ctx.textAlign = 'center';
    ctx.fillText(b.icon || '…', x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left';
  } else {
    let tx = x + 7;
    if (b.icon) {
      ctx.fillText(b.icon, tx, y + h / 2 + 1);
      tx += ctx.measureText(b.icon).width + 4;
    }
    ctx.fillText(b.fitted, tx, y + h / 2 + 1);
  }
  ctx.restore();
}
