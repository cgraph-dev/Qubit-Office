// MIT adaptations and pinned sources in client/public/assets/city-notices.txt.
export function frameAt(t: number, fps: number, frames: number, loop: boolean) {
  if (frames < 1 || t < 0) return -1;
  const f = Math.floor(t * fps + 1e-4);
  return loop ? f % frames : Math.min(f, frames);
}
export function ghostOffset(t: number) {
  const a = ((t % 2.4) / 2.4) * Math.PI * 2;
  return { x: Math.round(4 * Math.sin(a)), y: Math.round(-14 - 3 * Math.sin(2 * a + 0.8)) };
}
export function trail(from: HTMLElement, to: HTMLElement) {
  if (from === to || !to.animate) return;
  for (let g = 0; g < 3; g++) {
    const f = (g + 1) / 4,
      mark = document.createElement('i');
    mark.style.left = from.offsetLeft + (to.offsetLeft - from.offsetLeft) * f + 'px';
    mark.style.width = from.offsetWidth + (to.offsetWidth - from.offsetWidth) * f + 'px';
    mark.style.background = ['#ffc278', '#ad96ff', '#62e3ed'][g];
    to.parentElement!.append(mark);
    const a = mark.animate([{ transform: 'scaleX(1.05)' }, { transform: 'scaleX(0)' }], {
      duration: 280 + g * 55,
      delay: g * 24,
      fill: 'forwards',
    });
    a.onfinish = a.oncancel = () => mark.remove();
  }
}

// Share the Sakuga timeline and PixelFX drift across the stage and streets.
export function cityEffects(c: CanvasRenderingContext2D, t: number, quiet: boolean) {
  if (quiet) return;
  c.save();
  const frame = frameAt(t, 12, 24, true);
  for (const [x, y] of [
    [1064, 688],
    [158, 198],
  ]) {
    for (let i = 0; i < 8; i++) {
      const u = ((frame + i * 3) % 24) / 24;
      c.fillStyle = u < 0.6 ? '#ebffff' : '#85e2ff';
      c.fillRect(x + Math.cos(i * 3) * u * 24, y - 36 * Math.sin(u * Math.PI), 3, 4);
    }
  }
  for (const [x, y] of [
    [2280, 662],
    [2160, 806],
    [2328, 914],
  ]) {
    const d = ghostOffset(t + x / 200);
    c.fillStyle = '#b9ffff88';
    c.fillRect(x + d.x - 4, y + d.y - 4, 9, 10);
    c.fillStyle = '#f0ffff';
    c.fillRect(x + d.x - 1, y + d.y, 3, 3);
  }
  for (const x of [1780, 1860, 1930, 1990]) {
    const u = (frame + x) % 24;
    c.fillStyle = u < 12 ? '#ffc38b' : '#e25577';
    c.fillRect(x, 1044, 4, 5);
  }
  c.restore();
}

// Load once, only when someone actually opens the city with motion enabled.
export function cityControls(tools: HTMLElement, quiet: HTMLInputElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function prepare() {
    if (reduced.matches || quiet.checked || document.querySelector('script[data-city-fx]')) return;
    const script = document.createElement('script');
    script.src = '/assets/sakuga-core.js';
    script.dataset.cityFx = '';
    script.onerror = () => script.remove();
    document.head.append(script);
  }
  prepare();
  let last: HTMLElement | undefined;
  tools.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (!button || reduced.matches || quiet.checked) return;
    prepare();
    if (last) trail(last, button);
    last = button;
    button.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.05,.88)', offset: 0.15 },
        { transform: 'scale(.98,1.08)', offset: 0.42 },
        { transform: 'scale(1)' },
      ],
      { duration: 270, easing: 'ease-out' },
    );
    const fx = (
      window as Window & {
        SakugaFX?: {
          ticks(x: number, y: number, options: Record<string, string | number>): void;
          kira(x: number, y: number, options: Record<string, string | number>): void;
        };
      }
    ).SakugaFX;
    const { right, top } = button.getBoundingClientRect();
    fx?.ticks(right - 4, top, { n: 3, r: 6, len: 7, life: 0.32, col: '#6dead9' });
    fx?.kira(right - 7, top - 5, { r: 6, life: 0.4, col: '#ffd28a' });
  });
}
