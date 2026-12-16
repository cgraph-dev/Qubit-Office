import { tr } from '../../../../shared/i18n';
import { currentWeather, choice, message, subscribers } from '../../world/climate';
export { intervalMs, conditions, weatherForCycle, initClimate } from '../../world/climate';

export function liveClimate(set: (value: string) => void, tools: HTMLElement) {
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
    set(choice ?? '');
    note.hidden = choice !== 'live';
    status.textContent = message;
  };
  subscribers.add(sync);
  sync();
  return { value: currentWeather, dispose: () => subscribers.delete(sync) };
}
