import { tr } from '../../../../shared/i18n';

// This journal only describes a walk in the current city. It never submits jobs.
const stops = ['market', 'cafe', 'market'] as const;
type Walker = { x: number; y: number; route: number[]; destination: string; pause: number };
type Route = (x: number, y: number, u: number, v: number) => number[];

export function parcelJournal(
  tools: HTMLElement,
  lots: Readonly<Record<string, readonly number[]>>,
  directions: Route,
  follow: (id: string) => void,
) {
  const panel = document.createElement('details');
  panel.className = 'town-wildlife town-parcels';
  const title = document.createElement('summary');
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  const list = document.createElement('ol');
  const labels = [tr('Retirar no mercado'), tr('Entregar no café'), tr('Voltar com o recibo')];
  const rows = labels.map((label) => {
    const row = document.createElement('li');
    row.textContent = label;
    list.append(row);
    return row;
  });
  const track = document.createElement('button');
  track.type = 'button';
  track.textContent = tr('Acompanhar a entrega');
  panel.append(title, status, list, track);
  tools.append(panel);
  let courier = '',
    name = '',
    leg = 0,
    completed = 0,
    availableAt = 0;
  const served = new Set<string>();
  track.onclick = () => {
    if (courier) follow(courier);
  };
  function render() {
    title.textContent = tr('Encomendas do bairro') + ' · ' + completed;
    status.textContent = courier
      ? name + ' · ' + labels[leg]
      : leg === stops.length
        ? tr('Recibo entregue')
        : tr('Aguardando uma pausa');
    track.hidden = !courier;
    rows.forEach((row, i) => {
      row.textContent = (i < leg ? '✓ ' : courier && i === leg ? '▶ ' : '○ ') + labels[i];
      if (courier && i === leg) row.setAttribute('aria-current', 'step');
      else row.removeAttribute('aria-current');
    });
  }
  render();
  function route(p: Walker, step: number) {
    const [u, v] = lots[stops[step]];
    const path = directions(p.x, p.y, u, v);
    if (!path.length && (u !== p.x || v !== p.y)) return false;
    p.route = path;
    p.destination = stops[step];
    return true;
  }
  function cancel(id: string, clock: number) {
    if (!courier || id !== courier) return;
    courier = '';
    leg = 0;
    availableAt = clock + 10;
    render();
  }
  return {
    cancel,
    start(id: string, label: string, p: Walker, clock: number) {
      if (!id || courier || clock < availableAt || served.has(id) || !route(p, 0)) return false;
      leg = 0;
      courier = id;
      name = label;
      render();
      return true;
    },
    // Called only after leaving the destination through the normal exit queue.
    depart(id: string, p: Walker, clock: number) {
      if (!courier || courier !== id) return false;
      const [x, y] = lots[stops[leg]];
      if (p.x !== x || p.y !== y) {
        cancel(id, clock);
        return false;
      }
      leg++;
      if (leg === stops.length) {
        completed++;
        served.add(courier);
        courier = '';
        availableAt = clock + 30;
        render();
        return false;
      }
      if (!route(p, leg)) {
        cancel(id, clock);
        return false;
      }
      p.pause = clock;
      render();
      return true;
    },
    label() {
      return labels[leg] ?? '';
    },
    step(id: string) {
      return courier && courier === id ? leg : -1;
    },
  };
}
