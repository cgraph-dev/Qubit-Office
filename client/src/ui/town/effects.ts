// MIT adaptations and pinned sources in client/public/assets/city-notices.txt.
export { frameAt } from '../../vendor/sakuga-player';
import { frameAt } from '../../vendor/sakuga-player';
export function ghostOffset(t: number) {
  const a = ((t % 2.4) / 2.4) * Math.PI * 2;
  return {
    x: Math.round(4 * Math.sin(a)),
    y: Math.round(-14 - 3 * Math.sin(2 * a + 0.8)),
  };
}
export function trail(from: HTMLElement, to: HTMLElement) {
  if (from === to || !to.animate || !to.parentElement || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const marks: HTMLElement[] = [];
  for (let g = 0; g < 3; g++) {
    const f = (g + 1) / 4,
      mark = document.createElement('i');
    marks.push(mark);
    mark.dataset.cityTrail = '';
    mark.setAttribute('aria-hidden', 'true');
    mark.style.top = to.offsetTop + to.offsetHeight - 3 + 'px';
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
  return () => {
    for (const mark of marks) {
      for (const animation of mark.getAnimations()) animation.cancel();
      mark.remove();
    }
  };
}

// Share the Sakuga timeline and PixelFX drift across the stage and streets.
export function cityEffects(c: CanvasRenderingContext2D, t: number, quiet: boolean) {
  if (quiet) return;
  c.save();
  const frame = frameAt(t, 12, 24, true);
  for (const [x, y] of [
    [1064, 688],
    [176, 154],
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

export function cityControls(tools: HTMLElement, quiet: HTMLInputElement) {
  quiet.classList.add('town-reduce');
  let last: HTMLElement | undefined;
  let clear: (() => void) | undefined;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function reset() {
    clear?.();
    clear = undefined;
    last = undefined;
  }
  function click(event: MouseEvent) {
    const button = (event.target as Element).closest('button');
    if (!button || quiet.checked || motion.matches) return;
    clear?.();
    clear = last?.isConnected ? trail(last, button) : undefined;
    last = button;
  }
  tools.addEventListener('click', click);
  tools.addEventListener('beforetoggle', reset);
  quiet.addEventListener('change', reset);
  motion.addEventListener('change', reset);
  return () => {
    reset();
    tools.removeEventListener('click', click);
    tools.removeEventListener('beforetoggle', reset);
    quiet.removeEventListener('change', reset);
    motion.removeEventListener('change', reset);
  };
}
