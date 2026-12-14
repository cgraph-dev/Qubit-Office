import { tr } from '../../../../shared/i18n';

// Scoped to the mounted map. Leaving the view keeps the draft, closing the map drops it.
export function councilNote() {
  const minute = document.createElement('input');
  minute.type = 'text';
  minute.maxLength = 500;
  minute.placeholder = tr('Nota da prefeitura · só nesta visita');
  minute.setAttribute('aria-label', minute.placeholder);
  minute.hidden = true;
  minute.autocomplete = 'off';
  return minute;
}
