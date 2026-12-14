import { tr } from '../../../../shared/i18n';
import type { BeachAction } from './beach';

export function beachMessage(current: BeachAction) {
  switch (current) {
    case 'juice':
      return tr('O bar serve suco de abacaxi com limão.');
    case 'swim':
      return tr('Nadar');
    case 'incident':
      return tr(
        'Dois homens gritam para as banhistas. “Parem! Deixem a gente em paz.”',
      );
    case 'staff':
      return tr(
        'A equipe do bar intervém. “Querem que eu fique com vocês?”',
      );
    case 'intervene':
      return tr(
        'Uma pessoa intervém. “Isso é assédio. Parem.” Os homens se afastam.',
      );
    default:
      return '';
  }
}
