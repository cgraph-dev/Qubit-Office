import { tr } from '../../../../shared/i18n';

// Resolve lazily, after the active language pack loads.
const chats: Record<string, () => string[]> = {
  companions: () => [tr('Outra volta juntos depois?'), tr('Sim! Guarde meu lugar.')],
  zoo: () => [tr('Consegui uma foto dos patos!'), tr('Hora de alimentar a tartaruga!')],
  birds: () => [tr('Viu o pardal?'), tr('Vieram dois!')],
  ridge: () => [tr('Ouviu a coruja?'), tr('Lá nos pinheiros!')],
  bench: () => [tr('Café depois?'), tr('Com pão de queijo!')],
  break: () => [tr('Uma volta na praça?'), tr('Vamos pela fonte!')],
  stop: () => [tr('Esse é o nosso ônibus?'), tr('É o próximo!')],
  garden: () => [tr('Que tal plantar hortelã?'), tr('Faço o chá!')],
  farm: () => [tr('Colheu cenouras?'), tr('Sim, vamos fazer sopa!')],
  park: () => [tr('Viu os patinhos?'), tr('Ali na ponte!')],
  court: () => [tr('Mais uma cesta?'), tr('Do meio da quadra!')],
  football: () => [tr('Treinamos passes?'), tr('Só de primeira!')],
  pingpong: () => [tr('Que efeito foi esse?'), tr('Um truque de pulso!')],
  beach: () => [tr('Saque de novo?'), tr('Manda pra cá!')],
};

// Short lines during a visible outdoor task. Never written to the chat log.
const remarks: [string[], () => string][] = [
  [['square', 'hall'], () => tr('Vejo vocês na fonte!')],
  [['trailers'], () => tr('O café está pronto!')],
  [['base', 'airport'], () => tr('Vamos conferir a lista.')],
  [['vice'], () => tr('Vamos sair daqui juntos.')],
  [['redstreet', 'cabaret'], () => tr('Vou esperar meus amigos.')],
  [['cemetery'], () => tr('Deixei flores aqui.')],
  [['castle'], () => tr('Uma sombra na torre!')],
  [['island'], () => tr('A brisa está ótima!')],
  [['cave', 'dungeon'], () => tr('Ouvi um eco!')],
  [['market', 'depot', 'port', 'suburb'], () => tr('Onde deixo a caixa?')],
  [['hotel'], () => tr('A mala chegou!')],
  [['arcade', 'alley', 'borough'], () => tr('Mais uma rodada?')],
  [['cinema', 'theatre'], () => tr('Vai começar!')],
  [['forest'], () => tr('Olha ali na trilha!')],
  [['cafe', 'restaurant'], () => tr('Uma mesa lá fora?')],
  [['bank', 'exchange', 'brokerage', 'tech'], () => tr('Os números mudaram!')],
  [['tower', 'studio'], () => tr('Vamos entrar?')],
  [['station'], () => tr('Cheguei a tempo!')],
  [['homes', 'school'], () => tr('Só mais uma página.')],
  [['hospital', 'fire'], () => tr('Pausa para água.')],
  [['police', 'prison'], () => tr('É por aqui.')],
];
for (const [group, line] of remarks) {
  for (const site of group) chats[site] = () => [line()];
}

export function sceneLines(venue:string) {
  return chats[venue]?.();
}

// Alternate speakers, with a pause between lines and a longer quiet beat after the reply.
export function speaker(elapsed: number, beat = 2.6) {
  if (elapsed < 0 || elapsed >= beat * 2 || elapsed % beat > beat - 0.13) return 0;
  return elapsed < beat ? -1 : 1;
}

// Draw after the scenery, outside the activity's clipping path. Keep the
// speech tail over its speaker even when clamping the box against an edge.
export function conversations(
  c: CanvasRenderingContext2D,
  scale: number,
  ox: number,
  oy: number,
  width: number,
  height: number,
  enabled: boolean,
  groundY = scale,
) {
  const bubbles: { x: number; y: number; text: string }[] = [];
  function say(site: string, side: number, x: number, y: number) {
    if (!enabled || !side || scale < 0.65 || !chats[site]) return;
    if (x * scale + ox < 0 || x * scale + ox > width || y * groundY + oy < 0 || y * groundY + oy > height)
      return;
    const lines = chats[site]();
    bubbles.push({ x, y, text: lines[side < 0 ? 0 : 1] ?? lines[0] });
  }
  function paint() {
    if (!bubbles.length) return;
    c.save();
    c.scale(1 / scale, 1 / groundY);
    c.font = 'bold 12px system-ui';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const used: { left: number; top: number; right: number }[] = [];
    for (const bubble of bubbles) {
      const x = Math.round(bubble.x * scale),
        top = Math.round(bubble.y * groundY) - 33;
      const w = Math.min(width - 8, Math.ceil(c.measureText(bubble.text).width) + 20);
      if (w < 40 || top + oy < 2) continue;
      const left = Math.round(Math.max(4 - ox, Math.min(width - w - 4 - ox, x - w / 2)));
      if (used.some((r) => Math.abs(top - r.top) < 34 && left < r.right + 4 && left + w + 4 > r.left))
        continue;
      used.push({ left, top, right: left + w });
      const tip = Math.max(left + 12, Math.min(left + w - 12, x));
      c.fillStyle = '#fff3ce';
      c.strokeStyle = '#352837';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(left, top, w, 24, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(tip - 5, top + 23);
      c.lineTo(x, top + 30);
      c.lineTo(tip + 5, top + 23);
      c.stroke();
      c.fill();
      c.fillStyle = '#29213d';
      c.fillText(bubble.text, left + w / 2, top + 12, w - 12);
    }
    c.restore();
  }
  return { say, paint };
}
