import { tr } from '../../../../shared/i18n';

const titles = {
  garden: () => tr('Jardim das velas'),
  chapel: () => tr('Sino da capela'),
  crypt: () => tr('Caminho da cripta'),
  portrait: () => tr('Galeria dos retratos'),
  library: () => tr('Biblioteca · escada secreta'),
  vault: () => tr('Cofre do castelo'),
  lab: () => tr('Laboratório da torre'),
  roof: () => tr('Terraço da torre'),
  supper: () => tr('Jantar à luz de velas'),
  ball: () => tr('Baile dos fantasmas'),
  falls: () => tr('Atrás da cachoeira'),
  notes: () => tr('Melodia de cristal'),
  beam: () => tr('Feixe de luz'),
  mine: () => tr('Vagonete da mina'),
  lake: () => tr('Lago subterrâneo'),
  wood: () => tr('Saída da floresta'),
  mirror: () => tr('Espelhos e placas'),
  bridge: () => tr('Ponte retrátil'),
  treasure: () => tr('Câmara do tesouro'),
  mushroom: () => tr('Gruta dos cogumelos'),
  flood: () => tr('Túnel inundado'),
  den: () => tr('Toca do dragão'),
  bazaar: () => tr('Bazar ao luar'),
  glass: () => tr('Estufa mágica'),
  stars: () => tr('Observatório flutuante'),
  haven: () => tr('Santuário dos dragões'),
};
type Room = keyof typeof titles;
const routes: Record<string, Room[]> = {
  'cemetery/light': ['garden', 'chapel', 'crypt'],
  'castle/spell': ['portrait', 'library', 'vault', 'lab', 'roof'],
  'castle/ghost': ['garden', 'supper', 'ball'],
  'cave/gem': ['falls', 'notes', 'beam'],
  'cave/scan': ['mine', 'lake', 'wood'],
  'dungeon/rune': ['mirror', 'bridge', 'treasure'],
  'dungeon/chest': ['mushroom', 'flood', 'den', 'treasure'],
  'castle/sky': ['bazaar', 'glass', 'stars', 'haven'],
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));

// Each chamber has a left entrance, a contact pause and a right exit.
// Pure sampling allows a partner to leave mid-puzzle and a solo visitor
// to take over without needing a latch, timer or persistent game state.
export function trailAt(
  site: string,
  action: string | undefined,
  visit: number,
  age: number,
  duration: number,
  still: boolean,
  pair: boolean,
) {
  const sky = !action && site === 'castle' && visit % 4 === 2;
  const route = routes[site + '/' + (sky ? 'sky' : action)];
  if (!route) return;
  const progress = (still ? 0.5 : clamp(age / (sky ? Math.max(1, duration) : 8))) * route.length;
  const index = Math.min(route.length - 1, Math.floor(progress));
  const room = route[index],
    p = still ? 0.5 : progress - index;
  const x = Math.round(12 + 154 * clamp(p / 0.32) + 206 * clamp((p - 0.64) / 0.36));
  const contact = clamp((p - 0.32) / 0.14);
  const helperPlate = pair && p >= 0.25;
  const plate = p >= 0.32 && (!pair || helperPlate);
  const gate = plate ? clamp((contact - 0.6) * 2.5) : 0;
  return {
    room,
    title: titles[room](),
    p,
    x,
    contact,
    gate,
    plate,
    helperPlate,
    walking: p < 0.32 || p > 0.64,
    souvenir: sky ? index + Number(p >= 0.46) : 0,
  };
}
export type Trail = NonNullable<ReturnType<typeof trailAt>>;
