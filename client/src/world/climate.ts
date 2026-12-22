import { tr } from '../../../shared/i18n';

export const intervalMs = 30 * 60 * 1000;

export function conditions(code: number) {
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
  return code >= 45 ? 'fog' : code >= 2 ? 'clouds' : '';
}

// The forecast belongs to the application, not the lifetime of the map dialog.
export let choice: string | undefined;
export let message = '';
export const subscribers = new Set<() => void>();
function notify() {
  for (const update of subscribers) update();
}
export function currentWeather() {
  return choice === 'live' ? mode : choice ?? '';
}
export function weatherLabel(value = currentWeather()) {
  switch(value) {
    case 'fog': return tr('Neblina');
    case 'clouds': return tr('Nublado');
    case 'rain': return tr('Chuva');
    case 'snow': return tr('Neve');
    case 'leaves': return tr('Folhas de outono');
    case 'fireflies': return tr('Vaga-lumes');
    default: return tr('Céu limpo');
  }
}
let mode = '';
let sun: { rise: number; set: number } | undefined;

// Regional clock fallback, never a geolocation request. A live forecast has
// precedence. Unknown time zones keep the ordinary civil-hour cycle.
let bucharest = false;
let cached: { day:number; rise:number; set:number } | undefined;
export function bucharestSun(date: Date) {
  const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
  if (cached?.day===day) return cached;
  const n=(day-Date.UTC(date.getFullYear(),0,0))/86400000;
  const rad=Math.PI/180;
  const b=(n-81)*360/365*rad;
  const equation=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b);
  const dec=23.44*rad*Math.sin(b);
  const lat=44.43*rad;
  const halfDay=Math.acos((Math.sin(-.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))/rad*240;
  const noon=day/1000+(720-4*26.1-equation)*60;
  return cached={day,rise:noon-halfDay,set:noon+halfDay};
}
function regionalSun(date:Date){
  return bucharest ? bucharestSun(date) : undefined;
}

// Map local sunrise and sunset to the lighting palette's dawn and dusk.
// Keep twilight close to an hour, even on short winter days.
export function solarHour(date: Date, fallback: number): number {
  const times = sun && Math.abs(date.getTime()/1000-sun.rise)<86400 ? sun : regionalSun(date);
  if (!times) return fallback;
  const now = date.getTime() / 1000;
  const { rise, set } = times;
  const noon = (rise + set) / 2;
  if (Math.abs(now - noon) > 86400) return fallback;
  const offset = ((now - noon + 129600) % 86400 - 43200) / 3600;
  const halfDay = (set - rise) / 7200;
  if (offset < -halfDay) return Math.max(0, 5.9 + (offset + halfDay) * 1.4);
  if (offset > halfDay) return Math.min(24, 18.6 + (offset - halfDay) * 1.4);
  return 12.25 + 6.35 * offset / halfDay;
}
let timer: number | undefined;
let request: AbortController | undefined;
let next = 0;
const key = 'qubit-city-local-weather';
function stop() {
  window.clearTimeout(timer);
  request?.abort();
  request = undefined;
}
async function refresh() {
  if (choice !== 'live' || document.hidden || Date.now() < next) return;
  next = Date.now() + intervalMs;
  window.clearTimeout(timer);
  timer = window.setTimeout(refresh, intervalMs);
  request?.abort();
  const controller = (request = new AbortController());
  const timeout = window.setTimeout(() => controller.abort(), 25000);
  message = tr('Consultando clima local…');
  notify();
  try {
    const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 12000, maximumAge: 300000 }),
    );
    if (request !== controller) return;
    const params = new URLSearchParams({
      latitude: coords.latitude.toFixed(1),
      longitude: coords.longitude.toFixed(1),
      current: 'weather_code',
      daily: 'sunrise,sunset',
      timezone: 'auto',
      timeformat: 'unixtime',
      forecast_days: '1',
    });
    const res = await fetch('https://api.open-meteo.com/v1/forecast?' + params, {
      signal: controller.signal,
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
    });
    if (!res.ok) throw Error();
    const { current, daily } = await res.json();
    const code = current.weather_code;
    if (!Number.isFinite(code)) throw Error();
    if (request !== controller) return;
    const rise = daily?.sunrise?.[0];
    const set = daily?.sunset?.[0];
    sun = Number.isFinite(rise) && Number.isFinite(set) && set > rise && set - rise < 86400
      ? { rise, set } : undefined;
    mode = conditions(code);
    message =
      weatherLabel(mode) +
      ' · ' +
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  } catch {
    if (request === controller) { mode=''; message = tr('Clima indisponível. Nova tentativa em 30 min.'); }
  } finally {
    window.clearTimeout(timeout);
    if (request === controller) notify();
  }
}
export function choose(value: string) {
  if (choice === value) return;
  stop();
  choice = value;
  sun = undefined;
  mode = message = '';
  next = 0;
  try {
    localStorage.setItem(key, value === 'live' ? '1' : value || 'clear');
  } catch {}
  document.removeEventListener('visibilitychange', refresh);
  if (choice === 'live') {
    document.addEventListener('visibilitychange', refresh);
    void refresh();
  }
  notify();
}
export function weatherForCycle(cycle: string) {
  if (cycle === 'auto') choose('live');
  else if (choice === 'live' || choice === undefined) choose('');
}
export function initClimate(cycle: string) {
  bucharest=Intl.DateTimeFormat().resolvedOptions().timeZone==='Europe/Bucharest';
  if (choice !== undefined) return;
  let stored: string | null = null;
  try { stored = localStorage.getItem(key); } catch {}
  if (stored === '1') choose('live');
  else if (stored !== null) choose(['rain','snow','leaves','fireflies','clouds','fog'].includes(stored) ? stored : '');
  else if (cycle === 'auto') {
    // Don't prompt on first launch. Selecting Automatic requests location.
    void navigator.permissions?.query({name:'geolocation'}).then(permission => {
      if (permission.state === 'granted' && choice === undefined) choose('live');
    }).catch(() => {});
  }
}
export function isOvercast() {
  const value = currentWeather();
  return value === 'rain' || value === 'snow' || value === 'clouds' || value === 'fog';
}
