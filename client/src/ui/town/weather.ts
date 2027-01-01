import {wet} from './wetPixels';
import {outdoorAmbient,sunlight} from '../../world/render/skyLight';

import {

  effectiveHour,
  localHour,
  parseHourParam,
  rgbCss,
  type DaylightMode,
} from '../../world/render/daylight';
export { weather } from '../../world/render/weather';
const override = parseHourParam(typeof location === 'undefined' ? null : location.search);
export function cityAmbient(mode: DaylightMode) {
  const date = new Date();
  const solar = effectiveHour(mode, override, date);
  const ambient = {...outdoorAmbient(solar),solar};
  // Schedules and the clock use civil time, even when the sun sets early.
  if (mode === 'auto' && override === null) ambient.hour = localHour(date);
  return ambient;
}
export function cityLight(
  c: CanvasRenderingContext2D,
  mode: DaylightMode,
  a = cityAmbient(mode),
  floodlit?: Path2D,
) {
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = rgbCss(a.outside);
  c.globalAlpha = .90 - .29 * a.night;
  const view = c.getTransform();
  const x=-view.e/view.a,y=-view.f/view.d,w=c.canvas.width/view.a,h=c.canvas.height/view.d;
  if(floodlit){
    // Retain surface contrast under artificial light. Applying white on
    // top of a darkened actor also bleaches its outlines and shadows.
    const outside=new Path2D(floodlit);
    outside.rect(x,y,w,h);
    c.fill(outside,'evenodd');
    c.globalAlpha*=1-.79*a.night;
    c.fill(floodlit);
  }else c.fillRect(x,y,w,h);
  sunlight(c,a.solar);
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
  const view=c.getTransform();
  if (rain) for (const [x,y] of stops) {
    const u=x*view.a+view.e,v=y*view.d+view.f;
    if(u < -28*view.a || v < -18*view.d || u>c.canvas.width+22*view.a || v>c.canvas.height+36*view.d)continue;
    c.fillStyle='#284d765e';
    c.beginPath();
    c.ellipse(x+6,y+6,19,4,0,0,Math.PI*2);
    c.fill();
    c.fillStyle=night>.35 ? '#ffdb8780' : '#a6ebff9c';
    c.fillRect(x+14,y+5,4,2);
    if(sparse||view.a<.55)continue;
    const time=t+Math.abs(x*.043+y*.081)%2;
    // The puddle is a shallow mirror of the shelter, broken by two drops.
    c.save();
    c.clip();
    for(let i=0;i<7;i++){
      const drift=Math.sin(time*4+i*2.7);
      c.fillStyle=i%3?'#97e3fd5e':night>.35?'#ffd88ea8':'#e0f6ff90';
      c.fillRect(x-9+drift,y+2+i,5+drift,1);
      c.fillRect(x+11-drift*2,y+2+i,7-drift,.85);
    }
    for(const offset of [-4,12]){
      const phase=(time*1.6+(offset+4)*.03)%1;
      c.strokeStyle='rgba(199,238,255,'+(1-phase)*.82+')';
      c.lineWidth=.85;
      c.beginPath();
      c.ellipse(x+offset,y+6,1+phase*8,.4+phase*2,0,0,Math.PI*2);
      c.stroke();
    }
    c.restore();
    wet(c,'rain',x+6,y+6,time,.48,.9);
  }
  c.restore();
}
