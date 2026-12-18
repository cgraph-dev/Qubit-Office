import { tr } from '../../../../shared/i18n';
import type { Place } from '../layout/grounds';
import type { Step } from './steps';
import type { Character } from './character';

// Only local venue hosts take shifts. Never assign simulated duties to a live session.
const shifts = [
  ['raise_hand', 'water', () => tr('A boia está no lugar.')],
  ['talk', 'phone', () => tr('As chaves estão aqui.')],
  ['use', 'box', () => tr('Vou conferir a carga.')],
  ['use', 'box', () => tr('Hora de alimentar os animais!')],
  ['use', 'water', () => tr('Vou regar as flores.')],
  ['raise_hand', 'papers', () => tr('O passeio começa aqui!')],
  ['raise_hand', 'papers', () => tr('Ingressos, por favor!')],
  ['use', 'phone', () => tr('Pode testar o microfone?')],
  ['cheer', 'none', () => tr('Palmas para a próxima dança!')],
  ['talk', 'phone', () => tr('Combinamos o preço antes. Tudo bem?')],
  ['read', 'papers', () => tr('Posso ajudar em particular.')],
  ['read', 'phone', () => tr('Equipe de plantão, na escuta?')],
  ['raise_hand', 'papers', () => tr('Última chamada para embarque!')],
  ['read', 'papers', () => tr('O relatório está pronto para revisão.')],
  ['read', 'book', () => tr('Vamos testar outra hipótese.')],
  ['use', 'coffee', () => tr('Seu pedido está pronto!')],
  ['cheer', 'none', () => tr('Prontos para a próxima rodada?')],
  ['read', 'book', () => tr('Achei uma passagem no mapa!')],
 ] as const;
const jobs = {
  beach: 0,
  pool: 0,
  marina: 0,
  island: 1,
  hotel: 1,
  homes: 1,
  suburb: 1,
  trailers: 1,
  port: 2,
  base: 2,
  depot: 2,
  zoo: 3,
  farm: 3,
  garden: 4,
  park: 4,
  forest: 4,
  cemetery: 4,
  fair: 5,
  square: 5,
  cinema: 6,
  theatre: 6,
  studio: 7,
  alley: 7,
  borough: 7,
  cabaret: 8,
  redstreet: 9,
  vice: 10,
  hospital: 10,
  prison: 11,
  police: 11,
  fire: 11,
  airport: 12,
  station: 12,
  bank: 13,
  exchange: 13,
  brokerage: 13,
  hall: 13,
  school: 14,
  tech: 14,
  cafe: 15,
  restaurant: 15,
  market: 15,
  arcade: 16,
  pingpong: 16,
  court: 16,
  football: 16,
  cave: 17,
  dungeon: 17,
  castle: 17,
} as const satisfies Record<Place,number>;

export function onShift(ch: Character,site:string){
  return ch.id.startsWith('venue-host/'+site+'/');
}

export function dutyLine(place:Place, id:string){
  if(id.endsWith('/1'))return 'I can take a private statement.';
  if(id.endsWith('/2'))return 'I’ll check the record independently.';
  const line = shifts[jobs[place]][2];
  return line();
}

export function duty(place:string,ch:Character,clock:()=>number): Step[]{
  const [pose,held]=ch.id.endsWith('/1')?['talk','phone'] as const:
    ch.id.endsWith('/2')?['read','papers'] as const:shifts[jobs[place as Place]];
  const reply=dutyLine(place as Place,ch.id);
  return [
    {t:'act',pose,held,ms:1900},
    {t:'do',fn:()=>ch.showBubble('',reply,3000,clock())},
    {t:'act',pose:'talk',dir:'down',ms:2200},
    {t:'act',pose,held,ms:1800},
  ];
}
