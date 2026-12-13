import { hudIcon, pixelIcon } from './icons';

export const TIMELAPSE_ICONS = {
  // Relógio com a seta de voltar no tempo.
  timelapse: hudIcon([
    '...wwwww..',
    '.wakkkaaw.',
    'wkaakkkkaw',
    'waaakaakka',
    'kkkkkakkka',
    'kkkkkaakko',
    'ookkkkkkko',
    '.ookkkkko.',
    '..oooooo..',
    '...kkkk...',
  ]),
  play: pixelIcon(['##......', '####....', '######..', '########', '######..', '####....', '##......']),
  pause: pixelIcon(['###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###']),
  peak: pixelIcon(['#####', '.###.', '..#..']),
};
