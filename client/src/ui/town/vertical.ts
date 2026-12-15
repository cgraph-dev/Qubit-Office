import { tr } from '../../../../shared/i18n';

// These two observation decks are views, never assignable office rooms.
export function verticalNav(list: HTMLSelectElement, change: (key: string) => void) {
  const panel = document.createElement('nav');
  panel.className = 'town-lift';
  const selector = document.createElement('select');
  selector.setAttribute('aria-label', tr('Escolher andar pelo elevador'));
  const history: string[] = [];
  let current = '';
  let signature = '';
  function control(label: string, title: string, click: () => void) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.title = title;
    b.setAttribute('aria-label', title);
    b.onclick = click;
    panel.append(b);
    return b;
  }
  const prev = control('↶', tr('Andar anterior'), back);
  const down = control('↓', tr('Descer pela escada'), () => go(selector.options[selector.selectedIndex - 1]?.value));
  panel.append(selector);
  const up = control('↑', tr('Subir pela escada'), () => go(selector.options[selector.selectedIndex + 1]?.value));
  function sync() {
    const levels = [...list.options].map(o => [o.value, o.text]);
    const next = JSON.stringify(levels);
    if (signature !== next) {
      signature = next;
      selector.replaceChildren(new Option(tr('Subsolo técnico'), 'basement'),
        ...levels.map(([key, name]) => new Option(name, key)), new Option(tr('Terraço panorâmico'), 'roof'));
      const valid = new Set([...selector.options].map(o => o.value));
      for (let i = history.length - 1; i >= 0; i--) if (!valid.has(history[i])) history.splice(i, 1);
    }
    selector.value = current;
    prev.disabled = history.length === 0;
    down.disabled = selector.selectedIndex <= 0;
    up.disabled = selector.selectedIndex === selector.length - 1;
  }
  function go(key: string, remember = true) {
    if (!key || key === current) return;
    if (remember && current) {
      history.push(current);
      if (history.length > 64) history.shift();
    }
    current = key;
    sync();
    change(key);
    selector.focus({ preventScroll: true });
  }
  function back() {
    const key = history.pop();
    if (!key) return false;
    go(key, false);
    return true;
  }
  selector.onchange = () => go(selector.value);
  return {
    panel, sync, back,
    label: () => selector.selectedOptions[0]?.text ?? '',
    reset() {
      history.length = 0;
      current = list.value;
      sync();
    },
  };
}

export function paintDeck(c: CanvasRenderingContext2D, roof: boolean, t: number, night: number, place: string) {
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const seed = [...place].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const ink = '#18243b';
  c.save();
  const sky = c.createLinearGradient(0, 0, 0, 150);
  sky.addColorStop(0, night > .45 ? '#141634' : '#528cc0');
  sky.addColorStop(1, night > .45 ? '#a26585' : '#ffe6ad');
  c.fillStyle = sky;
  c.fillRect(0, 0, 384, 336);
  if (roof) {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 17; i++) {
      const x = i * 25 - j * 12, y = 31 + ((seed + i * 37 + j * 29) % 62) + j * 36;
      box(x, y, 24, 152 - y, j ? '#344465' : '#657693');
      box(x, y, 4, 152 - y, '#53607a');
      box(x + 6, y - 5, 10, 5, '#495776');
      for (let a = 0; a < 3; a++) for (let b = y + 4; b < 147; b += 8)
        box(x + 6 + a * 6, b, 4, 4, night > .35 && (i + a + b) % 3 ? '#ffcf83' : '#90b4c7');
    }
    for (let i = 0; i < 5; i++) {
      const x = (t * 13 + i * 71) % 410 - 14, y = 17 + 5 * Math.sin(t + i);
      const wing = Math.round(Math.sin(t * 6 + i) * 2);
      box(x, y, 4, 1, ink);
      for (const d of [-1, 1]) box(x + d * 3, y + wing, 3, 1, ink);
    }
  } else {
    box(0, 0, 384, 152, ink);
    for (let y = 8; y < 150; y += 14) for (let x = -(y % 4) * 9; x < 384; x += 36)
      box(x, y, 35, 13, '#414d60');
    for (const y of [26, 48, 70]) {
      box(0, y, 384, 12, ink);
      box(0, y + 1, 384, 8, y === 48 ? '#9a5245' : '#638899');
      box(0, y + 2, 384, 2, '#c6d3d9');
      for (let x = 14; x < 384; x += 44) box(x, y - 2, 5, 15, '#303650');
    }
  }
  for (let y = 152; y < 336; y += 16) for (let x = 0; x < 384; x += 24) {
    box(x, y, 24, 16, roof ? '#877069' : '#283146');
    box(x, y, 23, 15, roof ? '#ceac91' : '#525d72');
    box(x, y, 23, 1, roof ? '#e5c7a8' : '#718394');
  }
  for (const y of [138, 308]) {
    box(0, y, 384, 16, ink);
    box(0, y, 384, 5, '#b9c9d2');
    for (let x = 0; x < 384; x += 24) box(x, y + 5, 2, 10, '#7b91a6');
  }
  for (const x of [22, 267]) {
    for (const y of [184, 242]) {
      box(x + 5, y + 5, 96, 42, '#19203866');
      box(x, y, 96, 42, ink);
      if (roof) {
        box(x + 2, y + 2, 92, 26, '#805347');
        for (let i = 0; i < 6; i++) {
          const u = x + 5 + i * 15 + Math.sin(t * 2 + i);
          box(u, y - 6, 14, 26, '#215454');
          box(u + 2, y - 11, 10, 19, '#549363');
          box(u + 5, y - 6, 5, 5, i % 2 ? '#f79785' : '#ffda79');
        }
        box(x, y + 24, 96, 5, '#e0b583');
        box(x, y + 30, 96, 8, '#a46048');
      } else {
        for (let i = 0; i < 4; i++) {
          box(x + 3, y + 3 + i * 9, 90, 7, '#32425b');
          for (let j = 0; j < 8; j++)
            box(x + 6 + j * 10, y + 5 + i * 9, 5, 3, (Math.floor(t * 3) + i + j + x) % 4 ? '#557580' : '#5ff1c0');
        }
      }
    }
  }
  box(139, 62, 106, 101, ink);
  box(142, 65, 100, 94, '#758297');
  box(134, 57, 116, 10, '#414f69');
  box(134, 57, 116, 3, '#d1d8dd');
  box(156, 88, 72, 75, ink);
  for (const x of [159, 193]) {
    box(x, 90, 32, 70, '#9ca7b8');
    box(x + 4, 90, 4, 70, '#bfcbcf');
    box(x + 10, 99, 14, 20, '#384961');
  }
  box(182, 73, 20, 10, ink);
  box(187, 76, 10, 4, roof ? '#ffcc75' : '#73e3d4');
  if (roof) box(0, 138, 384, 198, 'rgba(27,30,76,' + night * .38 + ')');
  c.restore();
}
