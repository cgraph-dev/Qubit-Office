// Gear IDs are persisted, so keep these in bag order. Each voice has its own
// wind-up, contact resonance and noise filter. Times match sprite frame 8.
export const spellSeconds = 1.125;
export const contactTime = spellSeconds * 8 / 30;
export const spellVoices = [
  // sweep Hz, contact Hz, noise Hz, ring seconds
  [2100,260,4800,.19], [250,58,420,.48], [1450,2180,3900,.45], [480,98,950,.54],
  [860,1720,5400,.32], [370,112,720,.44], [1140,2340,4400,.21], [710,1280,2600,.35],
  [2550,69,3300,.55], [185,49,280,.63], [670,1480,3200,.68], [320,53,680,.72],
  [1610,235,2200,.23], [680,105,850,.24], [1950,385,1320,.31], [1280,78,490,.37],
  [820,1860,5500,.57], [550,810,2600,.48], [290,63,550,.61], [960,1240,1850,.69],
  [380,94,640,.46], [1130,1960,5700,.55], [2450,51,3720,.66], [520,1420,1740,.71],
] as const;
export type SpellCue = `spell-${number}`;
export function spellCue(index:number): SpellCue | 'snap' {
  return spellVoices[index-1] ? `spell-${index}` : 'snap';
}
export function spellChannels<T>(value:T):Record<SpellCue,T> {
  return Object.fromEntries(spellVoices.map((_,i)=>[spellCue(i+1),value]));
}
