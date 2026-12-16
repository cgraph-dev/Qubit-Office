import { tr } from '../../../../shared/i18n';
import { currentWeather, choice, choose, message, subscribers } from '../../world/climate';
export { intervalMs, conditions, weatherForCycle, initClimate } from '../../world/climate';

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
  const sync = () => {
    if (choice !== undefined) select.value = choice;
    note.hidden = choice !== 'live';
    status.textContent = message;
  };
  if (choice === undefined && select.value) choose(select.value);
  const change = () => choose(select.value);
  subscribers.add(sync);
  sync();
  select.addEventListener('change', change);
  return {
    value: currentWeather,
    dispose() {
      select.removeEventListener('change', change);
      subscribers.delete(sync);
    },
  };
}

export let streetMusic = false;
try { streetMusic = localStorage.getItem('city.music') === '1'; } catch { /* private mode */ }
export function toggleMusic() {
  streetMusic = !streetMusic;
  try { localStorage.setItem('city.music', streetMusic ? '1' : '0'); } catch { /* session only */ }
}
