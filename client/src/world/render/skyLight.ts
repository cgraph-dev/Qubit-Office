import { currentWeather } from '../climate';
import { mix } from '../../art/core/color';
import { ambientAt, mixRgb, wrapHour } from './daylight';

// Hours in the solar colour cycle. Sunrise and sunset are 5.9 and 18.6.
// The horizon retains reflected light after the sun has left the sky.
const stops: [number, string, string, string][] = [
  [0, '#080d2c', '#202957', '#99caff'],
  [4.4, '#10173b', '#303963', '#9acbff'],
  [5.25, '#253568', '#b57299', '#ffa783'],
  [5.9, '#565295', '#ff9970', '#ffac62'],
  [6.65, '#7096c6', '#ffe5a7', '#ffd989'],
  [8.6, '#65ace1', '#ffecc7', '#fff2bc'],
  [12.25, '#318cd5', '#bbf5ff', '#fffde3'],
  [15.75, '#559ed1', '#fbe5be', '#ffe4a3'],
  [17.55, '#ac739c', '#ffbe65', '#ffab48'],
  [18.6, '#6c407d', '#ff784e', '#ff7841'],
  [19.25, '#312958', '#ac547e', '#ff8080'],
  [20.2, '#141a44', '#454476', '#adc7ff'],
  [24, '#080d2c', '#202957', '#99caff'],
];
export function skyLight(hour: number, weather = currentWeather()) {
  const h = wrapHour(hour);
  let i = 0;
  while (i < stops.length - 2 && stops[i + 1][0] <= h) i++;
  const a = stops[i],
    b = stops[i + 1],
    k = (h - a[0]) / (b[0] - a[0]);
  const cloud =
    weather === 'fog' ? 0.94 : weather === 'rain' ? 0.86 : weather === 'snow' ? 0.72 : weather === 'clouds' ? 0.58 : 0;
  const ambient = ambientAt(h);
  const gray = mix('#879fb6', '#1e2544', ambient.night);
  const progress = Math.max(0, Math.min(1, (h - 5.9) / 12.7));
  const elevation = progress === 1 ? 0 : Math.sin(progress * Math.PI);
  const warmth = Math.max(ambient.warm, (1 - elevation) * 0.44 * (1 - ambient.night)) * (1 - cloud);
  return {
    top: mix(mix(a[1], b[1], k), gray, cloud),
    horizon: mix(mix(a[2], b[2], k), mix('#dbe3eb', '#424765', ambient.night), cloud),
    direct: mix(a[3], b[3], k),
    progress,
    elevation,
    warmth,
    cloud,
    power: Math.min(1, elevation * 6) * (1 - cloud) ** 2,
  };
}

export function outdoorAmbient(hour: number, weather = currentWeather()) {
  const a = ambientAt(hour);
  const { cloud } = skyLight(hour, weather);
  if (cloud) {
    a.outside = mixRgb(a.outside, [155, 177, 200], cloud * (1 - a.night) * 0.65);
    a.inside = mixRgb(a.inside, [224, 235, 250], cloud * (1 - a.night) * 0.5);
    a.warm *= 1 - cloud;
  }
  return a;
}

// Screen-space sunlight, painted before labels, rain and emissive lights.
export function sunlight(c: CanvasRenderingContext2D, hour: number) {
  const light = skyLight(hour);
  if (light.warmth < 0.01) return;
  c.save();
  c.resetTransform();
  const { width: w, height: h } = c.canvas;
  const x = light.progress * w;
  const g = c.createRadialGradient(x, 0, 0, x, 0, Math.max(w * 0.8, h));
  g.addColorStop(0, light.direct + 'a0');
  g.addColorStop(0.42, light.direct + '45');
  g.addColorStop(1, light.direct + '00');
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = light.warmth * 0.78;
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.restore();
}
