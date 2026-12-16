import { pixelClip } from '../../art/town/pixel';
import { tr } from '../../../../shared/i18n';
import { damage, secondPhase } from './guardianTurns';
import { expedition } from './vaultRoute';
export { begin, turn, damage } from './guardianTurns';
export function encounters(foot: HTMLElement, quiet: HTMLInputElement) {
  const row = document.createElement('div'),
    label = document.createElement('span');
  row.className = 'town-cues';
  row.hidden = true;
  foot.append(row);
  row.append(label);
  label.setAttribute('role', 'status');
  let last = '';
  return {
    hide() {
      row.hidden = true;
      last = '';
    },
    draw(c: CanvasRenderingContext2D, now: number, dragon: boolean, elapsed: number, agent?: string) {
      // Replay the visit clock. Watching a scene never awards inventory or
      // starts a game. Empty rooms keep only the resting guardian.
      const {
        state: s,
        lastMove,
        age,
        after,
        collected,
      } = expedition(dragon, agent ? elapsed : 0);
      const hit = s.turn ? now - (age - s.turn * 1.15) * 1000 : -Infinity;
      const text = [
        dragon ? tr('Dragão de cristal') : tr('Guardião de pedra'),
        secondPhase(s) ? (dragon ? tr('Fase 2 · Asas de fogo') : tr('Fase 2 · Pedra em brasa')) : '',
        agent && s.boss && damage(s) === 12 ? tr('Golpe forte · Defender') : '',
        agent ? (!s.hp ? tr('Retirada') : s.boss ? '♥ ' + s.hp + '   ·   HP ' + s.boss : tr('Vitória')) : '',
        agent && (!s.boss || !s.hp) && after >= 2 ? tr('Retorno às lanternas') : '',
      ]
        .filter(Boolean)
        .join(' · ');
      if (last !== text) label.textContent = last = text;
      row.hidden = false;
      const t = quiet.checked ? 0 : now / 1000,
        p = quiet.checked ? 1 : Math.min(1, (now - hit) / 420);
      const r = (x: number, y: number, w: number, h: number, color: string) => {
        c.fillStyle = color;
        c.fillRect(Math.round(x), Math.round(y), w, h);
      };
      c.save();
      c.translate(192, 73);
      const dark = '#211d39',
        gold = '#ffd76f',
        body = secondPhase(s) ? '#ad364d' : s.dragon ? '#29899e' : '#625978',
        lit = secondPhase(s) ? '#ffbd5b' : s.dragon ? '#71f0d7' : '#b8aacf';
      if (s.boss) {
        if (secondPhase(s)) {
          for (let i = 0; i < 12; i++) {
            const u = (i / 12 + t * 0.65) % 1;
            const x = (i % 2 ? 1 : -1) * (34 + 7 * Math.sin(i * 3 + t));
            r(x, 5 - u * 54, 2, 4, i % 3 ? gold : '#ff7749');
          }
        }
        r(-21, -2, 42, 4, '#100d2688');
        c.translate(0, Math.sin(t * 3) * 2 - 7 * Math.sin(p * Math.PI));
        const wingBeat = 5 * t + .5 * Math.sin(t * 2);
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          if (s.dragon) {
            for (let i = 0; i < 32; i++) {
              const y = -29 - i * 0.56 + Math.sin(wingBeat - i * .038) * i * 0.32;
              r(10 + i, y, 1, 23 - (i % 10), dark);
              r(10 + i, y + 2, 1, 17 - (i % 10), i % 9 ? body : lit);
            }
          } else {
            r(16, -29, 15, 27, dark);
            r(17, -28, 13, 22, body);
            r(18, -27, 11, 4, lit);
            r(20, -19, 7, 3, gold);
          }
          if (s.dragon) {
            for (let i = 0; i < 6; i++) {
              const x = 14 + i * 2;
              const y = -29 - i * 4 + Math.sin(wingBeat) * i;
              r(x, y, 4, 6, dark);
              r(x + 1, y + 1, 2, 4, gold);
            }
          }
          r(5, -8, 12, 8, dark);
          r(6, -7, 10, 5, body);
          c.restore();
        }
        r(-16, -32, 32, 28, dark);
        r(-14, -31, 28, 25, body);
        r(-8, -23, 16, 14, lit);
        c.save();
        if (s.dragon) {
          for (let i = 0; i < 3; i++) {
            r(-7 + i, -21 + i * 4, 14 - 2*i, 1, body);
            for (const d of [-1,1]) r(d * (8+i*3)-1, -4, 2, 4, '#fff3bf');
          }
          c.translate(2 * Math.sin(t * 2), 1.5 * Math.sin(t * 5));
        }
        r(-14, -45, 28, 23, dark);
        r(-12, -43, 24, 18, body);
        r(-11, -43, 22, 4, lit);
        for (const side of [-1, 1]) {
          for (let i = 0; i < 10; i++) r(side * (9 + i * 0.6) - 2, -44 - i, 5 - i * 0.36, 2, gold);
          r(side * 7 - 4, -36, 8, 6, dark);
          r(side * 7 - 2, -35, 4, 3, damage(s) === 12 ? '#ff5252' : gold);
        }
        r(-6, -29, 12, 5, dark);
        r(-4, -29, 2, 2, 'white');
        r(2, -29, 2, 2, 'white');
        if (s.dragon) {
          const roar = damage(s) === 12 ? 5 + Math.sin(t * 8) : 1;
          r(-9, -25, 18, 3 + roar, dark);
          r(-6, -23, 12, roar, '#ff7242');
          for (const side of [-1,1]) {
            r(side * 6 - 1, -25, 2, 4, '#fff3bf');
            r(side * 7 - 2, -35, 1, 1, 'white');
          }
        }
        c.restore();
      } else {
        r(-15, -14, 30, 16, dark);
        r(-13, -12, 26, 12, '#b46c39');
        r(-14, -10, 28, 3, gold);
        if (!collected) for (let i = 0; i < 5; i++) r(-12 + i * 5, -21 + Math.sin(t * 3 + i) * 3, 4, 5, lit);
      }
      if (p < 1)
        for (let i = 0; i < 18; i++)
          r(Math.sin(i * 2.4) * p * 45, -20 + Math.cos(i * 2.4) * p * 36, 3, 3, i % 2 ? gold : lit);
      c.restore();
      if (!quiet.checked && Number.isFinite(hit))
        pixelClip(c, lastMove, 192, lastMove === 'strike' ? 62 : 129, (now - hit) / 1000, 0.8);
    },
  };
}
