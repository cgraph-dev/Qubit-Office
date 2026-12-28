// Plan coordinates shared by the entrance, bus stop, tram and airport artwork.
export const terminalGate = 3284;
export const terminalY = 16;
export const terminalDepth = 328;
export const terminalSpan = 1480;
export const terminalRunwayY = terminalY-terminalDepth+28*terminalDepth/132;
export const airportStop = [3240,36] as const;
export const expressY = 64;
export const terminalCrossings = [2992,terminalGate,3568];
export const arrivalsCurve = `V88Q2800 ${expressY} 2824 ${expressY}H3688Q3712 ${expressY} 3712 88V144`;
export const terminalWalks = [
  [terminalGate,terminalY,terminalGate,328],
  [2992,24,3568,24],
  [2992,108,3568,108],
  ...[2992,3568].map(x=>[x,24,x,108]),
  [3228,24,3228,36,3252,36,3252,24],
];
export const runwayShift = -296;

// Northern stands are drawn in local units relative to the second runway.
export const northRunwayY = runwayShift-438;
export const taxiways=[2680,3180,3888];
