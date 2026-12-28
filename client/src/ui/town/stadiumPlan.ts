// Plan units. The airport remains the datum for the headland and its access road.
export const stadiumCentre = {x:5520,y:-248};
export const headlandNorth = 1032;
export const stadiumGate = stadiumCentre.y + 600;
export const lakeAxis = stadiumCentre.x;
export const lakeWalks = [
  [lakeAxis,stadiumGate,lakeAxis,stadiumCentre.y+568],
  [4592,192,4736,296,4980,stadiumGate,6060,stadiumGate,6304,296,6452,192],
  ...[5144,lakeAxis,5896].map(x=>[x,stadiumGate,x,740]),
  [4800,652,4920,552,5144,552],
  [5896,552,6120,552,6240,652],
];
export const lakeOutline = 'M5212 520 C5256 401 5370 380 5472 440 Q5520 468 5580 424 C5690 359 5812 432 5834 532 C5852 612 5750 691 5640 650 Q5532 611 5440 668 C5324 732 5164 641 5212 520Z';
