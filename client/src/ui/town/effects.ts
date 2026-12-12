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
