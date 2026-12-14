import { appearanceFromSeed, characterSprite } from '../../art';
import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';

// A transient portrait acknowledges the real handoff. The city has already
// released this visitor to the Office, so no second character owns the seat.
export function phoneRecall(header: Element) {
  const box = document.createElement('span');
  box.className = 'town-recall';
  box.hidden = true;
  box.setAttribute('role', 'status');
  const portrait = document.createElement('canvas');
  portrait.width = 32;
  portrait.height = 36;
  const text = document.createElement('span');
  box.append(portrait, text);
  header.append(box);
  let timer = 0;
  function hide() {
    window.clearInterval(timer);
    box.hidden = true;
    text.textContent = '';
  }
  function show(a: AgentInfo, quiet: boolean) {
    hide();
    box.hidden = false;
    text.textContent = tr('{0} voltou ao trabalho.', [a.name]);
    const start = performance.now();
    const appearance = appearanceFromSeed(a.seed, { look: a.look, parts: a.parts, sub: a.kind === 'sub' });
    function draw() {
      const elapsed = performance.now() - start;
      if (elapsed >= 3800) return hide();
      const c = portrait.getContext('2d');
      if (!c) return;
      const s = characterSprite({
        appearance,
        pose: 'read',
        dir: 'down',
        held: 'phone',
        frame: quiet ? 0 : Math.floor(elapsed / 240),
      });
      c.clearRect(0, 0, 32, 36);
      c.drawImage(s.canvas, 16 - s.ax, 34 - s.ay);
    }
    draw();
    timer = window.setInterval(draw, quiet ? 3900 : 240);
  }
  return { show, hide };
}
