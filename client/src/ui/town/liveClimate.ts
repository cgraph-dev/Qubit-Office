import { tr } from '../../../../shared/i18n';

export const intervalMs = 30 * 60 * 1000;

export function conditions(code: number) {
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
  return code >= 45 ? 'fog' : code >= 2 ? 'clouds' : '';
}

export function liveClimate(select: HTMLSelectElement, tools: HTMLElement) {
  const note = document.createElement('small');
  note.style.gridColumn = '1 / -1';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const credit = document.createElement('a');
  credit.href = 'https://open-meteo.com/';
  credit.target = '_blank';
  credit.rel = 'noopener noreferrer';
  credit.style.color = '#ffe388';
  credit.textContent = 'Open-Meteo';
  note.append(status, ' · ', credit);
  tools.append(note);
  let mode = '';
  let timer: number | undefined;
  let request: AbortController | undefined;
  let next = 0;
  const key = 'qubit-city-local-weather';
  function stop() {
    window.clearTimeout(timer);
    request?.abort();
    request = undefined;
    note.hidden = true;
  }
  async function refresh() {
    if (select.value !== 'live' || document.hidden || Date.now() < next) return;
    next = Date.now() + intervalMs;
    window.clearTimeout(timer);
    timer = window.setTimeout(refresh, intervalMs);
    request?.abort();
    const controller = (request = new AbortController());
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    status.textContent = tr('Consultando clima local…');
    try {
      const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 12000, maximumAge: 300000 }),
      );
      if (request !== controller) return;
      const params = new URLSearchParams({
        latitude: coords.latitude.toFixed(1),
        longitude: coords.longitude.toFixed(1),
        current: 'weather_code',
      });
      const res = await fetch('https://api.open-meteo.com/v1/forecast?' + params, {
        signal: controller.signal,
        referrerPolicy: 'no-referrer',
        credentials: 'omit',
      });
      if (!res.ok) throw Error();
      const code = (await res.json()).current.weather_code;
      if (!Number.isFinite(code)) throw Error();
      if (request !== controller) return;
      mode = conditions(code);
      status.textContent =
        (mode === 'fog'
          ? tr('Neblina')
          : mode === 'clouds'
            ? tr('Nublado')
            : (Array.from(select.options).find((o) => o.value === mode)?.text ?? '')) +
        ' · ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      try {
        localStorage.setItem(key, '1');
      } catch {}
    } catch {
      if (request === controller) status.textContent = tr('Clima indisponível. Nova tentativa em 30 min.');
    } finally {
      window.clearTimeout(timeout);
    }
  }
  function change() {
    stop();
    next = 0;
    if (select.value === 'live') {
      note.hidden = false;
      void refresh();
    } else {
      mode = '';
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  }
  try {
    if (localStorage.getItem(key) === '1') select.value = 'live';
  } catch {}
  change();
  select.addEventListener('change', change);
  document.addEventListener('visibilitychange', refresh);
  return {
    value: () => (select.value === 'live' ? mode : select.value),
    dispose() {
      stop();
      select.removeEventListener('change', change);
      document.removeEventListener('visibilitychange', refresh);
    },
  };
}
