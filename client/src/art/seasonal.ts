// Decorações procedurais em pixel art. Mesma escala dos móveis do escritório.
import { PixelBuf } from './core/pixbuf';
import type { BufSprite } from './core/sprite';

export type SeasonalProp = 'hearth' | 'santaTable' | 'tree' | 'soldier' | 'gift' | 'pumpkin' | 'ghost' | 'wreath' | 'bat';

export function renderSeasonalProp(kind: SeasonalProp): BufSprite {
  const b = new PixelBuf(40, 64);
  const rect = (x: number, y: number, w: number, h: number, c: string) => b.rect(x, y, w, h, c);
  if (kind === 'tree') {
    b.shadow(20, 59, 17, 3, '#252c39', 0.22);
    rect(17, 49, 6, 9, '#80573d');
    // Overlapping spruce boughs, scalloped hems and draped gold ribbon.
    for (let row = 3; row >= 0; row--) {
      const y = 14 + row * 7;
      const half = 6 + row * 3;
      for (let dx = -half; dx <= half; dx++) {
        const top = y + Math.floor(11 * Math.abs(dx) / half);
        const hem = y + 14 + (Math.abs(dx) % 4 === 1 ? 1 : 0);
        rect(20+dx, top, 1, hem-top+1, '#143e3b');
        rect(20+dx, top+1, 1, hem-top-1, dx > 4 ? '#20604c' : '#2c8058');
        if (dx < 3) rect(20+dx, top+1, 1, 2, '#63ae6e');
        if (Math.abs(dx) < half-1) b.set(20+dx, y+12-Math.round(3*(dx/half)**2), '#ffd582');
      }
    }
    // A cut-glass star and alternating baubles, with a bright upper-left facet.
    for (let d = -5; d <= 5; d++) {
      const n = [5, 3, 2, 1, 0, 0][Math.abs(d)];
      rect(20 + d, 13 - n, 1, 2 * n + 1, d > 0 ? '#3d92d6' : '#81e7ff');
    }
    rect(19, 11, 2, 5, '#fffde6');
    rect(18, 13, 5, 1, '#fffde6');
    const beads = [[18,22],[23,24],[16,26],[25,29],[12,33],[21,35],[29,38],[10,43],[18,44],[26,45]];
    for (const [i, [x, y]] of beads.entries()) {
      rect(x - 1, y - 1, 4, 4, '#163445');
      rect(x - 1, y - 1, 3, 3, ['#ef485b', '#f9b53a', '#559aef'][i % 3]);
      b.set(x - 1, y - 1, '#fff7be');
    }
    for (const [x, y] of [[21,20],[20,27],[16,37],[24,40],[30,46],[9,39]]) {
      rect(x, y, 2, 2, '#fff2ac');
    }
    function parcel(x:number, y:number, w:number, h:number, wrap:string, ribbon:string) {
      const mid=x+Math.floor(w/2);
      rect(x,y,w,h,'#442e40');
      rect(x+1,y+1,w-2,h-2,wrap);
      rect(x,y+1,w,2,wrap);
      rect(x+1,y+4,w-2,1,ribbon);
      rect(mid-1,y,2,h-1,ribbon);
      rect(mid-3,y-2,2,2,ribbon);
      rect(mid+1,y-2,2,2,ribbon);
      b.set(mid,y-1,'#fff3ca');
    }
    parcel(5,49,10,10,'#c53050','#ffdd8d');
    parcel(24,48,11,11,'#327ccc','#ffbf48');
    parcel(13,52,13,9,'#28836d','#ffecbc');
    parcel(28,54,9,7,'#ebaa48','#dc3441');
  } else if (kind === 'hearth') {
    // A compact tiled stove for the one-tile alcove beside the bookcase.
    rect(13, 36, 14, 23, '#913f36');
    for (let y = 38; y < 58; y += 4) rect(13, y, 14, 1, '#c27551');
    rect(15, 46, 10, 11, '#372133');
    rect(16, 51, 8, 5, '#d34533');
    for (const x of [17, 20, 22]) {
      rect(x, x === 20 ? 48 : 50, 2, 6, '#ff9437');
      rect(x, 53, 1, 3, '#ffe97c');
    }
    for (const y of [35, 57]) {
      rect(12, y, 16, 3, '#774132');
      rect(12, y, 16, 1, '#f4c985');
    }
    for (const x of [14, 21]) {
      rect(x, 38, 4, 6, '#d92040');
      rect(x - 1, 42, 3, 2, '#fff5dc');
      rect(x, 38, 4, 2, '#fff5dc');
    }
  } else if (kind === 'santaTable') {
    // Waiting-room refreshments, occupying the original two-tile table.
    for (const x of [7, 31]) rect(x, 53, 2, 6, '#543549');
    rect(5, 47, 30, 8, '#973144');
    rect(5, 47, 30, 5, '#ecbd75');
    rect(7, 46, 10, 5, '#ffedca');
    for (const x of [8, 11, 14]) rect(x, 47, 2, 3, '#ab582a');
    rect(19, 45, 5, 5, '#467860');
    rect(20, 45, 3, 1, '#58362f');
    // Santa doll with a floppy cap and boots.
    rect(25, 42, 8, 7, '#c22f42');
    for (const x of [25, 30]) rect(x, 49, 3, 2, '#342835');
    rect(25, 36, 8, 8, '#fff5df');
    rect(26, 38, 6, 3, '#e7aa7d');
    for (const x of [27, 30]) rect(x, 39, 1, 1, '#312a3f');
    rect(25, 33, 8, 3, '#d73d3b');
    rect(28, 31, 7, 3, '#d73d3b');
    rect(34, 33, 3, 3, '#fff5df');
  } else if (kind === 'soldier') {
    // Toy guard, sized to a single plant tile.
    b.shadow(20,59,8,2,'#242333',0.26);
    rect(13,57,14,3,'#893544');
    rect(13,57,14,1,'#f9c167');
    for(const x of [16,21]){
      rect(x,47,3,7,'#f5e8ce');
      rect(x,52,3,5,'#26283d');
      rect(x,52,3,1,'#b18c52');
    }
    rect(14,37,12,11,'#972543');
    rect(16,37,8,11,'#d33e42');
    for(const x of [13,24]){
      rect(x,37,3,2,'#ffcc6d');
      rect(x,45,3,3,'#fff2cd');
    }
    for(const y of [39,42]) rect(17,y,6,1,'#ffd77b');
    rect(16,45,8,2,'#24233b');
    rect(19,45,2,2,'#ffbc5f');
    rect(15,29,10,8,'#efb081');
    for(const x of [17,22]) rect(x,31,1,2,'#292040');
    rect(17,34,6,1,'#553240');
    rect(18,35,4,2,'#fff3de');
    rect(14,20,12,10,'#26334a');
    rect(15,20,10,1,'#697d9a');
    rect(13,28,14,1,'#e6aa49');
    rect(18,23,4,3,'#ffc460');
    rect(19,22,2,5,'#ffdf87');
    rect(21,16,2,5,'#e94842');
  } else if (kind === 'gift') {
    b.shadow(20, 59, 9, 2, '#252c39', 0.2);
    rect(11, 49, 17, 11, '#bf3849');
    rect(11, 49, 17, 3, '#e35a58');
    rect(18, 49, 3, 11, '#efd1a0');
    rect(11, 54, 17, 2, '#efd1a0');
    rect(14, 46, 5, 3, '#e8b860');
    rect(21, 46, 5, 3, '#e8b860');
  } else if (kind === 'pumpkin') {
    b.shadow(20, 59, 11, 2, '#252c39', 0.2);
    rect(18, 41, 3, 6, '#557342');
    rect(11, 46, 18, 14, '#c56832');
    rect(8, 49, 24, 8, '#e18b39');
    rect(13, 46, 4, 13, '#f0a647');
    rect(23, 47, 3, 12, '#f0a647');
    rect(12, 50, 4, 3, '#523347');
    rect(24, 50, 4, 3, '#523347');
    rect(17, 56, 7, 2, '#523347');
    b.set(13, 51, '#ffd680');
    b.set(25, 51, '#ffd680');
    b.hline(18, 22, 56, '#ffd680');
  } else if (kind === 'ghost') {
    rect(15, 39, 10, 3, '#e0dae9');
    rect(12, 42, 16, 15, '#e0dae9');
    rect(14, 41, 11, 15, '#fff4ed');
    rect(10, 47, 4, 4, '#e0dae9');
    rect(26, 47, 4, 4, '#e0dae9');
    for (const x of [12, 18, 24]) rect(x, 56, 4, 3, '#e0dae9');
    rect(16, 46, 2, 3, '#574563');
    rect(23, 46, 2, 3, '#574563');
    rect(19, 51, 3, 2, '#574563');
  } else if (kind === 'wreath') {
    rect(12, 39, 16, 4, '#347653');
    rect(10, 43, 5, 10, '#245644');
    rect(25, 43, 5, 10, '#347653');
    rect(13, 53, 15, 4, '#245644');
    for (const [x, y] of [[14, 41], [26, 47], [12, 50], [23, 54]]) rect(x, y, 2, 2, '#e45c58');
    rect(15, 55, 4, 4, '#c93945');
    rect(21, 55, 4, 4, '#c93945');
    rect(19, 54, 2, 4, '#f07368');
  } else {
    rect(18, 51, 5, 6, '#47344f');
    rect(10, 50, 9, 4, '#47344f');
    rect(22, 50, 9, 4, '#47344f');
    rect(7, 48, 4, 4, '#47344f');
    rect(30, 48, 4, 4, '#47344f');
    rect(13, 53, 3, 3, '#47344f');
    rect(25, 53, 3, 3, '#47344f');
    b.set(19, 52, '#f5b95f');
    b.set(21, 52, '#f5b95f');
  }
  b.outline();
  return { buf: b, ax: 20, ay: 60 };
}
