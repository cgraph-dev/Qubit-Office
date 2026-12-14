import { tr } from '../../../../shared/i18n';
import type { HeldItem } from '../../art/api';

// Only the second stop uses these props. The first is a separate errand.
// Special lots keep their hand-authored standing gestures and route.
const stops: Record<string, [HeldItem | undefined, () => string]> = {
  tower: ['papers', () => tr('Vou revisar a pauta.')],
  market: ['phone', () => tr('Falta o pão!')],
  hall: ['papers', () => tr('A reunião é no térreo.')],
  hotel: ['phone', () => tr('Já tenho a reserva.')],
  police: ['papers', () => tr('Achei o endereço.')],
  hospital: ['water', () => tr('Um gole antes de entrar.')],
  theatre: ['papers', () => tr('Fileira B, bem no meio!')],
  station: ['phone', () => tr('Meu trem chega em breve.')],
  cafe: ['phone', () => tr('O que tem no cardápio?')],
  school: ['book', () => tr('Achei o capítulo.')],
  cinema: ['popcorn', () => tr('Vou guardar um pouco.')],
  borough: ['water', () => tr('Uma pausa na sombra.')],
  redstreet: ['phone', () => tr('Mandei minha localização.')],
  cabaret: ['phone', () => tr('O show começa às oito.')],
  arcade: ['phone', () => tr('Bati meu recorde!')],
  alley: ['phone', () => tr('Vou salvar esta música.')],
  exchange: ['laptop', () => tr('Vou comparar os gráficos.')],
  brokerage: ['papers', () => tr('Aqui está a cotação.')],
  bank: ['papers', () => tr('Vou conferir o recibo.')],
  tech: ['laptop', () => tr('Achei o erro na tela.')],
  studio: ['papers', () => tr('Vamos ensaiar a abertura.')],
  restaurant: ['phone', () => tr('Hoje tem sopa!')],
  suburb: ['phone', () => tr('É a casa da esquina.')],
  homes: ['book', () => tr('Só mais um capítulo.')],
  castle: ['book', () => tr('A lenda fala de uma torre.')],
  cave: ['water', () => tr('Vou encher o cantil.')],
  depot: ['phone', () => tr('Qual é a plataforma?')],
  prison: ['papers', () => tr('Vou conferir o horário.')],
  fire: ['water', () => tr('Água depois do treino.')],
  island: [undefined, () => tr('Dá para ver o cais!')],
  airport: [undefined, () => tr('Portão confirmado.')],
  trailers: [undefined, () => tr('Quer um café também?')],
  base: [undefined, () => tr('Hora de alongar.')],
  vice: [undefined, () => tr('Vou chamar uma carona.')],
  cemetery: [undefined, () => tr('Um minuto de silêncio.')],
  dungeon: [undefined, () => tr('A runa está brilhando!')],
  port: [undefined, () => tr('Caixa no lugar!')],
  square: [undefined, () => tr('Um café perto da fonte.')],
  forest: [undefined, () => tr('Ouvi um pássaro ali.')],
  zoo: [undefined, () => tr('Hora de alimentar a tartaruga!')],
  penguins: [undefined, () => tr('Olha o mergulho!')],
  elephants: [undefined, () => tr('Banho de tromba!')],
  zebras: [undefined, () => tr('Chegou o feno!')],
  lions: [undefined, () => tr('Olha a bola quicando!')],
};

export function benchProp(site: string) {
  return stops[site]?.[0];
}

export function stopLine(site: string, habitat?: number) {
  const key = habitat === undefined ? site : ['penguins', 'elephants', 'zebras', 'lions'][habitat];
  return stops[key]?.[1]();
}
