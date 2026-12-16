import { entryLight } from './lamplight';
import {
  ambientAt,
  effectiveHour,
  parseHourParam,
  rgbCss,
  type DaylightMode,
} from '../../world/render/daylight';
import { pixelClip } from '../../art/town/pixel';
const override = parseHourParam(typeof location === 'undefined' ? null : location.search);
export function cityAmbient(mode: DaylightMode) {
  return ambientAt(effectiveHour(mode, override, new Date()));
}
export function cityLight(
  c: CanvasRenderingContext2D,
  mode: DaylightMode,
  lots: Record<string, number[]>,
  a = cityAmbient(mode),
) {
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = rgbCss(a.outside);
  c.globalAlpha = 0.37;
  const view = c.getTransform();
  c.fillRect(-view.e / view.a, -view.f / view.d, c.canvas.width / view.a, c.canvas.height / view.d);
  if (a.night > 0.01) {
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.73 * a.night;
    for (const [id, lot] of Object.entries(lots)) {
      if (
        [
          'forest',
          'garden',
          'farm',
          'court',
          'football',
          'park',
          'cave',
          'cemetery',
          'beach',
          'marina',
          'pool',
          'dungeon',
          'trailers',
        ].includes(id)
      )
        continue;
      const { x, y, radius } = entryLight(id, lot);
      if ((x + radius) * view.a + view.e < 0 || (x - radius) * view.a + view.e > c.canvas.width ||
          (y + radius) * view.d + view.f < 0 || (y - radius) * view.d + view.f > c.canvas.height) continue;
      const glow = c.createRadialGradient(x, y, 2, x, y, radius);
      glow.addColorStop(0, ['redstreet', 'cabaret', 'arcade', 'alley'].includes(id) ? '#ff3382' : '#ffa544');
      glow.addColorStop(1, '#ffb45100');
      c.fillStyle = glow;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  c.restore();
}
// PixelFX rain depth layers and snow gusts. Attribution in city-notices.txt.
export function weather(c: CanvasRenderingContext2D, mode: string, clock: number, quiet: boolean, sparse = false) {
  if (mode === 'fog' || mode === 'clouds') {
    c.save();
    c.resetTransform();
    c.fillStyle = mode === 'fog' ? '#e5eef849' : '#20365433';
    c.fillRect(0,0,c.canvas.width,c.canvas.height);
    if (!sparse) for(let j=0;j<6;j++){
      const radius=c.canvas.width*.32;
      const x=((j*.613+(quiet?0:clock)*(.009+j*.001))%1)*c.canvas.width*1.7-radius;
      const y=c.canvas.height*(.1+.16*j);
      const veil=c.createRadialGradient(x,y,0,x,y,radius);
      veil.addColorStop(0,mode==='fog'?'#f5fbff3d':'#181d392c');
      veil.addColorStop(1,'#bccdff00');
      c.fillStyle=veil;
      c.fillRect(x-radius,y-radius,2*radius,2*radius);
    }
    c.restore();
    return;
  }
  if (mode !== 'rain' && mode !== 'snow' && mode !== 'fireflies' && mode !== 'leaves') return;
  c.save();
  c.resetTransform();
  const { width: w, height: h } = c.canvas;
  if (mode === 'rain' || mode === 'snow') {
    c.fillStyle = mode === 'snow' ? '#bbdcff20' : '#18375a39';
    c.fillRect(0, 0, w, h);
  }
  // Weather lives in screen pixels. Offset each band to avoid vertical columns.
  c.imageSmoothingEnabled = false;
  c.globalAlpha = (mode === "rain" ? 0.62 : 0.8) * (sparse ? .45 : 1);
  // The atlas contains splash frames. Draw falling streaks independently
  // so downsampling thin pixels cannot erase the rain at overview zoom.
  if (mode === 'rain') {
    const dpr = Math.max(1, Math.min(2, w / (c.canvas.clientWidth || w)));
    const time = quiet ? 0 : clock;
    const wind=.24+.075*Math.sin(time*.85)+.03*Math.sin(time*2.1);
    for (let layer = 0; layer < 2; layer++) {
      const length = (layer ? 10 : 6) * dpr;
      const count = Math.min(900, Math.ceil(w * h / (dpr * dpr * (sparse ? 8500 : 4900))));
      c.globalAlpha = layer ? 0.72 : 0.42;
      c.strokeStyle = layer ? '#d9faff' : '#9ad9ff';
      c.lineWidth = dpr * (layer ? 1.15 : 0.85);
      c.beginPath();
      for (let i = 1; i <= count; i++) {
        const seed = i + layer * 937;
        const y = (seed * 0.754877666 * h + time * dpr * (340 + 225 * layer + seed % 61)) % (h + length);
        const x = (seed * 0.56984029 * w + w + h - y * wind) % (w + length);
        c.moveTo(x, y - length);
        c.lineTo(x - length * wind, y);
      }
      c.stroke();
    }
    c.globalAlpha = sparse ? 0.32 : 0.62;
  }
  const scale = mode === 'rain' ? 0.75 : 1;
  for (let row = 0; row * 180 * scale < h; row++) {
    const shift = (row * 124) % 320;
    for (let x = -shift; x * scale < w; x += 320) {
      pixelClip(c, mode, (x + 160) * scale, (row * 180 + 170) * scale, quiet ? 0 : clock, scale);
    }
  }
  c.restore();
}

// World coordinates. Rain leaves short reflections outside the shelter posts,
// while the stone quay catches light from the water even in clear weather.
export function bankAndPuddles(c: CanvasRenderingContext2D, stops: readonly (readonly number[])[],
  rain: boolean, t: number, night: number, sparse: boolean) {
  c.save();
  c.fillStyle = night > .4 ? '#a0dfff77' : '#dcffff9c';
  for (let i=0;i<28;i++) {
    const x = 850 + i*20;
    const wave = Math.sin(i*1.6+t*2);
    c.fillRect(x+wave*3,1288+Math.cos(i+t*2)*2,6+3*wave,1.5);
  }
  if (rain) for (const [x,y] of stops) {
    c.fillStyle='#284d765e';
    c.beginPath();
    c.ellipse(x+6,y+6,19,4,0,0,Math.PI*2);
    c.fill();
    c.fillStyle=night>.35 ? '#ffdb8780' : '#a6ebff9c';
    c.fillRect(x+14,y+5,4,2);
    if(sparse)continue;
    const phase = (t*1.6+Math.abs(x)/53)%1;
    c.strokeStyle='rgba(199,238,255,'+(1-phase)*.75+')';
    c.lineWidth=1;
    c.beginPath();
    c.ellipse(x+2,y+6,1+phase*9,.4+phase*2,0,0,Math.PI*2);
    c.stroke();
  }
  c.restore();
}
