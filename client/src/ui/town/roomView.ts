import { tr } from '../../../../shared/i18n';

// Keep the canvas at its native resolution so desk and activity hit tests
// continue to use the same coordinates. Only the displayed size changes.
export function roomView(stage: HTMLCanvasElement) {
  const view = document.createElement('div');
  view.className = 'room-view';
  const scroll = document.createElement('div');
  scroll.className = 'room-scroll';
  scroll.append(stage);
  const controls = document.createElement('div');
  controls.className = 'room-zoom';
  view.append(scroll, controls);

  let scale = 0;
  let manual: number | undefined;
  function resize() {
    const w = scroll.offsetWidth, h = scroll.offsetHeight;
    if (!w || !h) return;
    const fit = Math.min(w / stage.width, h / stage.height);
    const x = scale * stage.width > w ? (scroll.scrollLeft + w / 2) / scale : stage.width / 2;
    const y = scale * stage.height > h ? (scroll.scrollTop + h / 2) / scale : stage.height / 2;
    scale = manual === 0 ? fit : manual ?? Math.max(2.5, fit);
    stage.style.width = stage.width * scale + 'px';
    stage.style.height = stage.height * scale + 'px';
    scroll.scrollLeft = x * scale - w / 2;
    scroll.scrollTop = y * scale - h / 2;
  }
  function button(label: string, title: string, factor: number) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('aria-label', title);
    b.onclick = () => {
      manual = factor ? Math.min(12, Math.max(0.25, scale * factor)) : 0;
      resize();
    };
    controls.append(b);
  }
  button('−', tr('Afastar (−)'), 0.8);
  button('+', tr('Aproximar (+)'), 1.25);
  button(tr('Visão geral'), tr('Visão geral'), 0);
  new ResizeObserver(resize).observe(scroll);
  new MutationObserver(() => {
    scale = 0;
    resize();
  }).observe(stage, { attributes: true, attributeFilter: ['height', 'width'] });
  return view;
}
