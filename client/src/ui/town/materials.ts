import { tools } from '../../world/render/drawingTools';
import { soffit } from '../../art/town/facadeLights';
import { cutPane } from './windows';
type C = CanvasRenderingContext2D;
// Draw courses in the local coordinates of either the street study or city facade.
export function masonry(c: C, x: number, y: number, w: number, h: number, unit: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let row = 0; row * unit < h; row++) {
    const v = y + row * unit;
    for (let u = x - (row % 2) * unit * 1.35; u < x + w; u += unit * 2.7) {
      // A few fired bricks stand out. Keep the pattern stable when the map pans.
      const tone = (row * 17 + Math.round((u - x) / unit) * 7) % 13;
      if (tone < 4) {
        c.fillStyle = tone < 2 ? '#f5bc7426' : '#36163724';
        c.fillRect(u, v, unit * 2.7, unit);
      }
      c.fillStyle = '#45283c44';
      c.fillRect(u, v, unit * 2.7, unit * 0.16);
      c.fillRect(u, v, unit * 0.15, unit);
      c.fillStyle = '#fff4c530';
      c.fillRect(u + unit * 0.18, v + unit * 0.16, unit * 2.3, unit * 0.15);
    }
  }
  // Recessed wall below the cornice, reflected light above the sill.
  const relief = c.createLinearGradient(0,y,0,y+h);
  relief.addColorStop(0,'#1a173776');
  relief.addColorStop(.12,'#20193600');
  relief.addColorStop(.8,'#ffdea018');
  relief.addColorStop(1,'#22182e50');
  c.fillStyle = relief;
  c.fillRect(x,y,w,h);
  const shade = c.createLinearGradient(x, y, x + w, y);
  shade.addColorStop(0, '#fff2bd36');
  shade.addColorStop(0.48, '#ffffff00');
  shade.addColorStop(0.98, '#301d3945');
  c.fillStyle = shade;
  c.fillRect(x, y, w, h);
  c.restore();
}

// Oblique roof planes stay inside the lot. The facade and the front step share
// the same baseline even on short shop lots.
export function roofDeck(c: C, id: string) {
  const ink = '#142344',
    trim = '#e5cb9a';
  const hip = ['hall', 'restaurant'].includes(id);
  const hospital = id === 'hospital' || id === 'police';
  const ridge = id === 'tower';
  const eave = hip ? (id === 'restaurant' ? 24 : 36) : hospital ? 30 : ridge ? 55 : 21;
  const l = 2,
    r = 98,
    depth = id === 'hall' ? 22 : hip ? eave - 2 : hospital ? 28 : ridge ? 16 : 20;
  const v = eave - depth,
    inset = hip ? 10 : hospital || ridge ? 4 : 7;
  const poly = (color: string, ...points: number[]) => {
    c.fillStyle = color;
    c.beginPath();
    if (points.length >= 2) c.moveTo(points[0], points[1]);
    for (let j = 2; j < points.length; j += 2) c.lineTo(points[j], points[j + 1]);
    c.closePath();
    c.fill();
  };
  const { box: bar } = tools(c);
  const slate = id === 'restaurant';
  const metal = id === 'hotel' || id === 'market' || ridge;
  const financial = ['bank', 'exchange', 'brokerage'].includes(id);
  const neon = ['cabaret', 'arcade', 'cinema'].includes(id);
  const face = hip
    ? slate
      ? '#405979'
      : '#3365a8'
    : metal
      ? '#196d94'
      : neon
        ? '#7f2856'
        : financial
          ? '#396381'
          : '#425d87';
  const shadow = hip ? (slate ? '#2a3756' : '#183566') : metal ? '#17404c' : '#343955';
  poly(ink, l - 1, eave + 3, l + inset - 1, v - 1, r - inset + 1, v - 1, r + 1, eave + 3);
  poly(face, l, eave, l + inset, v, r - inset, v, r, eave);
  const slope = c.createLinearGradient(0,v,0,eave);
  slope.addColorStop(0,'#fff2bb44');
  slope.addColorStop(.42,'#9bdbef12');
  slope.addColorStop(1,'#12162f72');
  c.fillStyle = slope;
  c.fill();
  for (const x of [l+2,r-9]) {
    bar(x,eave+3,7,2,ink);
    bar(x+1,eave+3,5,1,trim);
  }
  if (hip) {
    // Sun-facing ridge tiles, with the far pitch in shade.
    bar(l + inset, v + 1, 96 - inset * 2, 2, shadow);
    bar(l + inset, v + 3, 96 - inset * 2, 0.8, '#ffd89d');

    for (let j = 2; j < depth; j += 3) {
      const x = l + inset * (1 - j / depth);
      bar(x, v + j, 100 - 2 * x, 0.8, '#23192988');
      bar(x, v + j + 0.8, 100 - 2 * x, 0.55, '#ffd79d66');
      for (let a = x + (j % 2 ? 3 : 1); a < 99 - x; a += 5) bar(a, v + j - 1.6, 0.6, 1.8, '#27143166');
    }
    poly(shadow, r - inset, v, r, eave, r - 26, eave);
    poly('#ffb97955', l + inset, v, l + 26, eave, l, eave);
    for (const x of [l + inset, r - inset])
      poly(trim, x, v, x + 1, v, x + (x < 50 ? 12 : -9), eave, x + (x < 50 ? 11 : -10), eave);
    // Paired attic vents with cast shadows on the tile courses.
    if (id === 'restaurant' || id === 'hall') {
      for (const x of [24, 76]) {
        const y = eave - 7;
        poly('#251b3466', x - 5, y + 3, x + 5, y - 4, x + 12, y + 4, x + 2, y + 4);
        bar(x - 5, y - 4, 10, 7, ink);
        bar(x - 4, y - 4, 8, 6, trim);
        for (let i = 0; i < 3; i++) bar(x - 3, y - 3 + i * 1.5, 6, 1, shadow);
        poly(ink, x - 7, y - 3, x, y - 10, x + 7, y - 3);
        poly(trim, x - 5, y - 4, x, y - 8, x + 5, y - 4);
      }
    }
  } else {
    poly(
      shadow,
      l,
      eave,
      l + inset,
      v,
      r - inset,
      v,
      r - inset + 1,
      v + 3,
      l + inset + 3,
      v + 3,
      l + 5,
      eave,
    );
    for (let j = 0; j < 10; j++) {
      const x = 12 + j * 8.4;
      poly('#c7e9ef33', x, v + 3, x + 0.7, v + 3, x + (x - 50) * 0.1 + 0.7, eave, x + (x - 50) * 0.1, eave);
    }
    for (let j = v + 5; j < eave; j += 4) {
      const start = l + inset * (eave - j) / depth + 1;
      bar(start, j, 100 - 2 * start, 0.5, '#18274255');
    }
    // Deep back parapet, with a continuous cap and a shadow inside the tray.
    bar(l + inset, v + 1, 96 - 2 * inset, 2, shadow);
    bar(l + inset, v + 3, 96 - 2 * inset, 2, '#1213294d');
    // Deep side pitches meet the front gutter. Glazed roofs have a
    // narrower return so that dormers and the helipad keep their clearance.
    const side = hospital || financial ? 9 : id === 'port' ? 22 : 14;
    for (const dir of [-1, 1]) {
      const x = dir < 0 ? l : r;
      const back = x - dir * (inset + 2);
      const toe = x - dir * side;
      poly(dir < 0 ? '#ffc57959' : '#121126a6',x,eave,back,v+1,toe,eave);
      poly(trim,back,v+1,back+0.65,v+1,toe+0.9,eave,toe,eave);
    }
    if (id === 'port' || id === 'market') {
      const count = id === 'port' ? 3 : 1;
      const span = count === 3 ? 15 : 26;
      for (let i=0;i<count;i++) {
        const u=50-span/2+(i-(count-1)/2)*18;
        poly('#18152d88',u,14,u+span,14,u+span+4,18,u+2,18);
        bar(u,6,span,10,ink);
        for (let k=1; k<span-1; k+=3) {
          bar(u+k,7,2.4,7,'#3f7093');
          bar(u+k,7,2.4,2,'#99dbdb');
          bar(u+k,11,2.4,0.6,'#a8b8cb');
        }
        bar(u,15,span,1,trim);
      }
    }
    // Raised parapet with a shaded inner wall and sunlit coping.
    for (const edge of [l, r]) {
      const d = edge === l ? 1 : -1;
      const back = edge + d * inset;
      poly(ink, edge, eave, back, v, back + d * 3, v, edge + d * 4, eave);
      poly(trim, edge, eave, back, v, back + d * 2, v, edge + d * 2, eave);
    }
    if (hospital || id === 'hotel') {
      for (const x of [13, 77]) {
        // Service housings have a sun-facing top and a recessed grille.
        const y = v + 4;
        poly('#19182e66', x, y + 8, x + 9, y + 8, x + 14, y + 11, x + 3, y + 11);
        bar(x, y, 10, 9, ink);
        bar(x + 1, y + 1, 8, 7, '#8e9ba8');
        bar(x + 1, y + 1, 8, 2, '#dde3dd');
        for (let i = 0; i < 3; i++) bar(x + 2, y + 3 + i * 1.6, 6, 0.9, '#354560');
        if (hospital) {
          bar(x + 3, y + 10, 4, 5, ink);
          bar(x + 4, y + 11, 2, 3, '#ff9346');
        }
      }
    }
    // Each roof has a single equipment plan. Reserve the entire centre
    // for a dome, pediment, clock, wind catcher or other architectural crown.
    const glazing: Record<string, number[]> = {
      depot: [39, 54], prison: [30, 45, 60],
      brokerage: [39, 54],
      arcade: [13, 70], exchange: [12, 27, 42, 57, 72],
    };
    for (const x of glazing[id] ?? []) {
      const y = v + 5;
      poly('#18193188',x,y+8,x+13,y+8,x+17,y+12,x+3,y+12);
      bar(x,y,13,10,ink);
      bar(x+1,y+1,11,7,'#386181');
      bar(x+1,y+1,11,2,'#acdddf');
      for (let j=0;j<3;j++) {
        const u=x+1+j*4;
        poly('#8fc7ce',u,y+3,u+3,y+3,u+1,y+7,u,y+7);
        if (j) bar(u-1,y+1,1,7,ink);
      }
      bar(x+1,y+8,11,1,trim);
    }
    if (id === 'cabaret' || id === 'alley') {
      const left = id === 'cabaret' ? 29 : 8;
      const right = id === 'cabaret' ? 71 : 62;
      bar(left,6,right-left,10,'#202036');
      for(let y=7;y<16;y+=2)bar(left+1,y,right-left-2,0.65,'#846276');
    }
  }
  const sheen = c.createLinearGradient(3, v, 97, eave);
  sheen.addColorStop(0, '#ffdea63d');
  sheen.addColorStop(0.42, '#ffe9b300');
  sheen.addColorStop(1, '#0e122c55');
  c.fillStyle = sheen;
  c.beginPath();
  c.moveTo(l, eave);
  c.lineTo(l + inset, v);
  c.lineTo(r - inset, v);
  c.lineTo(r, eave);
  c.fill();
  bar(l + inset, v, 96 - 2 * inset, 1.3, trim);
  // Ridge flashing and a raised fascia cast a narrow contact shadow.
  bar(l + inset + 1, v+1.4,94-2*inset,0.7,'#fff5cd99');
  bar(5, eave+2,90,4,'#1b1b3038');
  bar(l, eave, 96, 3, ink);
  bar(l, eave, 96, 1, trim);
  bar(3, eave + 1, 94, 1, '#97634b');
  bar(4, eave + 3, 92, 3, '#15152b66');
  for (const x of [5, 90]) {
    bar(x,eave+1,5,5,ink);
    bar(x+1,eave+1,3,3,trim);
    bar(x+1,eave+2,1.5,3,'#fff5ce');
  }
  soffit(c,10,eave+1,80);
  if (hip || financial || metal) {
    for (let x = 5; x < 95; x += 6) {
      bar(x, eave + 2, 3, 2.5, ink);
      bar(x, eave + 2, 2, 1.5, trim);
    }
  }
}

// HQ Street's recessed sash. Fit the frame within the allocated bay, even
// on the closely spaced terminal windows. Only the sill extends underneath.
export function windowBay(c: C, x: number, y: number, w: number, h: number, lit = false, surround = false) {
  const ink = '#11284c', cream = '#fff2d6';
  const frame = lit ? '#a84e30' : '#2860a2';
  c.save();
  c.translate(x, y);
  c.scale(w / 30, h / 31);
  const { box: r } = tools(c);
  function panel(u: number, v: number, width: number, height: number, color: string, highlight = '#fff0cd') {
    r(u, v, width, height, ink);
    r(u + 1, v + 1, width - 2, height - 2, color);
    r(u + 1, v + 1, width - 2, 1, highlight);
    r(u + 1, v + height - 2, width - 2, 1, '#495978');
  }
  if (surround) panel(-2, -2, 34, 36, cream);
  panel(0, 0, 30, 31, frame, lit ? '#ffc382' : '#58a1a0');
  r(3, 3, 24, 23, ink);
  for (const u of [4, 16]) {
    r(u, 4, 10, 20, lit ? '#ffdb88' : '#8dc9dc');
    r(u, 4, 10, 5, lit ? '#db803f' : '#5279a0');
    r(u, 18, 10, 6, lit ? '#efab55' : '#759db7');
    for (let a = 0; a < 6; a++) r(u + 6 - a, 9 + a, 2, 1, lit ? '#fff7c0' : '#cde9e6');
  }
  r(2, 7, 26, 2, ink);
  r(3, 8, 24, 1, lit ? '#bd7354' : '#539094');
  cutPane(c, 3, 8, 24, 18, lit);
  // Recessed transom, sill flashing and a narrow shadow cast by the lintel.
  r(3,8,24,2.1,'#0b214b70');
  r(3,10,1,16,'#a9eeff99');
  r(26,9,1,17,'#16265085');
  r(3,25,24,1,lit?'#ffcd76':'#8bdcff');
  r(1,27,28,2,ink);
  for(const u of [2,24])r(u,27,4,1,cream);
  panel(surround ? -3 : -1, 29, surround ? 36 : 32, 5, cream);
  c.restore();
}

// Shared south-facing gable. Both standing-seam planes recede 25 units
// behind the carved verge. Keep all fittings within the 100-unit elevation.
// Heights at the eaves, break points and ridge. Eight cottages, then
// seven townhouses in lot order. All share a 100-unit frontage.
export const roofProfiles = [
  [19,14,9,4,0,4,9,14,19], [19,7,3,1,0,1,3,7,19],
  [18,9,0,6,12,6,0,9,18], [16,12,8,4,0,0,0,8,16],
  [18,16,10,2,0,2,10,16,18], [19,10,0,3,6,9,12,15,18],
  [19,10,6,0,5,0,6,10,19], [17,5,4,3,0,3,4,5,17],
  [18,6,0,0,0,0,0,6,18], [14,10,6,3,0,3,6,10,14],
  [16,8,0,0,0,4,8,12,16], [19,9,6,3,0,3,6,9,19],
  [12,6,0,4,8,4,0,6,12], [18,15,12,9,6,3,0,10,19],
  [18,10,2,0,0,0,2,10,18],
] as const;
// The farm reference establishes the town's shared residential roof angle.
// Keep one authored ridge profile for cottages, trailers and suburb infill so
// neighboring homes cannot read as pieces from different perspective systems.
export const farmRoofProfile = [19, 14, 9, 4, 0, 4, 9, 14, 19] as const;
export function residentialRoof(c: C, sun: string, shade: string, plaster: string, solar: boolean, house?: number) {
  // `house` remains part of the call contract for material and equipment
  // variants, while the silhouette uses the common farm-derived geometry.
  const profile = farmRoofProfile;
  function roofY(x: number) {
    if (!profile) return Math.abs(x - 50) * .44;
    const u = Math.max(0, x - 3) * 8 / 94, k = Math.min(7, Math.floor(u));
    return profile[k] + (profile[k+1]-profile[k]) * (u-k);
  }
  const { box: bar } = tools(c);
  const ink = '#25233d';
  for (let x = 3; x <= 97; x++) {
    const y = roofY(x);
    bar(x, y, 1.1, 28, ink);
    bar(x, y + 1, 1.1, 24, x === 3 || roofY(x-1) > y ? sun : shade);
    if ((x - 3) % 5 === 0) {
      bar(x, y, 1, 25, '#15243cac');
      bar(x + 1, y + 1, 0.8, 24, '#c7fcff88');
    }
    bar(x, y + 26, 1.1, 1.1, '#fff0c8');
    if (x >= 8 && x < 93) {
      bar(x, y + 28, 1.2, 19 - y, plaster);
      bar(x, y + 28, 1.1, 2.4, '#592e4255');
    }
  }
  bar(48, roofY(50), 4, 26, ink);
  bar(49, roofY(50)+1, 2, 24, '#d7c68b');
  // Brick chimney, cap, flue and shadow on the west slope.
  bar(22, 14, 11, 5, '#25162e55');
  bar(19, 5, 9, 14, ink);
  bar(20, 6, 7, 12, '#a35b46');
  bar(20, 10, 2, 8, '#dc9266');
  bar(17, 4, 13, 6, ink);
  bar(18, 5, 11, 4, '#ce926b');
  bar(19, 5, 9, 2, ink);
  if (solar) for (let j = 0; j < 12; j++) {
    const y = roofY(64+j)+3;
    bar(64 + j, y, 1.1, 12, ink);
    bar(64 + j, y + 1, 0.8, 10, j % 4 ? '#5a84bb' : '#afcfff');
    bar(64 + j, y + 6, 1.1, 0.7, '#c4e6f8');
  }
}
