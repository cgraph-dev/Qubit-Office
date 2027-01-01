import { obstruction, type Obstacles } from './screenObstacles';
import {sceneLines as stageSpeech,SAY_FONT,BUBBLE_FONT,SAY_H,BUBBLE_H,SAY_MAX_W,BUBBLE_MAX_W} from '../../world/render/officeBubble';
import { tr } from '../../../../shared/i18n';

// Resolve lazily, after the active language pack loads.
const chats: Record<string, () => string[]> = {
  'redstreet.talk': () => [tr('Paguei. Posso te beijar?'), tr('Não. O pagamento não muda meu não.')],
  'redstreet.meet': () => [tr('Ele pegou meus documentos.'), tr('Quer que eu te acompanhe até a saída?')],
  'cabaret.dance': () => [tr('Posso filmar sua dança?'), tr('Não, guarde o celular.')],
  'cabaret.music': () => [tr('Pedimos um bis?'), tr('Vamos aplaudir juntos!')],
  'vice.deal': () => [tr('Você sabe o que tem aí?'), tr('Não. Vou recusar.')],
  'vice.return': () => [tr('Ele continua insistindo.'), tr('Vamos sair daqui juntos.')],
  'parkAlt': () => [tr('Ouviu o piano?'), tr('É lá no pavilhão!')],
  'benchAlt': () => [tr('Posso sentar aqui?'), tr('Claro, tem lugar!')],
  invite: () => [tr('Quer ir ao cinema comigo depois do trabalho?'), tr('Sim, vamos escolher o filme.')],
  decline: () => [tr('Quer ir ao cinema comigo depois do trabalho?'), tr('Prefiro manter uma relação profissional.')],
  boundaries: () => [tr('Posso te beijar?'), tr('Não. Só o filme.')],
  support: () => [tr('Um colega continua fazendo piadas sobre meu corpo. Já pedi para parar.'), tr('Quer que eu fique com você?')],
  record: () => [tr('Quer ajuda para registrar o ocorrido?'), tr('Sim. Vamos anotar o que aconteceu e quando.')],
  parcelPickup: () => [tr('Os grãos do café estão prontos?')],
  parcelDrop: () => [tr('Aqui está o café fresco!')],
  parcelReturn: () => [tr('Trouxe o recibo do café.')],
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
  quickPass: () => [tr('Vai pela direita!'), tr('Recebi!')],
  courtBreak: () => [tr('Quer água?'), tr('Sim, valeu pelo passe!')],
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

export function sceneLines(venue: string) {
  return chats[venue]?.();
}

// Alternate speakers, with a pause between lines and a longer quiet beat after the reply.
export function speaker(elapsed: number, beat = 2.6) {
  if (elapsed < 0 || elapsed >= beat * 2 || elapsed % beat > beat - 0.13) return 0;
  return elapsed < beat ? -1 : 1;
}

// A conversation can span hundreds of frames. Cache only the fitted string
// and its width. Position, priority, obstruction tests and motion remain live.
type FittedLine = { fitted:string; w:number };
const lineCaches = new WeakMap<CanvasRenderingContext2D, Map<string,FittedLine>>();
function fitLine(c:CanvasRenderingContext2D, text:string, speech:boolean, max:number) {
  let lines = lineCaches.get(c);
  if (!lines) {
    lines = new Map();
    lineCaches.set(c,lines);
  }
  const key = (speech ? 's' : 'a') + max + ':' + text;
  const previous = lines.get(key);
  if (previous) return previous;
  c.font = speech ? SAY_FONT : BUBBLE_FONT;
  let fitted = text;
  let width = c.measureText(fitted).width;
  if (width > max-30) {
    const chars=Array.from(fitted);
    let lo=0,hi=chars.length;
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2);
      if(c.measureText(chars.slice(0,mid).join('')+'…').width<=max-30)lo=mid;
      else hi=mid-1;
    }
    fitted=chars.slice(0,lo).join('')+'…';
    width=c.measureText(fitted).width;
  }
  const result = {fitted,w:Math.min(max,Math.round(width+30))};
  if (lines.size >= 256) lines.delete(lines.keys().next().value!);
  lines.set(key,result);
  return result;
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
  clock = 0,
) {
  const bubbles: { x: number; y: number; text: string; speech: boolean; priority: number; alpha: number }[] =
    [];
  function add(text: string, x: number, y: number, speech: boolean, focused = false, alpha = 1, reaction = false) {
    if ((!enabled && !reaction) || !text || alpha <= 0) return;
    if (x * scale + ox < 0 || x * scale + ox > width || y * groundY + oy < 0 || y * groundY + oy > height)
      return;
    bubbles.push({ x, y, text, speech, priority: reaction ? 5 : Number(focused) * 2 + Number(speech), alpha });
  }
  function say(site: string, side: number, x: number, y: number, focused = false, round = 0) {
    if (!enabled || !side || !chats[site]) return;
    const alternate = round % 2 ? ({ park:'parkAlt', bench:'benchAlt', court:'quickPass', football:'quickPass', break:'benchAlt' } as Record<string,string>)[site] : undefined;
    const lines = chats[alternate ?? site]();
    add(lines[side < 0 ? 0 : 1] ?? lines[0], x, y, true, focused);
  }
  function paint(labels: { x: number; y: number; width: number }[] = [], unit = 1, plates:Obstacles = []) {
    if (!bubbles.length) return;
    const scene=stageSpeech.get(c.canvas);
    if(scene){scene.push(...bubbles);return;}
    c.save();
    c.scale(1 / scale, 1 / groundY);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const used: { left: number; top: number; right: number }[] = [];
    // A wide overview can contain the entire population. Keep a limited
    // number of full-size lines, with the followed visitor served first.
    const limit = scale < 0.65 ? Math.max(1, Math.min(3, Math.floor(width / 300))) : Infinity;
    for (const bubble of bubbles.sort((a, b) => b.priority - a.priority)) {
      if (used.length >= limit) break;
      const x = Math.round(bubble.x * scale);
      const speech=bubble.speech||bubble.priority===5;
      const h=Math.max(23,speech?SAY_H:BUBBLE_H);
      let top=Math.round(bubble.y*groundY)-h-7;
      if (bubble.priority===5) top=Math.max(3-oy,top);
      if (top + oy < 2) continue;
      const max=Math.min(width-8,speech?SAY_MAX_W:BUBBLE_MAX_W);
      if (max < 14) continue;
      const {fitted,w}=fitLine(c,bubble.text,speech,max);
      const left = Math.round(Math.max(4 - ox, Math.min(width - w - 4 - ox, x - w / 2)));
      // Move up only far enough to clear the protected opening. Skip a
      // blocked line rather than attaching it to a distant speaker.
      const anchor = top;
      for (let pass=0;pass<=plates.length;pass++) {
        const blocked=obstruction(plates,left+ox-2,top+oy-2,left+ox+w+2,top+oy+h+9);
        if (!blocked) break;
        top = Math.floor(blocked.top-oy-h-9);
        if (top+oy<2 || anchor-top>34) break;
      }
      if (top+oy<2 || anchor-top>34) continue;
      if (bubble.priority!==5 && labels.some(label =>
        Math.abs(label.x*unit-(left+w/2)) < (label.width*unit+w)/2 &&
        label.y*unit < top+h+5 && (label.y+14)*unit > top)) continue;
      if (used.some(r => Math.abs(top-r.top)<34 && left<r.right+4 && left+w+4>r.left))
        continue;
      used.push({ left, top, right: left + w });
      c.font=speech?SAY_FONT:BUBBLE_FONT;
      c.textAlign='left';
      const chat = speech || bubble.priority === 5;
      const mid = top+h/2;
      const tip = Math.max(left+10,Math.min(left+w-10,x));
      c.save();
      c.globalAlpha *= bubble.alpha;
      c.translate(0, 3*(1-bubble.alpha));
      c.beginPath();
      c.roundRect(left,top,w,h,chat?10:4);
      c.fillStyle = chat?'#fff9e8':'#13243c';
      c.strokeStyle = chat?'#392e44':'#7ee8d7';
      c.lineWidth=1.5;
      c.stroke();
      c.fill();
      if(chat){
        c.beginPath();
        c.moveTo(tip-4,top+h-1);
        c.lineTo(tip,top+h+4);
        c.lineTo(tip+4,top+h-1);
        c.stroke();
        c.fill();
        c.fillStyle='#ab4061';
        for(let i=0;i<3;i++) c.fillRect(left+6+i*4,mid-1-Math.sin(clock*5-i),2.6,3);
      }else{
        c.strokeStyle='#ffce79';
        c.strokeRect(left+7,mid-5,9,11);
        c.fillStyle='#ffce79';
        c.fillRect(left+9,mid-7,5,3);
        c.fillRect(left+9,mid-1,5,1);
        c.fillRect(left+9,mid+2,3,1);
      }
      c.fillStyle=chat?'#25203a':'#efffff';
      c.fillText(fitted,left+22,mid+.5);
      c.restore();
    }
    c.restore();
  }
  return { say, add, paint };
}

// Keep timing across redraws. A paused walker at a crossing is still on the same trip.
export function actionTiming() {
  const states = new Map<string, { text: string; start: number }>();
  return {
    forget(id: string) {
      states.delete(id);
    },
    alpha(id: string, text: string, clock: number, persistent: boolean) {
      const previous = states.get(id);
      if (previous?.text !== text) states.set(id, { text, start: clock });
      const age = clock - states.get(id)!.start;
      return persistent ? 1 : Math.max(0, Math.min(1, age / 0.15, (3.4 - age) / 0.4));
    },
  };
}
