// Ícones da interface em pixel art (mapas de pixels -> SVG com bordas nítidas), coerentes com o escritório.
// Cada '#' é um pixel pintado com currentColor; renderizados a 2 px de tela por pixel.

function pixelPaths(rows: readonly string[], palette: Readonly<Record<string, string>>): string {
  let out = '';
  for (const [ch, color] of Object.entries(palette)) {
    let d = '';
    rows.forEach((row, y) => {
      // Agrupa pixels consecutivos da linha num único retângulo.
      let x = 0;
      while (x < row.length) {
        if (row[x] !== ch) {
          x++;
          continue;
        }
        let run = 1;
        while (row[x + run] === ch) run++;
        d += `M${x} ${y}h${run}v1h-${run}z`;
        x += run;
      }
    });
    if (d) out += `<path fill="${color}" d="${d}"/>`;
  }
  return out;
}

export function pixelIcon(rows: readonly string[], palette: Readonly<Record<string, string>> = { '#': 'currentColor' }, cls = 'ui-px-icon'): string {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  return `<svg class="${cls}" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${pixelPaths(rows, palette)}</svg>`;
}

// Small HUD sprites share the same light source and a dark rim against selected buttons.
export function hudIcon(rows: string[]): string {
  return pixelIcon(rows, {
    k: '#21142e', w: '#fff8dc', a: '#ffcb5c', o: '#eb8148',
    b: '#65ccff', t: '#60f2d2', v: '#b793ea', r: '#ff75a1',
  });
}

export const ICONS = {
  mapFold: hudIcon([
    '..kk...kk.',
    '.kttkkkwwk',
    'ktwtkwkaak',
    'ktttkwkark',
    'kttwkbkaak',
    'ktttkbkwak',
    'kwwtkbkaak',
    'ktttkbkwkk',
    '.kkwkkkwk.',
    '...k...k..',
  ]),
  meeting: hudIcon([
    '....ww....',
    '..wwaaww..',
    '.waaaaaaw.',
    'wakkkkkkaw',
    'wakbbbbkaw',
    'wakbbabkaw',
    'wakbbbbkaw',
    'oakbbbbkao',
    'oakbbbbkao',
    'ookkkkkkoo',
  ]),
  roomGuide: hudIcon([
    '....kk....',
    '.kkkaakkk.',
    'kttttttttk',
    'kbbbbbbbbk',
    '.kkkaakkk.',
    'kwwwwwwwwk',
    'oaaaaaaaok',
    '.kkkaakkk.',
    '....oo....',
    '...kook...',
  ]),
  overview: hudIcon([
    'www....www',
    'w........w',
    'w...aa...w',
    '...awwa...',
    '..awkkwa..',
    '..owkkwo..',
    '...owwo...',
    'w...oo...w',
    'w........w',
    'www....www',
  ]),
  zoomIn: hudIcon([
    '..wwww....',
    '.wbbbbw...',
    'wbkwkkbw..',
    'wbwwwkbw..',
    'wbkwkkbw..',
    'wbkkkkbw..',
    '.wbbbbwak.',
    '..wwwwkoak',
    '.......koa',
    '........ko',
  ]),
  zoomOut: hudIcon([
    '..wwww....',
    '.wbbbbw...',
    'wbkkkkbw..',
    'wbwwwkbw..',
    'wbkkkkbw..',
    'wbkkkkbw..',
    '.wbbbbwak.',
    '..wwwwkoak',
    '.......koa',
    '........ko',
  ]),
  sidebar: hudIcon([
    'wwwwwwwwww',
    'wookkkkkkw',
    'waakbbbbkw',
    'wookkkkkkw',
    'waakbbkkkw',
    'wookkkkkkw',
    'waakbbbbkw',
    'wookkkkkkw',
    'bbbkkkkkkb',
    'bbbbbbbbbb',
  ]),
  feed: hudIcon([
    '.wwwwwwww.',
    'wkkkkkkkkw',
    'wkaaaaaakw',
    'wkkkkkkkkw',
    'wkttttkkkw',
    'wkkkkkkkkw',
    '.bbbbbbbb.',
    '...bbbk...',
    '...bb.....',
    '...b......',
  ]),
  settings: hudIcon([
    '....ww....',
    '.ww.ww.ww.',
    '.bwwwwwwb.',
    '..wwkkww..',
    'wwbkkkkbww',
    'bbbkkkkbbb',
    '..bbkkbb..',
    '.bbbbbbbb.',
    '.bb.bb.bb.',
    '....vv....',
  ]),
  help: hudIcon([
    '..wwwwww..',
    '.waaaaaaw.',
    'wakkkkkkaa',
    'wakkkkkkaa',
    '.....kaao.',
    '....kaao..',
    '....oo....',
    '..........',
    '....ww....',
    '....aa....',
  ]),
  maximize: pixelIcon([
    '..........',
    '.####.....',
    '.##.......',
    '.#.#......',
    '.#........',
    '........#.',
    '......#.#.',
    '.......##.',
    '.....####.',
    '..........',
  ]),
  restore: pixelIcon([
    '..........',
    '...#......',
    '...#......',
    '.###......',
    '..........',
    '..........',
    '......###.',
    '......#...',
    '......#...',
    '..........',
  ]),
  pencil: pixelIcon([
    '.......##.',
    '......#..#',
    '.....#..#.',
    '....#..#..',
    '...#..#...',
    '..#..#....',
    '.#..#.....',
    '.#.#......',
    '.##.......',
    '..........',
  ]),
  close: pixelIcon([
    '..........',
    '.##....##.',
    '.###..###.',
    '..######..',
    '...####...',
    '...####...',
    '..######..',
    '.###..###.',
    '.##....##.',
    '..........',
  ]),
  search: pixelIcon([
    '.####.....',
    '#....#....',
    '#....#....',
    '#....#....',
    '#....#....',
    '.####.....',
    '.....##...',
    '......##..',
    '.......##.',
    '........#.',
  ]),
  copy: pixelIcon([
    '...#######',
    '...#.....#',
    '...#.....#',
    '#######..#',
    '#.....#..#',
    '#.....#..#',
    '#.....####',
    '#.....#...',
    '#.....#...',
    '#######...',
  ]),
  check: pixelIcon([
    '..........',
    '.........#',
    '........##',
    '.......##.',
    '#.....##..',
    '##...##...',
    '.##.##....',
    '..###.....',
    '...#......',
    '..........',
  ]),
  follow: pixelIcon([
    '....##....',
    '....##....',
    '..######..',
    '.#......#.',
    '##..##..##',
    '##..##..##',
    '.#......#.',
    '..######..',
    '....##....',
    '....##....',
  ]),
  center: pixelIcon([
    '###....###',
    '#........#',
    '#........#',
    '....##....',
    '...####...',
    '...####...',
    '....##....',
    '#........#',
    '#........#',
    '###....###',
  ]),
  hand: pixelIcon([
    '...#.#....',
    '..#.#.#...',
    '..#.#.#.#.',
    '..#.#.#.#.',
    '..#######.',
    '#.#######.',
    '##.######.',
    '.########.',
    '..######..',
    '...####...',
  ]),
  warn: pixelIcon([
    '....##....',
    '...####...',
    '...#..#...',
    '..##..##..',
    '..##..##..',
    '.###..###.',
    '.########.',
    '####..####',
    '##########',
    '..........',
  ]),
  labels: pixelIcon(['.#####....','#.....#...','#.##...#..','#.##....#.','#........#','#........#','.#......#.','..#....#..','...#..#...','....##....']),
  star: pixelIcon([
    '....##....',
    '....##....',
    '...#..#...',
    '####..####',
    '#........#',
    '.#......#.',
    '..#....#..',
    '..#.##.#..',
    '.#.#..#.#.',
    '.##....##.',
  ]),
  starFilled: pixelIcon([
    '....##....',
    '....##....',
    '...####...',
    '##########',
    '.########.',
    '..######..',
    '..######..',
    '..##..##..',
    '.##....##.',
    '.##....##.',
  ]),
  clock: pixelIcon([
    '..######..',
    '.#......#.',
    '#....#...#',
    '#....#...#',
    '#....###.#',
    '#........#',
    '#........#',
    '.#......#.',
    '..######..',
    '..........',
  ]),
  // Ampulheta (esperando o shell): moldura na cor do texto e areia âmbar caindo.
  hourglass: pixelIcon(
    [
      '#########',
      '.#sssss#.',
      '.#sssss#.',
      '..#sss#..',
      '...#s#...',
      '...#s#...',
      '..#.s.#..',
      '.#..s..#.',
      '.#.sss.#.',
      '#########',
    ],
    { '#': 'currentColor', s: '#f7c76b' },
  ),
  // Janela de terminal com o prompt ">_".
  terminal: pixelIcon([
    '##########',
    '#........#',
    '#.#......#',
    '#..#.....#',
    '#...#....#',
    '#..#.....#',
    '#.#..###.#',
    '#........#',
    '##########',
  ]),
  /** Pessoa com um +: novo agente (o + sozinho já é o "aproximar" da câmera). */
  newAgent: pixelIcon(['..##......', '.####.....', '.####...#.', '..##...###', '........#.', '.####.....', '######....', '######....']),
  delivery: pixelIcon(['...####...', '..#....#..', '.#......#.', '##########', '#....#...#', '#...###..#', '#....#...#', '#........#', '##########']),
  chevronLeft: pixelIcon(['....##', '...##.', '..##..', '.##...', '..##..', '...##.', '....##']),
  chevronRight: pixelIcon(['##....', '.##...', '..##..', '...##.', '..##..', '.##...', '##....']),
  mic: pixelIcon(['...##...', '..####..', '..####..', '..####..', '#.####.#', '#..##..#', '.#....#.', '..####..', '...##...', '..####..']),
  stopRec: pixelIcon(['........', '.######.', '.######.', '.######.', '.######.', '.######.', '.######.', '........']),
  attach: pixelIcon(['...###..', '..#...#.', '..#.#.#.', '..#.#.#.', '..#.#.#.', '..#.#.#.', '..#...#.', '...###..']),
  lock: pixelIcon(['..####..', '.##..##.', '.#....#.', '.#....#.', '########', '###..###', '###..###', '########', '########']),
  chevronDown: pixelIcon(['#......#', '##....##', '.##..##.', '..####..', '...##...']),
  chevronUp: pixelIcon(['...##...', '..####..', '.##..##.', '##....##', '#......#']),
  arrowDown: pixelIcon(['...##...', '...##...', '...##...', '#######.', '.#####..', '..###...', '...#....'].map((r) => r.padEnd(8, '.'))),
  /** Cidade do Qubit Office World (botão Mundo): prédios de alturas diferentes. */
  city: hudIcon([
    '......aa..',
    '.....awwa.',
    '.ww..akaa.',
    'wbbw.aaaa.',
    'wbkw.akaa.',
    'wbbw.aaaa.',
    'wkkw.akaa.',
    'wbbw.aaaa.',
    'bbbb.oooo.',
    'tttttttttt',
  ]),
  /** O escritório (botão de volta da cidade): um prédio com porta. */
  office: pixelIcon(['..######..', '..#.##.#..', '..######..', '..#.##.#..', '..######..', '..#.##.#..', '..##..##..', '..##..##..', '##########']),
} as const;

export type IconKey = keyof typeof ICONS;

/** Fallback Qubit mark when /assets/brand/logo-mark.png is unavailable. */
export const FALLBACK_MARK = pixelIcon(
  [
    '.....####.....',
    '...########...',
    '..##..##..##..',
    '.##...##...##.',
    '##....##....##',
    '##....##....##',
    '##....##....##',
    '##....##....##',
    '.##...##...##.',
    '..##..##..##..',
    '...########...',
    '.....####.....',
  ],
  { '#': '#38bdf8' },
  'ui-px-icon ui-mark',
);

const PIXEL_FONT: Readonly<Record<string, readonly string[]>> = {
  Q: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
};

function pixelWord(text: string): string[] {
  const glyphs = [...text].map((ch) => (ch === ' ' ? ['...', '...', '...', '...', '...', '...', '...'] : PIXEL_FONT[ch]));
  const rows: string[] = [];
  for (let y = 0; y < 7; y++) {
    rows.push(glyphs.map((g) => g[y]).join('.').replace(/\.+$/, ''));
  }
  return rows;
}

/** QUBIT OFFICE wordmark in the same pixel language as the office icons. */
export const WORDMARK_ROWS = pixelWord('QUBIT OFFICE');
export const WORDMARK = pixelIcon(WORDMARK_ROWS, {}, 'ui-wordmark');
