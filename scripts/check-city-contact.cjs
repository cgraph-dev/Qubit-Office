// Exercise the same street routes and sprite anchors used by the renderer.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const path = require('node:path');
const src = buildSync({
  stdin: {
    resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
    contents: ['../../art','harbor','yielding','gateQueue','airEffects','cafeTrip','match','../../art/town/projection']
      .map(m => 'export * from "./' + m + '";').join('\n'),
  },
  bundle: true, write: false, globalName: 'city', format: 'iife',
  define: {'import.meta.env.DEV':'false'},
}).outputFiles[0].text;

(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await b.newPage();
    await page.addScriptTag({content:src});
    const result = await page.evaluate(() => {
      const check = (v, msg) => { if (!v) throw Error(msg); };
      const sheet = document.createElement('canvas');
      sheet.width = 640;
      sheet.height = 336;
      const out = sheet.getContext('2d');
      out.fillStyle = '#988971';
      out.fillRect(0,0,sheet.width,sheet.height);
      const appearance = city.appearanceFromSeed(13);
      const seen = new Map();
      function pose(opts, row, col) {
        const s = city.characterSprite({appearance,...opts});
        if (!seen.has(s.canvas)) {
          const ctx = s.canvas.getContext('2d');
          const {width:w,height:h} = s.canvas;
          const pixels = ctx.getImageData(0,0,w,h).data;
          let bottom = -1;
          for(let k=3;k<pixels.length;k+=4)
            if(pixels[k]>120) bottom = Math.floor((k-3)/(4*w));
          check(bottom >= 0 && bottom < h-1,'empty or cropped '+JSON.stringify(opts));
          const gap = s.ay - bottom - 1;
          if (opts.pose==='walk') check(Math.abs(gap)<=2,'floating feet '+gap+' '+opts.dir);
          seen.set(s.canvas,gap);
        }
        if(row===undefined) return;
        const x=col*40+20, y=row*48+42;
        city.contact(out,x,y);
        out.drawImage(s.canvas,x-s.ax,y-s.ay);
      }
      const dirs = ['left','right','up','down'];
      const {lots} = city;
      const frames = {};
      for (const [site,from,to] of [
        ['curb',[928,8],[928,56]], ['bridge',[40,-88],[224,-88]],
        ['beach',lots.marina,lots.beach], ['snow',lots.airport,lots.cave],
        ['ledge',lots.cave,lots.dungeon],
      ]) {
        let ticks=0;
        for(const [a,z] of [[from,to],[to,from]]) {
          const p={x:a[0],y:a[1],route:city.directions(a[0],a[1],z[0],z[1])};
          check(p.route.length,site+' disconnected');
          while(p.route.length) {
            const {x,y}=p;
            const dir=city.advanceWalker(p,1/30);
            const dx=p.x-x,dy=p.y-y;
            check(dir===(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'),site+' facing');
            pose({dir,pose:'walk',frame:Math.floor(ticks*9/30)%4});
            check(++ticks<50000,site+' stuck');
          }
          check(p.x===z[0]&&p.y===z[1],site+' destination');
        }
        frames[site]=ticks;
      }
      for(const [i,dir] of dirs.entries()) {
        for(let frame=0;frame<4;frame++) {
          pose({dir,pose:'walk',frame},0,i*4+frame);
          pose({dir,pose:'wait',held:'popcorn',seated:true,frame:frame%2},1,i*4+frame);
          pose({dir,pose:'use',held:frame<2?'box':'none',frame:frame%2},2,i*4+frame);
        }
      }
      for(const sign of [1,-1]) {
        let prev=sign===1?0:6;
        for(let f=0; f<=24; f++) {
          const {frame,rise}=city.stairPose(sign===1?f/24:1-f/24);
          check((rise-prev)*sign>=0 && Math.abs(rise-prev)<=.51,'tread');
          pose({dir:sign===1?'up':'down',pose:'walk',frame});
          prev=rise;
        }
      }
      for(const seat of [0,1]) {
        for(let f=0;f<900;f++) {
          const step=city.coffeeStep({seat,delivery:true},f/30);
          check(step.parcel===(f<150) && !(step.cup && step.parcel),'courier handoff');
          if (f>=90 && f<170 && f%5===0)
            pose({...step,held:step.parcel?'box':'none',frame:Math.floor(f/7)%2},5+seat,(f-90)/5);
          check(step.cup===(f>=180&&f<774),'cup ownership');
          const col=(f-150)/15;
          pose({...step,held:step.parcel?'box':step.cup?'coffee':'none',frame:Math.floor(f/7)%2},
            Number.isInteger(col)&&col>=0&&col<16?3+seat:undefined,col);
        }
      }
      for(let f=0;f<city.finalWhistle*30;f++) {
        const m=city.matchAt(f/30,false,0,1,city.groundPitch);
        check(m.by<m.ground && m.bx>0 && m.bx<384,'ball contact '+f);
        if (m.phase==='shot' && Math.abs(m.t-2.6)<.001)
          check(Math.abs(m.by-(m.players[m.shooter].y-14/city.groundPitch-m.jump))<.01,'release height');
        if(m.phase==='carry'||m.phase==='catch') {
          const owner=m.players[m.phase==='carry'?m.passer:m.shooter];
          check(Math.abs(m.bx-owner.x)<=17 && Math.abs(m.ground-owner.y)<.01,'possession '+f);
        }
      }
      return {frames,sprites:seen.size,png:sheet.toDataURL()};
    });
    const {png,...summary}=result;
    if(process.env.CITY_CONTACT) require('node:fs').writeFileSync(process.env.CITY_CONTACT,Buffer.from(png.split(',')[1],'base64'));
    console.log(summary);
  } finally {await b.close();}
})();
