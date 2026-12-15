// Names are the stable recruitment keys accepted by the private Office bridge.
export const residents = [
  ['Mika', 'square', 'market'], ['Theo', 'station', 'theatre'],
  ['Nadia', 'hospital', 'hotel'], ['Ravi', 'court', 'zoo'],
  ['Iris', 'garden', 'farm'], ['Mateo', 'marina', 'beach'],
  ['Yuna', 'cinema', 'studio'], ['Felix', 'airport', 'trailers'],
  ['Amara', 'cafe', 'bank'], ['Luca', 'tower', 'restaurant'],
  ['Noor', 'park', 'forest'], ['Emil', 'school', 'hall'],
] as const;

export function residentLook(index: number) {
  return { seed: 8713 + index * 257, look: index % 2 ? 'm' as const : 'f' as const };
}
