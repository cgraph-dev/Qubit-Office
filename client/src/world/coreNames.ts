import { tr } from '../../../shared/i18n';

const CORE_NAMES: Record<string, string> = {
  'core:recepcao': tr('Recepção'),
  'core:banheiros': tr('Banheiros'),
  'core:copa': tr('Copa'),
  'core:lounge': tr('Lounge'),
};

const aliases = new Map<string,string>();
const key = (id:string) => 'office.hq.name.'+id;
for (const id of Object.keys(CORE_NAMES)) {
  try {
    const value = localStorage.getItem(key(id));
    if (value) aliases.set(id,value);
  } catch { /* Storage is optional for rendering. */ }
}

export function coreRoom(id:string) {
  const path = CORE_NAMES[id];
  return path ? {path,name:aliases.get(id) ?? path} : undefined;
}

export function saveCoreName(id:string,name:string) {
  if (!CORE_NAMES[id]) return;
  if (name) {
    localStorage.setItem(key(id),name);
    aliases.set(id,name);
  } else {
    localStorage.removeItem(key(id));
    aliases.delete(id);
  }
}
