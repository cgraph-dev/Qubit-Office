import { sceneLines } from './conversation';
import { tr } from '../../../../shared/i18n';

// Dialogue belongs to the local scene, never to the session transcript.
const lines: Record<string, () => [string, string]> = {
  zoo: () => [tr('Viu as pegadas?'), tr('Vão até o lago!')],
  pool: () => [tr('Mais uma volta?'), tr('Até a borda azul!')],
  dungeon: () => [tr('O chão brilhou!'), tr('Siga as runas.')],
  port: () => [tr('Qual é o nosso cais?'), tr('O da boia vermelha.')],
  market: () => [tr('Onde deixo a entrega?'), tr('No balcão, por favor.')],
  forest: () => [tr('Ouviu aquele canto?'), tr('Bem acima da trilha!')],
  studio: () => [tr('O som está bom?'), tr('Alto e claro!')],
  restaurant: () => [tr('Vamos dividir o prato?'), tr('Vou pegar outro garfo.')],
  'hall.council': () => [tr('A fonte fica no centro?'), tr('Sim, e os bancos à sombra.')],
  hall: () => [tr('Quem vai apresentar?'), tr('Eu começo pela praça.')],
  arcade: () => [tr('Qual é o recorde?'), tr('Faltam dez pontos!')],
  hotel: () => [tr('Seu quarto dá para a praça.'), tr('Dá para ver a fonte?')],
  station: () => [tr('É aqui o trem para o porto?'), tr('Sim, na segunda plataforma.')],
  'airport.ticket': () => [tr('Já abriram o portão?'), tr('Sim, estamos na próxima fila.')],
  trailers: () => [tr('Lembra da estrada na serra?'), tr('E da raposa na curva!')],
  castle: () => [tr('Ouvi passos lá em cima.'), tr('Mas o fantasma flutua!')],
  cemetery: () => [tr('Acendo outra vela?'), tr('Aqui, ao lado das flores.')],
  depot: () => [tr('Viu a cor original do táxi?'), tr('Amarelo debaixo do pó!')],
  marina: () => [tr('A boia acabou de sumir!'), tr('Olha o tamanho desse peixe!')],
  tech: () => [tr('O robô parou na curva.'), tr('Vamos repetir em câmera lenta.')],
  cave: () => [tr('O cristal mudou de cor.'), tr('Marque esse ponto no mapa.')],
  island: () => [tr('Onde fica a varanda?'), tr('Siga os azulejos azuis.')],
  cinema: () => [tr('Guardei dois lugares no meio.'), tr('Cheguei com a pipoca!')],
  theatre: () => [tr('As luzes estão baixando.'), tr('Lá vem a orquestra!')],
  airport: () => [tr('Você viu a minha mala?'), tr('A azul? Acabou de chegar.')],
  cafe: () => [tr('Café depois?'), tr('Com pão de queijo!')],
  garden: () => [tr('Que tal plantar hortelã?'), tr('Faço o chá!')],
  farm: () => [tr('Colheu cenouras?'), tr('Sim, vamos fazer sopa!')],
  court: () => [tr('Mais uma cesta?'), tr('Do meio da quadra!')],
  football: () => [tr('Treinamos passes?'), tr('Só de primeira!')],
  pingpong: () => [tr('Que efeito foi esse?'), tr('Um truque de pulso!')],
  beach: () => [tr('Saque de novo?'), tr('Manda pra cá!')],
};
export function exchange(venue: string, elapsed: number, action?: string) {
  if (elapsed < 0 || elapsed >= 8) return '';
  const script = lines[venue + '.' + action] ?? lines[venue];
  const pair = script ? script() : sceneLines(venue);
  const line = pair?.[elapsed < 4 ? 0 : 1];
  return line ? '“' + line + '”' : '';
}
