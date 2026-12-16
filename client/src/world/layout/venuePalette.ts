import type { Place } from './grounds';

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
export const paths: Record<Place, [Motif, string, string]> = {
  fair: ['leaf', '#c37256', '#914057'],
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
