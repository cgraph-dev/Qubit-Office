import { tr } from '../../../../shared/i18n';
import type { HeldItem, Pose } from '../../art/api';

type Errand = readonly [from:string, to:string, item:HeldItem, first:Pose, last:Pose, line:()=>string];
export const errands: readonly Errand[] = [
  ['cafe', 'park', 'coffee', 'drink', 'stretch', () => tr("Café no jardim.")],
  ['park', 'zoo', 'book', 'read', 'raise_hand', () => tr("Será uma lontra?")],
  ['zoo', 'school', 'papers', 'use', 'read', () => tr("Desenhei a girafa!")],
  ['school', 'studio', 'book', 'read', 'talk', () => tr("Vamos gravar a peça?")],
  ['studio', 'cinema', 'papers', 'read', 'cheer', () => tr("Estreia hoje!")],
  ['cinema', 'restaurant', 'none', 'laugh', 'talk', () => tr("Jantar a dois?")],
  ['restaurant', 'homes', 'box', 'use', 'raise_hand', () => tr("Sobrou pizza!")],
  ['homes', 'market', 'papers', 'read', 'use', () => tr("Falta pão.")],
  ['market', 'marina', 'box', 'use', 'talk', () => tr("Isca fresca!")],
  ['marina', 'beach', 'water', 'drink', 'stretch', () => tr("Hora de nadar.")],
  ['beach', 'hotel', 'none', 'stretch', 'groom', () => tr("Preciso de uma ducha.")],
  ['hotel', 'station', 'papers', 'read', 'raise_hand', () => tr("O expresso das seis!")],
  ['station', 'airport', 'papers', 'use', 'read', () => tr("Qual é o portão?")],
  ['airport', 'suburb', 'box', 'raise_hand', 'talk', () => tr("Trouxe lembranças!")],
  ['suburb', 'garden', 'water', 'use', 'drink', () => tr("As mudas têm sede.")],
  ['garden', 'farm', 'box', 'use', 'cheer', () => tr("Colhi as sementes.")],
  ['farm', 'cafe', 'box', 'use', 'talk', () => tr("Leite para o café.")],
  ['court', 'pool', 'water', 'stretch', 'drink', () => tr("Soltar os ombros.")],
  ['pool', 'pingpong', 'paddle', 'use', 'play', () => tr("Uma revanche?")],
  ['pingpong', 'arcade', 'none', 'rps', 'laugh', () => tr("Quem escolhe o jogo?")],
  ['arcade', 'alley', 'controller', 'game', 'cheer', () => tr("Bati o recorde!")],
  ['alley', 'cabaret', 'none', 'groom', 'raise_hand', () => tr("Ainda dá tempo?")],
  ['cabaret', 'redstreet', 'none', 'talk', 'raise_hand', () => tr("Só com consentimento.")],
  ['redstreet', 'cafe', 'none', 'talk', 'stretch', () => tr("Não é não. Vou sair.")],
  ['vice', 'hospital', 'papers', 'read', 'raise_hand', () => tr("Preciso de ajuda.")],
  ['hospital', 'garden', 'book', 'read', 'stretch', () => tr("Ar fresco, enfim.")],
  ['police', 'hall', 'papers', 'use', 'talk', () => tr("Levo o relatório.")],
  ['hall', 'square', 'papers', 'read', 'raise_hand', () => tr("Vou anunciar o dia!")],
  ['square', 'theatre', 'papers', 'read', 'cheer', () => tr("Dois ingressos!")],
  ['theatre', 'cafe', 'none', 'laugh', 'talk', () => tr("Que final! Um café?")],
  ['bank', 'exchange', 'papers', 'read', 'use', () => tr("Confira o saldo.")],
  ['exchange', 'brokerage', 'papers', 'use', 'read', () => tr("Fechou em alta.")],
  ['brokerage', 'tech', 'laptop', 'use', 'talk', () => tr("O gráfico travou.")],
  ['tech', 'tower', 'laptop', 'use', 'cheer', () => tr("Voltou a funcionar!")],
  ['tower', 'court', 'water', 'stretch', 'drink', () => tr("Pausa para treinar.")],
  ['football', 'restaurant', 'water', 'drink', 'cheer', () => tr("Almoço do time!")],
  ['forest', 'cave', 'book', 'read', 'use', () => tr("Pegadas na trilha!")],
  ['cave', 'dungeon', 'papers', 'use', 'read', () => tr("Achei outro túnel.")],
  ['dungeon', 'castle', 'book', 'read', 'cheer', () => tr("Decifrei a runa!")],
  ['castle', 'cemetery', 'papers', 'read', 'talk', () => tr("Conheço esse nome.")],
  ['cemetery', 'forest', 'none', 'stand', 'stretch', () => tr("Vou andar um pouco.")],
  ['island', 'port', 'box', 'use', 'raise_hand', () => tr("Carga para o cais.")],
  ['port', 'depot', 'papers', 'read', 'use', () => tr("Conferi o manifesto.")],
  ['depot', 'borough', 'box', 'use', 'talk', () => tr("Entrega expressa!")],
  ['borough', 'trailers', 'box', 'raise_hand', 'use', () => tr("Trouxe ferramentas.")],
  ['trailers', 'forest', 'water', 'drink', 'stretch', () => tr("Vamos acampar?")],
  ['base', 'airport', 'papers', 'read', 'raise_hand', () => tr("Chegou a equipe.")],
  ['fire', 'school', 'book', 'read', 'talk', () => tr("Hoje tem simulado.")],
  ['prison', 'hall', 'papers', 'read', 'use', () => tr("Pedido de visita.")],
  ['park', 'cinema', 'papers', 'groom', 'cheer', () => tr("Encontro no cinema!")],
];

// One intent per departure. Give exhausted walkers a rest after exercise,
// and leave some departures unplanned so other interests get a turn.
export function intention(site:string, seed:number, visits:number, hour:number) {
  const options = errands.filter(row => row[0] === site);
  if (!options.length || (seed + visits) % 4 === 0) return;
  if (site === 'park') return options[hour >= 17 ? 1 : 0];
  return options[0];
}

export function restDraw(seed:number, visits:number) {
  let n = Math.imul(seed ^ Math.imul(visits, 0x9e3779b9), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 16), 0xc2b2ae35);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

// Routes are single-use. A work recall or reroute immediately drops the beat.
const departures = new WeakMap<number[], {start:number; row:Errand}>();
export function prepare(route:number[], from:string, to:string, start:number) {
  const row = errands.find(r => r[0] === from && r[1] === to);
  if (row && route.length) departures.set(route,{start,row});
}
export function departure(route:number[], clock:number) {
  const event = route.length && departures.get(route);
  if (!event) return;
  const age = clock - event.start;
  if (age < 0 || age >= 3.6) return;
  const [, ,held,first,last,line] = event.row;
  return {held: age < 1.8 || last === 'read' || last === 'drink' || last === 'play' ? held : 'none' as const,
    pose:age < 1.8 ? first : last, line};
}
