import { pixelClip } from './pixel';
import { tr } from '../../../../shared/i18n';
type Move = 'strike' | 'guard' | 'potion';
export const begin = (dragon: boolean) => ({ hp: 16, boss: dragon ? 24 : 30, turn: 0, potion: true, dragon });
type State = ReturnType<typeof begin>;
export const damage = (s: State) => (s.turn % 3 === 2 ? 12 : s.dragon ? 3 : 2);
export function turn(s: State, move: Move) {
  if (!s.hp || !s.boss || (move === 'potion' && !s.potion)) return s;
  const boss = Math.max(0, s.boss - (move === 'strike' ? 6 : move === 'guard' && damage(s) === 12 ? 4 : 0));
  const hp = Math.min(16, s.hp + (move === 'potion' ? 10 : 0));
  return {
    ...s,
    boss,
    hp: Math.max(0, hp - (boss && move !== 'guard' ? damage(s) : 0)),
    potion: s.potion && move !== 'potion',
    turn: s.turn + 1,
  };
}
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
      let s = begin(dragon);
      const n = agent && !quiet.checked ? Math.floor(elapsed / 1.15) : 0;
      let lastMove: Move = 'strike';
      for (let i = 0; i < n && s.boss && s.hp; i++) {
        lastMove = damage(s) === 12 ? 'guard' : s.hp <= 6 && s.potion ? 'potion' : 'strike';
        s = turn(s, lastMove);
      }
      const hit = s.turn ? now - (elapsed - s.turn * 1.15) * 1000 : -Infinity;
      const text = [
        dragon ? tr('Dragão de cristal') : tr('Guardião de pedra'),
        agent ? (s.boss ? '♥ ' + s.hp + '   ·   HP ' + s.boss : tr('Vitória')) : '',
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
      c.translate(192, 91);
      const dark = '#211d39',
        gold = '#ffd76f',
        body = s.dragon ? '#29899e' : '#625978',
        lit = s.dragon ? '#71f0d7' : '#b8aacf';
      if (s.boss) {
        r(-21, -2, 42, 4, '#100d2688');
        c.translate(0, Math.sin(t * 3) * 2 - 7 * Math.sin(p * Math.PI));
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          if (s.dragon) {
            for (let i = 0; i < 32; i++) {
              const y = -29 - i * 0.56 + Math.sin(5 * t) * i * 0.32;
              r(10 + i, y, 1, 23 - (i % 10), dark);
              r(10 + i, y + 2, 1, 17 - (i % 10), i % 9 ? body : lit);
            }
          } else {
            r(16, -29, 15, 27, dark);
            r(17, -28, 13, 22, body);
            r(18, -27, 11, 4, lit);
            r(20, -19, 7, 3, gold);
          }
          r(5, -8, 12, 8, dark);
          r(6, -7, 10, 5, body);
          c.restore();
        }
        r(-16, -32, 32, 28, dark);
        r(-14, -31, 28, 25, body);
        r(-8, -23, 16, 14, lit);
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
      } else {
        r(-15, -14, 30, 16, dark);
        r(-13, -12, 26, 12, '#b46c39');
        r(-14, -10, 28, 3, gold);
        for (let i = 0; i < 5; i++) r(-12 + i * 5, -21 + Math.sin(t * 3 + i) * 3, 4, 5, lit);
      }
      if (p < 1)
        for (let i = 0; i < 18; i++)
          r(Math.sin(i * 2.4) * p * 45, -20 + Math.cos(i * 2.4) * p * 36, 3, 3, i % 2 ? gold : lit);
      c.restore();
      if (!quiet.checked && Number.isFinite(hit))
        pixelClip(c, lastMove, lastMove === 'strike' ? 192 : 120, 90, (now - hit) / 1000, 0.8);
    },
  };
}
