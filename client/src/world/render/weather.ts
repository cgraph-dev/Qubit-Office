import { pixelClip } from '../../art/town/pixel';

// PixelFX rain depth layers and snow gusts. Attribution in city-notices.txt.
export function weather(c: CanvasRenderingContext2D, mode: string, clock: number, quiet: boolean, sparse = false, groundRain = false) {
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
    // City contacts are drawn under vehicles at actual street coordinates.
    if(groundRain){c.restore();return;}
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
