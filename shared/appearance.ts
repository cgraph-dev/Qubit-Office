// Peças da aparência que dá para escolher no editor do personagem: as listas dos estilos, a validação do que chega
// pela API e uma assinatura estável. As paletas e as regras de combinação ficam na arte
// (client/src/art/character/appearance.ts, editorOptions); aqui fica só o formato. Puro: sem Node nem DOM.

export const BASE_HAIR_STYLES = [
  'short', 'buzz', 'spiky', 'side_part', 'curly', 'afro', 'bob', 'long', 'ponytail', 'bun', 'pigtails', 'mohawk', 'bald', 'wavy',
] as const;
export const BASE_TOP_STYLES = ['tshirt', 'hoodie', 'shirt_tie', 'sweater', 'jacket', 'blouse', 'polo'] as const;
export const BASE_ACCESSORIES = ['none', 'glasses', 'sunglasses', 'headphones', 'cap', 'beanie', 'earrings', 'bow'] as const;
export const BASE_FACIAL_HAIR = ['none', 'stubble', 'beard', 'mustache', 'goatee'] as const;
export const BASE_BOTTOM_STYLES = ['pants', 'shorts', 'skirt'] as const;

export const HAIR_STYLES = [...BASE_HAIR_STYLES,
  'short_1', 'bob_1', 'wavy_1', 'long_1', 'curly_1',
  'short_2', 'bob_2', 'wavy_2', 'long_2', 'curly_2',
  'short_3', 'bob_3', 'wavy_3', 'long_3', 'curly_3',
  'short_4', 'bob_4', 'wavy_4', 'long_4', 'curly_4',
  'spiky_1', 'bun_1', 'pigtails_1', 'ponytail_1', 'side_part_1',
  'spiky_2', 'bun_2', 'pigtails_2', 'ponytail_2', 'side_part_2',
  'spiky_3', 'bun_3', 'pigtails_3', 'ponytail_3', 'side_part_3',
  'spiky_4', 'bun_4', 'pigtails_4', 'ponytail_4', 'side_part_4',
] as const;
export const TOP_STYLES = [...BASE_TOP_STYLES,
  'jacket_1', 'hoodie_1', 'polo_1', 'tshirt_1', 'sweater_1',
  'jacket_2', 'hoodie_2', 'polo_2', 'tshirt_2', 'sweater_2',
  'jacket_3', 'hoodie_3', 'polo_3', 'tshirt_3', 'sweater_3',
  'jacket_4', 'hoodie_4', 'polo_4', 'tshirt_4', 'sweater_4',
  'jacket_5', 'hoodie_5', 'polo_5', 'tshirt_5', 'sweater_5',
  'jacket_6', 'hoodie_6', 'polo_6', 'tshirt_6', 'sweater_6',
  'jacket_7', 'hoodie_7', 'polo_7', 'tshirt_7', 'sweater_7',
  'jacket_8', 'hoodie_8', 'polo_8', 'tshirt_8', 'sweater_8',
] as const;
export const ACCESSORIES = [...BASE_ACCESSORIES,
  'glasses_1', 'cap_1', 'headphones_1', 'beanie_1', 'earrings_1',
  'glasses_2', 'cap_2', 'headphones_2', 'beanie_2', 'earrings_2',
  'glasses_3', 'cap_3', 'headphones_3', 'beanie_3', 'earrings_3',
  'glasses_4', 'cap_4', 'headphones_4', 'beanie_4', 'earrings_4',
  'glasses_5', 'cap_5', 'headphones_5', 'beanie_5', 'earrings_5',
  'glasses_6', 'cap_6', 'headphones_6', 'beanie_6', 'earrings_6',
  'glasses_7', 'cap_7', 'headphones_7', 'beanie_7', 'earrings_7',
  'glasses_8', 'cap_8', 'headphones_8', 'beanie_8', 'earrings_8',
  'cap_9', 'cap_10', 'cap_11', 'cap_12', 'cap_13', 'cap_14', 'cap_15', 'cap_16', 'cap_17', 'cap_18',
] as const;
export const FACIAL_HAIR = [...BASE_FACIAL_HAIR,
  'stubble_1', 'beard_1', 'mustache_1', 'goatee_1', 'stubble_2',
  'beard_2', 'mustache_2', 'goatee_2', 'stubble_3', 'beard_3',
  'mustache_3', 'goatee_3', 'stubble_4', 'beard_4', 'mustache_4',
  'goatee_4', 'stubble_5', 'beard_5', 'mustache_5', 'goatee_5',
  'stubble_6', 'beard_6', 'mustache_6', 'goatee_6', 'stubble_7',
  'beard_7', 'mustache_7', 'goatee_7', 'stubble_8', 'beard_8',
  'mustache_8', 'goatee_8', 'stubble_9', 'beard_9', 'mustache_9',
  'goatee_9', 'stubble_10', 'beard_10', 'mustache_10', 'goatee_10',
] as const;
export const BOTTOM_STYLES = [...BASE_BOTTOM_STYLES,
  'pants_1', 'shorts_1', 'skirt_1', 'pants_2', 'shorts_2',
  'skirt_2', 'pants_3', 'shorts_3', 'skirt_3', 'pants_4',
  'shorts_4', 'skirt_4', 'pants_5', 'shorts_5', 'skirt_5',
  'pants_6', 'shorts_6', 'skirt_6', 'pants_7', 'shorts_7',
  'skirt_7', 'pants_8', 'shorts_8', 'skirt_8', 'pants_9',
  'shorts_9', 'skirt_9', 'pants_10', 'shorts_10', 'skirt_10',
  'pants_11', 'shorts_11', 'skirt_11', 'pants_12', 'shorts_12',
  'skirt_12', 'pants_13', 'shorts_13', 'skirt_13', 'pants_14',
] as const;

// Studio finishes preserve the original rig and deterministic seed catalog.
type BaseCut<T extends string> = T extends `${infer A}_${infer B}_${number}` ? `${A}_${B}` : T extends `${infer B}_${number}` ? B : T;
export function cut<T extends string>(value:T): BaseCut<T> {
  return value.replace(/_\d+$/, '') as BaseCut<T>;
}
export function finish(value?:string) {
  return Number(value?.match(/_(\d+)$/)?.[1] ?? 0);
}

/** Peças escolhidas no editor, aplicadas por cima da aparência sorteada pela `seed`. Cores em `#rrggbb`. */
export const skinDetails = [
  'none',
  'freckles_1', 'blush_1', 'paint_1', 'scar_1', 'star_1',
  'freckles_2', 'blush_2', 'paint_2', 'scar_2', 'star_2',
  'freckles_3', 'blush_3', 'paint_3', 'scar_3', 'star_3',
  'freckles_4', 'blush_4', 'paint_4', 'scar_4', 'star_4',
  'freckles_5', 'blush_5', 'paint_5', 'scar_5', 'star_5',
  'freckles_6', 'blush_6', 'paint_6', 'scar_6', 'star_6',
  'freckles_7', 'blush_7', 'paint_7', 'scar_7', 'star_7',
  'freckles_8', 'blush_8', 'paint_8', 'scar_8', 'star_8',
] as const;
export const eyeStyles = [
  'none',
  'soft_1', 'sharp_1', 'round_1', 'sleepy_1', 'bold_1',
  'soft_2', 'sharp_2', 'round_2', 'sleepy_2', 'bold_2',
  'soft_3', 'sharp_3', 'round_3', 'sleepy_3', 'bold_3',
  'soft_4', 'sharp_4', 'round_4', 'sleepy_4', 'bold_4',
  'soft_5', 'sharp_5', 'round_5', 'sleepy_5', 'bold_5',
  'soft_6', 'sharp_6', 'round_6', 'sleepy_6', 'bold_6',
  'soft_7', 'sharp_7', 'round_7', 'sleepy_7', 'bold_7',
  'soft_8', 'sharp_8', 'round_8', 'sleepy_8', 'bold_8',
] as const;
export const shoeStyles = [
  'none',
  'sneaker_1', 'boot_1', 'runner_1', 'loafer_1', 'skate_1',
  'sneaker_2', 'boot_2', 'runner_2', 'loafer_2', 'skate_2',
  'sneaker_3', 'boot_3', 'runner_3', 'loafer_3', 'skate_3',
  'sneaker_4', 'boot_4', 'runner_4', 'loafer_4', 'skate_4',
  'sneaker_5', 'boot_5', 'runner_5', 'loafer_5', 'skate_5',
  'sneaker_6', 'boot_6', 'runner_6', 'loafer_6', 'skate_6',
  'sneaker_7', 'boot_7', 'runner_7', 'loafer_7', 'skate_7',
  'sneaker_8', 'boot_8', 'runner_8', 'loafer_8', 'skate_8',
] as const;

export interface AppearanceParts {
  skinDetail?: (typeof skinDetails)[number];
  eyeStyle?: (typeof eyeStyles)[number];
  shoeStyle?: (typeof shoeStyles)[number];

  skin?: string;
  hair?: string;
  hairStyle?: (typeof HAIR_STYLES)[number];
  eyes?: string;
  top?: string;
  topAccent?: string;
  topStyle?: (typeof TOP_STYLES)[number];
  bottom?: string;
  bottomStyle?: (typeof BOTTOM_STYLES)[number];
  shoes?: string;
  accessory?: (typeof ACCESSORIES)[number];
  accessoryColor?: string;
  facialHair?: (typeof FACIAL_HAIR)[number];
}

/**
 * Ordem fixa das peças: a mesma em parseAppearanceParts, partsKey e no editor (changedParts). O timelapse compara
 * por JSON, então a ordem precisa ser estável.
 */
export const PART_KEYS = [
  'skin', 'hair', 'hairStyle', 'eyes', 'top', 'topAccent', 'topStyle', 'bottom', 'bottomStyle', 'shoes', 'accessory',
  'accessoryColor', 'facialHair',
] as const satisfies readonly (keyof AppearanceParts)[];
// The network vocabulary remains the 13 original fields.
export const LOCAL_PART_KEYS = [...PART_KEYS, 'skinDetail', 'eyeStyle', 'shoeStyle'] as const;
export type PartKey = (typeof LOCAL_PART_KEYS)[number];

const STYLE_VALUES: Partial<Record<PartKey, readonly string[]>> = {
  skinDetail: skinDetails, eyeStyle: eyeStyles, shoeStyle: shoeStyles,
  hairStyle: HAIR_STYLES,
  topStyle: TOP_STYLES,
  bottomStyle: BOTTOM_STYLES,
  accessory: ACCESSORIES,
  facialHair: FACIAL_HAIR,
};
const COLOR = /^#[0-9a-f]{6}$/i;
// Controle (C0/C1), separadores de linha e parágrafo (U+2028/2029) e marcas de direção do texto (U+200E/200F,
// U+202A–202E, U+2066–2069): dá para disfarçar um nome com elas.
const CONTROL = /[\p{Cc}\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;

export const NAME_MAX = 24;

/** Peças válidas na ordem de PART_KEYS (cores em minúsculas), ou null se houver algo fora do formato. */
export function parseAppearanceParts(raw: unknown): AppearanceParts | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const src = raw as Record<string, unknown>;
  for (const k of Object.keys(src)) if (!(LOCAL_PART_KEYS as readonly string[]).includes(k)) return null;
  const out: Record<string, string> = {};
  for (const k of LOCAL_PART_KEYS) {
    const v = src[k];
    if (v === undefined) continue;
    if (typeof v !== 'string') return null;
    const allowed = STYLE_VALUES[k];
    if (allowed ? !allowed.includes(v) : !COLOR.test(v)) return null;
    out[k] = allowed ? v : v.toLowerCase();
  }
  return out as AppearanceParts;
}

/** Nome do personagem: NFC, sem espaços sobrando, de 1 a NAME_MAX caracteres e sem caracteres de controle. */
export function parseCharacterName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const name = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!name || CONTROL.test(name) || [...name].length > NAME_MAX) return null;
  return name;
}

/** Semente da aparência: inteiro de 32 bits sem sinal. */
export function parseSeed(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 0xffffffff ? raw : null;
}

/** Chave para comparar nomes: "ana" e "Ana" (ou "Júlia" em NFD e em NFC) são o mesmo nome. */
export function nameKey(name: string): string {
  return name.normalize('NFC').toLocaleLowerCase('pt-BR');
}

/** Assinatura estável de `parts` (cache de avatares e detecção de mudança). */
export function partsKey(parts: AppearanceParts | undefined): string {
  return parts ? LOCAL_PART_KEYS.map((k) => parts[k] ?? '').join(',') : '';
}
