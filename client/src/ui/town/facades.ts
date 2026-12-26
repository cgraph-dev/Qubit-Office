import { finishes } from '../../world/layout/roomStyle';
export function facade(c: CanvasRenderingContext2D, id: string, i: number) {
  const ink = '#293347',
    cream = '#ffedbd',
    teal = '#297675',
    sun = '#ffbd57',
    red = '#cb5547';
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    rect(x, y, w, h, ink);
    rect(x + 1, y + 1, w - 2, h - 2, color);
    rect(x + 2, y + 1, w - 4, 1, '#ffffff50');
    rect(x + 1, y + h - 3, w - 2, 2, '#12162e36');
  }
  function tree(x: number, y: number) {
    rect(x - 6, y, 15, 3, '#151c3438');
    box(x - 2, y - 9, 5, 11, '#aa6549');
    for (let j = 0; j < 3; j++) {
      const w = 9 - j * 2;
      rect(x - w, y - 12 - j * 4, w * 2, 10, '#205957');
      rect(x - w + 1, y - 13 - j * 4, w * 2 - 2, 8, ['#33825b', '#53a75c', '#8cc75c'][j]);
      rect(x - w + 3, y - 12 - j * 4, 4, 2, '#acd76a');
    }
  }
  function car(x: number, y: number, color: string) {
    rect(x + 1, y + 2, 23, 10, '#1b2438');
    box(x, y, 23, 10, color);
    box(x + 4, y - 1, 13, 11, '#58879b');
    rect(x + 7, y, 7, 8, color);
    rect(x + 20, y + 2, 2, 2, cream);
    rect(x + 20, y + 6, 2, 2, cream);
  }
  function landmark(id: string, i: number) {
    const roof = [teal, '#ac4f4b', '#6275a0', '#376987', '#904f6b'][i % 5];
    if (id === 'pool') {
      box(7, 6, 108, 58, cream);
      box(11, 9, 100, 51, '#48bcd2');
      for (let j = 0; j < 4; j++)
        for (let x = 14; x < 105; x += 6) rect(x, 16 + j * 12, 4, 1, j % 2 ? red : cream);
      for (let j = 0; j < 3; j++) box(3, 19 + j * 13, 10, 5, teal);
    } else if (id === 'park') {
      for (const x of [18, 95]) {
        tree(x, 44);
        tree(x + 5, 57);
      }
      box(36, 15, 49, 5, red);
      for (const x of [38, 80]) rect(x, 19, 3, 35, wood);
      for (const x of [47, 64]) {
        rect(x, 20, 1, 20, ink);
        rect(x + 9, 20, 1, 20, ink);
        box(x, 40, 11, 5, sun);
      }
    } else if (id === 'theatre') {
      box(11, 12, 100, 51, '#9b404b');
      box(32, 32, 58, 30, ink);
      box(46, 38, 30, 24, teal);
      box(8, 14, 106, 20, cream);
      for (let j = 0; j < 13; j++) {
        rect(12 + j * 8, 16, 3, 2, sun);
        rect(12 + j * 8, 30, 3, 2, sun);
      }
      for (let j = 0; j < 3; j++) box(43 + j * 14, 20, 9, 8, red);
    } else if (id === 'forest') {
      for (let j = 0; j < 6; j++) tree(17 + j * 16, 50 + (j % 2) * 9);
      box(39, 29, 44, 26, '#ab6947');
      box(35, 21, 52, 10, '#e18e4a');
      box(55, 39, 12, 16, ink);
      for (let j = 0; j < 4; j++) rect(54, 56 + j * 3, 14, 2, cream);
    } else if (id === 'cave' || id === 'dungeon') {
      const frozen = id === 'cave';
      // Stagger the strata and split the lit facets along the ridge.
      if(frozen){
        // Three overlapping granite ridges. Each snow shelf follows the
        // crease between the lit western face and its shadowed return.
        const facet=(color:string,...points:number[])=>{
          c.fillStyle=color;c.beginPath();
          for(let k=0;k<points.length;k+=2)c.lineTo(points[k],points[k+1]);
          c.closePath();c.fill();
        };
        facet('#172749',4,60,21,29,44,16,56,1,80,11,101,28,119,61);
        for(const [x,y,width,base] of [[58,1,32,49],[81,8,24,53],[34,11,25,57],[94,24,25,62],[24,29,22,63],[61,15,32,52]]){
          const l=x-width,r=x+width,step=(base-y)/5;
          facet('#263858',l,base,x-8,y+step,x,y,r-7,base-19,r,base);
          facet('#87a9c5',l+2,base-2,x-7,y+step,x,y+1,x+2,y+step*2,x-7,base-2);
          facet('#516b98',x,y+1,x+9,y+step*2,r-2,base-2,x-3,base-2,x+2,y+step*2);
          facet('#334c7b',x+3,y+step*2,x+12,base-10,r-1,base-1,x+6,base-2);
          facet('#bddff2',l+1,base-3,x-6,y+step,x-9,base-13);
          facet('#f2ffff',x-11,y+2*step,x,y,x+10,y+2*step,x+4,y+step*1.35,x+2,y+2*step,x-2,y+step,x-7,y+2*step);
          for(let j=0;j<3;j++){
            const u=x-width+4+j*5;
            facet('#d9f6ff',u-4,base,u+1,base-4-j,u+7,base-3,u+10,base);
          }
        }
        facet('#334665',36,60,39,34,50,24,62,18,79,28,87,58);
      }
      for (let row=0; !frozen && row<6; row++) {
        const start=32-row*5;
        for(let x=start;x<111-start;x+=11) {
          const y=5+row*9+2*Math.sin(x*3+row);
          const peak=3+(x*7+row)%8;
          const face=(color:string,...points:number[])=>{
            c.fillStyle=color;
            c.beginPath();
            for(let k=0;k<points.length;k+=2)c.lineTo(x+points[k],y+points[k+1]);
            c.closePath();
            c.fill();
          };
          face(ink,-2,7,peak,-3,13,1,16,12,-2,12);
          face('#704e64',-1,7,peak,-2,12,2,14,11,0,11);
          face('#432f49',peak,-2,12,2,14,11,8,11);
          face('#ac7778',-1,7,peak,-2,8,4,3,7);
          if(peak<6)face('#a9a05d',0,6,peak,-2,10,1,5,2,3,5);
        }
      }
      for (const [radius, color] of [[21, ink], [19, frozen ? '#a7c3d6' : '#bb9475'], [15, '#161b33']] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(61, 43, radius, Math.PI, 2 * Math.PI);
        c.lineTo(61 + radius, 63);
        c.lineTo(61 - radius, 63);
        c.fill();
      }
      if(frozen){
        for(let i=0;i<11;i++){
          const a=Math.PI+i*Math.PI/11;
          c.beginPath();c.arc(61,43,20,a,a+.26);c.arc(61,43,16,a+.26,a,true);
          c.closePath();c.fillStyle=i<5?'#e1faff':'#6b8eb6';c.fill();
        }
        for(const side of [-1,1]){
          const u=side<0?40:76;
          for(let j=0;j<4;j++)box(u,42+j*5,6,6,j%2?'#91b6d2':'#b0d7e5');
          rect(u+(side<0?5:0),42,1,20,'#64fafa');
        }
      }
      for (let i = 0; !frozen && i < 9; i++) {
        const a = i * Math.PI / 8;
        rect(60 + Math.cos(a) * 18, 42 - Math.sin(a) * 18, 2, 2, ink);
      }
      const [edge,metal,brass,glint]=finishes[frozen?'crystal':'theatre'];
      for (let i=0;i<4;i++) {
        const x=47-i, y=57+2*i;
        rect(x,y,28+2*i,2,edge);
        rect(x+1,y,26+2*i,1,metal);
        for(const u of [x+2,118-x])rect(u,y,2,1,brass);
      }
      if (!frozen) {
        for (const side of [-1,1]) {
          // A portcullis with a clear central passage and bracketed lanterns.
          const post=61+side*22;
          box(post-2,39,5,21,metal);
          rect(post-3,42,7,9,edge);
          rect(post-2,43,5,6,brass);
          rect(post,43,1,6,glint);
          for(let j=0;j<3;j++){
            const u=61+side*(8+3*j);
            rect(u-1,33,2,24,edge);
            rect(u-1,34,1,22,brass);
          }
        }
      } else {
        for(const side of [-1,1]){
          for(const [offset,height,lean] of [[35,13,5],[29,23,1],[23,10,-3]]){
            const x=61+side*offset;
            // Cut crystal faces share a ridge, with snow on the windward tip.
            const tip=x+side*lean;
            for(const [dx,color] of [[-1,'#94ecfb'],[1,'#4e8cc5']] as const){
              c.fillStyle=color;
              c.beginPath();
              c.moveTo(x,62); c.lineTo(x+dx*4,62);
              c.lineTo(tip+dx*3,67-height); c.lineTo(tip,62-height);
              c.closePath(); c.fill();
            }
            rect(tip-1,63-height,2,3,'#ecffff');
          }
        }
      }
    } else if (id === 'cemetery') {
      for (const x of [22, 38, 79, 95])
        for (const y of [26, 46]) {
          box(x, y, 9, 13, '#abb4bc');
          rect(x + 4, y + 2, 1, 8, ink);
          rect(x + 2, y + 5, 5, 1, ink);
        }
      box(48, 17, 28, 30, '#5e5678');
      box(55, 29, 14, 18, ink);
      for (let j = 0; j < 15; j++) rect(44 + j, 20 - j, 36 - 2 * j, 2, '#393951');
    } else if (id === 'square' || id === 'zoo') {
      box(22, 16, 78, 43, '#948881');
      box(26, 19, 70, 36, '#54b7ce');
      for (let j = 0; j < 12; j++) rect(30 + ((j * 13) % 56), 22 + ((j * 11) % 32), 5, 1, '#9bede0');
      if (id === 'square') {
        box(56, 15, 11, 31, cream);
        box(42, 14, 39, 8, cream);
        box(57, 4, 9, 10, sun);
        for (const x of [12, 103]) box(x, 28, 8, 23, wood);
      } else
        for (const x of [33, 52, 74]) {
          box(x, 27, 11, 17, ink);
          rect(x + 2, 33, 7, 9, cream);
          rect(x + 4, 31, 4, 2, sun);
        }
    } else if (id === 'beach') {
      for (const x of [32, 83]) {
        rect(x, 38, 2, 21, ink);
        box(x - 12, 31, 26, 10, x === 32 ? red : teal);
        rect(x - 4, 32, 8, 8, cream);
        box(x - 9, 46, 6, 13, cream);
      }
    } else if (id === 'port') {
      for (const x of [18, 37, 56, 75]) box(x, 44, 20, 15, x % 2 ? red : teal);
      box(34, 7, 7, 38, sun);
      box(24, 7, 63, 7, sun);
      rect(73, 14, 2, 14, ink);
      box(67, 28, 15, 9, '#dc8853');
    } else {
      const high = ['hotel', 'tech', 'homes', 'castle'].includes(id),
        y = high ? 9 : 22;
      const wall =
        id === 'castle'
          ? '#75628b'
          : id === 'hospital'
            ? '#dce4ef'
            : id === 'hotel'
              ? '#e2af78'
              : i % 2
                ? '#e3bf91'
                : '#c37a59';
      rect(26, y + 5, 84, 59 - y, '#2e2f4240');
      box(20, y, 82, 60 - y, wall);
      for (let v = y + 9; v < 46; v += 13)
        for (let x = 25; x < 100; x += 15) {
          box(x, v, 11, 10, '#45738b');
          rect(x + 2, v + 2, 6, 3, '#aad8da');
          rect(x + 5, v + 1, 1, 7, cream);
        }
      box(16, y - 3, 90, 10, roof);
      box(53, 44, 17, 16, teal);
      rect(61, 45, 1, 14, ink);
      box(49, 59, 25, 4, cream);
      if (['market', 'cafe'].includes(id))
        for (let j = 0; j < 14; j++) box(19 + j * 6, 37, 7, 9, j % 2 ? cream : red);
      if (['bank', 'hall', 'school'].includes(id)) {
        for (let j = 0; j < 11; j++) rect(15 + j * 4, 20 - j, 92 - j * 8, 2, roof);
        for (const x of [23, 43, 75, 95]) box(x, 28, 5, 31, cream);
        box(55, 12, 13, 13, cream);
        rect(61, 14, 1, 6, ink);
        rect(61, 19, 4, 1, ink);
      }
      if (id === 'hospital') {
        box(49, 7, 24, 24, cream);
        rect(58, 10, 6, 18, red);
        rect(52, 16, 18, 6, red);
      }
      if (id === 'police' || id === 'fire' || id === 'depot') {
        box(27, 36, 29, 24, ink);
        car(30, 53, id === 'fire' ? red : '#7496c6');
        box(52, 10, 18, 18, id === 'police' ? '#5074a5' : red);
        rect(59, 13, 4, 11, sun);
      }
      if (id === 'castle' || id === 'prison') {
        for (const x of [15, 87]) {
          box(x, 12, 20, 48, wall);
          box(x + 5, 30, 10, 16, ink);
          for (let j = 0; j < 4; j++) box(x + j * 5, 7, 5, 8, wall);
          if (id === 'castle') for (let j = 0; j < 11; j++) rect(x - 1 + j, 14 - j, 22 - 2 * j, 2, '#463354');
        }
      }
      if (id === 'hotel') {
        for (let x = 37; x <= 85; x += 12) {
          rect(x - 3, 9, 7, 2, sun);
          rect(x, 7, 1, 7, sun);
        }
      }
      if (id === 'studio' || id === 'tech') {
        box(42, y + 1, 38, 19, ink);
        for (let x = 0; x < 8; x++) rect(46 + x * 4, y + 14 - (x % 4) * 3, 2, 3 + (x % 4) * 3, '#68e0db');
      }
    }
  }
  const wood = '#a96147';
  landmark(id, i);
}
