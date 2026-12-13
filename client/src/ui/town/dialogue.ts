import { tr } from '../../../../shared/i18n';

// Dialogue belongs to the local scene, never to the session transcript.
const lines: Record<string, () => [string, string]> = {
  hotel: () => [tr('Uma partida antes do jantar?'), tr('Só se eu puder sacar!')],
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
export function exchange(venue: string, elapsed: number) {
  const script = lines[venue];
  if (!script || elapsed < 0 || elapsed >= 8) return '';
  const pair = script();
  return elapsed < 4 ? '“' + pair[0] + '”' : '“' + pair[1] + '”';
}
