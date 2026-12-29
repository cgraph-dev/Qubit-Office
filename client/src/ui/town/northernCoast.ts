// Exposed arcs only. The summit and saddle close inland on different tiles.
// Opposing handles carry the same tangent across each shared endpoint.
export const mountainBank=
  'M112 -696 Q18 -794 118 -920 C162 -975.44 106 -1088 180 -1140 '+
  'C254 -1192 226 -1376 436 -1460 C536 -1500 500 -1640 706 -1660 '+
  'C912 -1680 902 -1906 1192 -1836 C1337 -1801 1364 -1744 1460 -1664 '+
  'C1556 -1584 1696 -1752 1816 -1540 C1876 -1434 1844 -1428 1996 -1312 '+
  'C2048 -1272.32 2056 -1200 2072 -1124';
export const saddleBank='M2072 -1124 C2116 -915 2378 -906 2448 -1136 C2483 -1251 2482 -1270 2540 -1340';

// Walk clockwise from the quay. The last curve belongs to the summit
// cache, beyond the top of the lowland canvas.
export const lowlandBank=
  'M3 773 C-36 773 -34 721 -36 680 C-40 598 -146 632 -120 480 '+
  'C-107 404 -68 385 -88 310 C-108 235 -117 205 -86 127 '+
  'C-55 49 -132 5 -67 -57 C-34 -88 6 -89 6 -119 '+
  'C6 -169 -120 -120 -120 -268 C-120 -354 -85 -366 -76 -438 '+
  'C-67 -510 -18 -546 42 -546 C72 -546 85 -550 96 -570';
export const toeCurve='C118 -610 159 -647 112 -696';
export const mountainToe='M96 -570 '+toeCurve;
