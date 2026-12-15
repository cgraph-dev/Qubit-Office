// Isolated canvas checks. No Office connection, provider access or saved profiles.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const seed = Number(process.env.CITY_SEED || 42);
const bundle = buildSync({
  stdin: {
    resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
    contents: `
      export * as harbor from './harbor';
      export * as classic from './streets';
      export { repertoire } from './repertoire';
      export { activityTiles, activityPlan, stride } from './walkways';
      export { perform } from './performances';
      export { characterSprite, appearanceFromSeed } from '../../art';
    `,
  },
  format: 'iife', globalName: 'city', bundle: true, write: false,
  define: { 'import.meta.env.DEV': 'false' },
}).outputFiles[0].text;

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await b.newPage();
    await page.addScriptTag({ content: bundle });
    const result = await page.evaluate(seed => {
      const frame = document.body.appendChild(document.createElement('canvas'));
      const c = frame.getContext('2d', { willReadFrequently: true });
      const state = { seed };
      const stats = { routes: 0, scenes: 0, poses: 0 };
      function check(ok, message) {
        if (!ok) throw Error(message);
      }
      function checkFrame() {
        const pixels = new Uint32Array(c.getImageData(0,0,frame.width,frame.height).data.buffer);
        const colors = new Set();
        for (const p of pixels) if (p >>> 24 && colors.add(p).size >= 8) return;
        throw Error('blank or uniform canvas');
      }
      try {
        for (const layout of ['classic', 'harbor']) {
          const { lots, directions, width, height } = city[layout];
          frame.width = 960;
          frame.height = 520;
          c.scale(frame.width/width, frame.height/height);
          for (const [site, lot] of Object.entries(lots)) {
            if (site === 'tower') continue;
            for (const [start, end] of [[lots.tower, lot], [lot, lots.tower]]) {
              const route = directions(start[0],start[1],end[0],end[1]);
              Object.assign(state, { layout, site, start, end, route });
              c.fillStyle = '#112139';
              c.fillRect(0,0,width,height);
              c.fillStyle = '#36a383';
              for (const [x,y] of Object.values(lots)) c.fillRect(x-9,y-9,18,18);
              c.strokeStyle = '#ffca65';
              c.lineWidth = 6;
              c.beginPath();
              c.moveTo(start[0],start[1]);
              let x = start[0], y = start[1];
              for (let i=0; i<route.length; i+=2) {
                const u = route[i], v = route[i+1];
                c.lineTo(u,v);
                c.stroke();
                check(Math.hypot(u-x,v-y) <= 8*Math.SQRT2, 'discontinuous route at ' + i);
                x=u; y=v;
              }
              check(x===end[0] && y===end[1], 'unreachable threshold');
              stats.routes++;
            }
          }
        }
        const cast = [{ id:'first',seed }, { id:'second',seed:seed+17 }];
        const cues = city.repertoire();
        const keys = new Set(cues.map(cue => cue[0]));
        for (const site of Object.keys(city.harbor.lots))
          check(site==='tower' || keys.has(site), 'no scene for ' + site);
        for (const scale of [.25,.5,1,2,3]) {
          frame.width = 384 * scale;
          frame.height = 224 * scale;
          c.scale(scale,scale);
          c.imageSmoothingEnabled=false;
          for (const cue of cues) {
            const site = cue[0];
            const [x,y] = city.harbor.lots[site], [hx,hy] = city.harbor.lots.tower;
            Object.assign(state, { layout:'harbor',site,scale,action:cue[4],start:[hx,hy],end:[x,y],
              route:city.harbor.directions(hx,hy,x,y) });
            c.clearRect(0,0,384,224);
            const visitors = new Set(), props = [];
            city.perform(c,cue,4,4,cast,13,false,(n,x,y) => {
              check(n < cast.length && x>=0 && x<384 && y>=0 && y<224,'invalid actor position');
              visitors.add(n);
            }, false, props);
            const tiles = city.activityTiles(city.activityPlan(site,cue),props);
            check(tiles.size > 24, 'no room to walk');
            for (const tile of tiles) {
              const x = tile%city.stride*4, y = Math.floor(tile/city.stride)*4;
              check(!props.some(([a,b,r,d]) => Math.abs(x-a)<=r && y>=b-d && y<=b+4), 'furniture overlap');
            }
            check(visitors.has(0), 'missing visitor');
            checkFrame();
            stats.scenes++;
          }
          for (const dir of ['up','right','down','left']) for (const pose of ['walk','run','sit','raise_hand']) {
            Object.assign(state,{ site:'tower',action:pose,dir,route:[],start:city.harbor.lots.tower,end:null });
            for (let i=0;i<4;i++) {
              state.frame=i;
              const sprite = city.characterSprite({appearance:city.appearanceFromSeed(seed),dir,pose,
                seated:pose==='sit',held:'none',frame:i});
              c.clearRect(0,0,384,224);
              c.drawImage(sprite.canvas,192-sprite.ax,124-sprite.ay);
              checkFrame();
              stats.poses++;
            }
          }
        }
        return {stats};
      } catch (e) {
        return { failure: { ...state, error: String(e) }, png: frame.toDataURL() };
      }
    }, seed);
    if (result.failure) {
      const dest = process.env.CITY_FAILURES || '/tmp/qubit-city-failures';
      mkdirSync(dest,{recursive:true});
      const name = path.join(dest,'matrix-' + seed);
      writeFileSync(name+'.json', JSON.stringify(result.failure,null,2));
      writeFileSync(name+'.png', Buffer.from(result.png.split(',')[1],'base64'));
      throw Error(name+' '+result.failure.site+' '+result.failure.error);
    }
    console.log(result.stats);
  } finally { await b.close(); }
})();
