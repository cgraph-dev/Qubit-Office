// The sports scene scales uniformly to lot height, centred horizontally.
// The poles and their light masks must use this same coordinate system.
// Pool artwork uses the park projection. Centers, chair feet and the
// two apron aisles are shared by the artist and the pedestrian grid.
export const poolBanks=[32,262].map(left=>({
  left, feet:218, chairs:Array.from({length:6},(_,i)=>left+6+15*i),
}));
export const fieldWidth = 384;
export const fieldHeight = 304;
export const standRows = [89,147,217] as const;
export const floodColumns = [66,318] as const;
export const floodFeet = [43,283] as const;
export const bulbRise = 31;
