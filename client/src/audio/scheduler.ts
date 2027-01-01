import { spellChannels, type SpellCue } from './spells';
// Agendador dos sons (puro): decide se um som toca agora e com que volume, conforme a preferência
// (liga/desliga geral, volume mestre, categorias), a aba visível e os limites de frequência.
import type { SoundCueKind } from '../world/api';

/** Categorias que o usuário liga/desliga nas configurações. */
export type SoundCategory = 'alerts' | 'keys' | 'elevator' | 'social' | 'street' | 'music';
/** Sons: o sino de "precisa de você", o estalo de tarefa concluída e os do ambiente. */
export type RoomCue = `room-${import('../world/layout/roomStyle').Finish}`;
export type InterfaceCue = SpellCue | RoomCue | 'snap' | 'tap' | 'switch' | 'openList' | 'waypoint' | 'sparkle' | 'drizzle' | 'breeze' | 'reward' | 'cityDawn' | 'cityDusk' | 'parkTheme' | 'winterTheme';
export type SoundKind = InterfaceCue | 'chime' | 'pop' | SoundCueKind;

export const SOUND_CATEGORIES: readonly SoundCategory[] = ['alerts', 'keys', 'elevator', 'social', 'street', 'music'];

export const CATEGORY_OF: Readonly<Record<SoundKind, SoundCategory>> = {
  ...spellChannels('social' as const),
  'room-coast': 'street', 'room-grove': 'street', 'room-theatre': 'street', 'room-studio': 'street', 'room-hearth': 'street', 'room-civic': 'street', 'room-crystal': 'street', 'room-transit': 'street',
  tap: 'keys', switch: 'keys', openList: 'keys', waypoint: 'social',
  sparkle: 'social', drizzle: 'street', breeze: 'street', reward: 'social', cityDawn: 'music', cityDusk: 'music', parkTheme: 'music', winterTheme: 'music',
  chime: 'alerts',
  pop: 'alerts',
  keys: 'keys',
  elevator: 'elevator',
  pingpong: 'social',
  snap: 'social',
  table: 'social',
  arcade: 'social',
  car: 'street',
  door: 'street',
  'pass-slide': 'street', 'pass-drape': 'street', 'pass-gate': 'street', 'pass-swing': 'street', 'pass-shutter': 'street',
};

/** Intervalo mínimo (ms) entre dois sons do mesmo canal. */
export const MIN_GAP_MS: Readonly<Record<SoundKind, number>> = {
  ...spellChannels(540),
  'room-coast': 1400, 'room-grove': 1400, 'room-theatre': 1400, 'room-studio': 1400, 'room-hearth': 1400, 'room-civic': 1400, 'room-crystal': 1400, 'room-transit': 1400,
  tap: 100, switch: 130, openList: 160, waypoint: 220,
  sparkle: 400, drizzle: 500, breeze: 500, reward: 400, cityDawn: 1800, cityDusk: 1800, parkTheme: 1650, winterTheme: 1650,
  chime: 1_200,
  pop: 1_200,
  keys: 600,
  elevator: 1_500,
  pingpong: 200,
  snap: 520,
  table: 200,
  arcade: 450,
  car: 2_500,
  door: 1_200,
  'pass-slide': 600, 'pass-drape': 600, 'pass-gate': 600, 'pass-swing': 600, 'pass-shutter': 600,
};

/** O sino e o estalo dividem o mesmo canal (um não atropela o outro). */
const CHANNEL: Readonly<Record<SoundKind, string>> = {
  ...spellChannels('magic'),
  'room-coast': 'threshold', 'room-grove': 'threshold', 'room-theatre': 'threshold', 'room-studio': 'threshold', 'room-hearth': 'threshold', 'room-civic': 'threshold', 'room-crystal': 'threshold', 'room-transit': 'threshold',
  tap: 'ui', switch: 'ui', openList: 'menu', waypoint: 'path',
  sparkle: 'sparkle', drizzle: 'weather', breeze: 'weather', reward: 'reward', cityDawn: 'music', cityDusk: 'music', parkTheme: 'music', winterTheme: 'music',
  chime: 'alerts',
  pop: 'alerts',
  keys: 'keys',
  elevator: 'elevator',
  pingpong: 'pingpong',
  snap: 'snap',
  table: 'pingpong',
  arcade: 'arcade',
  car: 'car',
  door: 'door',
  'pass-slide': 'door', 'pass-drape': 'door', 'pass-gate': 'door', 'pass-swing': 'door', 'pass-shutter': 'door',
};

/** Teto global: no máximo isto de sons por segundo (o sino de alerta sempre passa). */
export const MAX_PER_SECOND = 7;

export interface SoundSettings {
  /** Volume mestre (0–1). */
  volume: number;
  alerts: boolean;
  keys: boolean;
  elevator: boolean;
  social: boolean;
  street: boolean;
  music: boolean;
}

export const DEFAULT_SOUND_SETTINGS: SoundSettings = { volume: 0.6, alerts: true, keys: true, elevator: true, social: true, street: false, music: false };

/** Valida campo a campo (preferência corrompida cai no padrão). */
export function sanitizeSoundSettings(raw: unknown): SoundSettings {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const d = DEFAULT_SOUND_SETTINGS;
  const bool = (v: unknown, f: boolean) => (typeof v === 'boolean' ? v : f);
  const vol = typeof o.volume === 'number' && Number.isFinite(o.volume) ? Math.min(1, Math.max(0, o.volume)) : d.volume;
  return { volume: vol, alerts: bool(o.alerts, d.alerts), keys: bool(o.keys, d.keys), elevator: bool(o.elevator, d.elevator), social: bool(o.social, d.social), street: bool(o.street, d.street), music: bool(o.music, d.music) };
}

/** Curva do volume mestre: o controle deslizante fica perceptualmente linear. */
export function masterGain(volume: number): number {
  const v = Math.min(1, Math.max(0, volume));
  return v * v;
}

export class SoundScheduler {
  private enabled = false;
  private settings: SoundSettings = { ...DEFAULT_SOUND_SETTINGS };
  private last = new Map<string, number>();
  private recent: number[] = [];

  configure(enabled: boolean, settings: SoundSettings): void {
    this.enabled = enabled;
    this.settings = settings;
  }

  /** O som está liberado pela preferência (geral, categoria e volume)? */
  allowed(kind: SoundKind): boolean {
    return this.enabled && this.settings.volume > 0 && this.settings[CATEGORY_OF[kind]];
  }

  /**
   * Ganho final (0–1) para tocar `kind` agora, ou null se não deve tocar. Com a aba oculta só o
   * sino de "precisa de você" toca. `gain` é a proximidade sugerida pelo mundo.
   */
  decide(kind: SoundKind, now: number, opts: { hidden?: boolean; gain?: number; preview?: boolean } = {}): number | null {
    if (!this.allowed(kind)) return null;
    if (opts.hidden && kind !== 'chime') return null;
    const ch = CHANNEL[kind];
    const prev = this.last.get(ch);
    if (!opts.preview && prev !== undefined && now - prev < MIN_GAP_MS[kind]) return null;
    while (this.recent.length && now - this.recent[0] >= 1_000) this.recent.shift();
    if (!opts.preview && ch !== 'music' && kind !== 'chime' && this.recent.length >= MAX_PER_SECOND) return null;
    const g = masterGain(this.settings.volume) * Math.min(1, Math.max(0, opts.gain ?? 1));
    if (g <= 0.0005) return null;
    this.last.set(ch, now);
    this.recent.push(now);
    return g;
  }
}
