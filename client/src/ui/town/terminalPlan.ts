// Plan coordinates shared by the entrance, bus stop, tram and airport artwork.
export const terminalGate = 3284;
export const terminalY = -840;
export const airfieldScale = .76;
export const terminalDepth = 268;
export const terminalSpan = 1480*airfieldScale;
export const terminalRunwayY = terminalY-terminalDepth+28*terminalDepth/132;
export const airportStop = [3240,terminalY+20] as const;
export const expressY = terminalY+48;
export const terminalCrossings = [2992,terminalGate,3568];
export const arrivalsCurve = `V60 Q2800 12 2752 12 H2660 Q2612 12 2612 -36 V${expressY+48} Q2612 ${expressY} 2660 ${expressY} H3900 Q3948 ${expressY} 3948 ${expressY+48} V-36 Q3948 12 3900 12 H3760 Q3712 12 3712 60 V144`;
export const terminalWalks = [
  [terminalGate,24,terminalGate,328],
  [terminalGate-4,terminalY+8,terminalGate-4,terminalY,terminalGate+4,terminalY,terminalGate+4,terminalY+8],
  [terminalGate,terminalY,terminalGate,terminalY+8],
  [2992,terminalY+8,3568,terminalY+8],
  ...terminalCrossings.map(x=>[x,terminalY+8,x,terminalY+92]),
  [2684,terminalY+92,3880,terminalY+92],
  [2992,24,3568,24],
  [2992,108,3568,108],
  ...[2992,3568].map(x=>[x,24,x,108]),
  [3228,terminalY+8,3228,terminalY+20,3252,terminalY+20,3252,terminalY+8],
];
export const runwayShift = -172;

// Northern stands are drawn in local units relative to the second runway.
export const northRunwayY = terminalY+(runwayShift-438-16)*airfieldScale;
export const airfieldTop=northRunwayY-32*airfieldScale;
export const taxiways=[2680,3180,3888];
