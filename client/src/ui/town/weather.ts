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
