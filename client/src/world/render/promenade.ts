import type { Place } from '../layout/grounds';
import type { SeasonalTheme } from '../api';

// Inlaid markings only. Seats, entrance and door clearance stay on the Office grid.
type Motif =
  | 'leaf'
  | 'boardwalk'
  | 'star'
  | 'stripe'
  | 'cross'
  | 'track'
  | 'marble'
  | 'circuit'
  | 'tile'
  | 'crystal'
  | 'sport'
  | 'carpet';
const paths: Record<Place, [Motif, string, string]> = {
  park: ['leaf', '#af9158', '#417b45'],
  forest: ['leaf', '#927450', '#264d48'],
  garden: ['leaf', '#bc9063', '#914776'],
  zoo: ['leaf', '#b38b51', '#6e492d'],
  suburb: ['leaf', '#997653', '#577738'],
  farm: ['leaf', '#a57648', '#71452c'],
  trailers: ['boardwalk', '#987354', '#ae3531'],
  island: ['boardwalk', '#875544', '#e3b359'],
  beach: ['boardwalk', '#b27846', '#227f88'],
  port: ['stripe', '#515565', '#f3ac42'],
  marina: ['boardwalk', '#845943', '#365785'],
  pool: ['sport', '#87c9d3', '#197994'],
  court: ['sport', '#aa654c', '#fce0a7'],
  football: ['sport', '#487d50', '#dcf6be'],
  pingpong: ['sport', '#317677', '#fbcb65'],
  square: ['marble', '#b4a08c', '#356b7e'],
  dungeon: ['crystal', '#423550', '#dc93e0'],
  castle: ['crystal', '#372d4b', '#be83da'],
  cemetery: ['crystal', '#646474', '#b9dfce'],
  cave: ['crystal', '#484e73', '#69e6fa'],
  cinema: ['star', '#713048', '#f3b35b'],
  theatre: ['star', '#882438', '#ffdb84'],
  arcade: ['circuit', '#36315f', '#ed70c5'],
  alley: ['circuit', '#312352', '#6edddf'],
  studio: ['track', '#494557', '#f4786a'],
  cabaret: ['star', '#792550', '#ffa1bc'],
  borough: ['stripe', '#69514b', '#e79151'],
  vice: ['cross', '#969fac', '#345278'],
  redstreet: ['carpet', '#7a334d', '#ec998a'],
  hospital: ['cross', '#a9cecc', '#176c77'],
  prison: ['track', '#797879', '#ecc477'],
  police: ['marble', '#667792', '#ffcc57'],
  fire: ['stripe', '#823f38', '#ffd862'],
  base: ['stripe', '#4a544c', '#cdbb78'],
  depot: ['stripe', '#4b4d55', '#e19b52'],
  airport: ['track', '#425777', '#ffdb62'],
  station: ['track', '#3a5a64', '#87ede8'],
  bank: ['marble', '#345053', '#f4bf66'],
  exchange: ['circuit', '#273e50', '#75e1b8'],
  brokerage: ['marble', '#435171', '#d5d9db'],
  hall: ['marble', '#84473d', '#fada93'],
  school: ['tile', '#bc8450', '#674536'],
  tech: ['circuit', '#263651', '#6ccbf9'],
  hotel: ['carpet', '#375757', '#ffcc6a'],
  homes: ['carpet', '#a15842', '#ffcb92'],
  cafe: ['tile', '#edd1a6', '#754637'],
  restaurant: ['tile', '#eac6a0', '#a54438'],
  market: ['tile', '#ead7bd', '#417656'],
};
export function paintPromenade(
  c: CanvasRenderingContext2D,
  place: Place,
  w: number,
  h: number,
  theme: SeasonalTheme,
) {
  const [style, base, accent] = paths[place];
  const y = h / 2;
  function line(x: number, j: number, width: number, height: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y + j, width, height);
  }
  function diamond(x: number, j: number, size: number, color: string) {
    for (let d = -size; d <= size; d++) {
      const r = size - Math.abs(d);
      line(x - r, j + d, 2 * r + 1, 1, color);
    }
  }
  const light = '#fff1ce',
    shade = '#17152c66';
  line(0, -16, w, 34, shade);
  line(0, -16, w, 32, base);
  for (let x = 0; x < w; x += 32) {
    if (style === 'tile' || style === 'marble') {
      for (const [u, v] of [
        [0, -16],
        [16, 0],
      ])
        line(x + u, v, 16, 16, style === 'tile' ? accent : '#ffffff16');
      line(x, -16, 1, 32, shade);
      line(x, 0, 32, 1, shade);
      if (style === 'marble') {
        diamond(x + 16, 0, 7, accent);
        diamond(x + 16, 0, 4, base);
      }
    } else if (style === 'stripe' || style === 'track') {
      for (const s of [-1, 1]) {
        for (let d = 0; d < 6; d++) line(x + 10 - d, s * d, 4, 1, accent);
        if (style === 'stripe') for (let d = 0; d < 5; d++) line(x + d, s * (10 + d), 14, 1, accent);
        else line(x + 17, s * 4, 11, 1, light);
      }
    } else if (style === 'boardwalk' || style === 'leaf') {
      for (let j = -15; j < 15; j += 8) {
        line(x, j, 32, 1, shade);
        line(x, j + 1, 32, 1, '#ffffff3d');
        line(x + ((j + 15) % 16), j, 1, 8, shade);
      }
      if (style === 'leaf') {
        for (let i = 0; i < 5; i++) {
          line(x + 9 + i, -6 + i, i + 2, 2, accent);
          line(x + 16 - i, 6 - i, i + 2, 2, accent);
        }
      } else for (const i of [-11, 11]) line(x + 4, i, 2, 2, shade);
    } else if (style === 'circuit') {
      const j = x % 64 ? 5 : -5;
      line(x, j, 32, 2, accent);
      line(x, -5, 2, 12, accent);
      line(x + 12, j - 3, 8, 8, accent);
      line(x + 14, j - 1, 4, 4, base);
    } else if (style === 'cross') {
      line(x + 13, -8, 6, 16, accent);
      line(x + 8, -3, 16, 6, accent);
    } else if (style === 'sport') {
      line(x, -1, 18, 2, accent);
      if (x % 128 === 64) {
        c.strokeStyle = accent;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x + 9, y, 9, 0, Math.PI * 2);
        c.stroke();
      }
    } else {
      diamond(x + 16, 0, 8, accent);
      if (style === 'star') {
        line(x + 5, -1, 23, 3, accent);
        line(x + 15, -11, 3, 23, accent);
        diamond(x + 16, 0, 3, light);
      } else {
        diamond(x + 16, 0, 5, base);
        diamond(x + 16, 0, 2, light);
      }
      if (style === 'crystal') diamond(x, 0, 3, accent);
    }
  }
  for (const s of [-1, 1]) {
    line(0, s * 15, w, 1, accent);
    line(0, s * 13, w, 1, '#ffffff62');
    if (theme !== 'none')
      for (let x = 16; x < w; x += 32) {
        const holiday = theme === 'christmas';
        diamond(x, s * 15, 4, holiday ? '#225143' : '#54305c');
        diamond(x, s * 15, 2, holiday ? (x % 64 === 16 ? '#ff6469' : '#ffeeb1') : '#ffa039');
      }
  }
}
