// Exercise shipped modules in a disposable browser origin. No server, provider or real save.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const modules = ['relics','encounter','vaultRoute','vaultGallery','fishing','performances',
    'repertoire','sightings','parcels','companions','harbor','council','councilNote','dialogue','cafeTrip','cafeFloor','excursions','yielding'];
  const bundle = buildSync({
    stdin: { contents: modules.map(n => 'export * from "./' + n + '";').join('\n'),
      resolveDir: path.resolve(__dirname, '../client/src/ui/town') },
    write: false, bundle: true, globalName: 'city', format: 'iife', define: { 'import.meta.env.DEV': 'false' },
  }).outputFiles[0].text;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const context = await browser.newContext();
    const errors = [];
    context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
    await context.route('**/*', r => r.fulfill({ contentType: 'text/html', body:
      '<style>body{margin:0}</style><main><canvas width="384" height="224"></canvas></main><aside></aside>' }));
    const page = await context.newPage();
    await page.goto('http://city.test/');
    await page.addScriptTag({ content: bundle });
    await page.evaluate(() => {
      const check = (v, message) => { if (!v) throw Error(message); };
      const tools = document.querySelector('aside'), map = document.querySelector('main');
      const c = document.querySelector('canvas').getContext('2d');
      const clear = () => c.clearRect(0,0,384,224);
      const pixels = () => c.canvas.toDataURL();
      let demo = false;
      const observe = city.fieldGuide(tools, map, () => demo, () => {});
      const labels = () => [...tools.querySelectorAll('li strong')].map(n => n.textContent);
      const animal = {kind: 'fox', x: 40, y: 40};
      const silhouette = tools.querySelector('li canvas').toDataURL();
      c.scale(.4,.4);
      observe(animal, 5, 0, c);
      c.resetTransform();
      observe({...animal,x:400}, 5, 400, c);
      check(labels().every(v => v === '???'), 'offscreen or overview sighting');
      observe(animal, 6.5, 800, c);
      observe(animal, 8, 1200, c);
      check(tools.textContent.includes('06:30') && !tools.textContent.includes('08:00') &&
        tools.querySelector('li canvas').toDataURL() !== silhouette, 'first sighting');
      demo = true;
      observe({...animal,kind:'owl'}, 22, 1600,c);
      check(labels()[0] === '???' && labels()[2] !== '???', 'demo isolation');
      demo = false;
      observe({...animal,kind:'otter'}, 12, 2000,c);
      check(labels()[0] !== '???' && labels()[2] === '???', 'local journal');
      const pack = city.relics(tools, () => demo);
      window.pack = pack;
      const panel = tools.querySelector('.town-relics');
      const [trade, cancel] = panel.querySelectorAll('button');
      const image = panel.querySelector('canvas');
      const companion = (t, still = false) => { clear(); pack.companion(c, 80,80,t,still); return pixels(); };
      const blank = companion(0);
      for (const dragon of [true,false]) {
        const token = {};
        pack.visit(token,dragon,4);
        check(companion(0) === blank,'premature unlock');
        pack.visit(token,dragon,17);
        pack.visit(token,dragon,18);
      }
      check(panel.querySelector('summary').textContent.endsWith('♦ 8'), 'chest award count');
      const perch = companion(0);
      check(perch !== blank && companion(4) !== perch && companion(8) === perch &&
        companion(4,true) === perch, 'phoenix motion');
      const gold = image.toDataURL();
      trade.click();
      check(!cancel.hidden && image.toDataURL() !== gold && companion(0) === perch, 'preview');
      cancel.click();
      check(cancel.hidden && image.toDataURL() === gold, 'cancel');
      trade.click(); trade.click();
      check(trade.hidden && companion(0) !== perch && panel.querySelector('summary').textContent.endsWith('♦ 0'), 'trade');
      demo = true; pack.sync();
      check(companion(0) === blank, 'demo companion leak');
      demo = false; pack.sync();
      check(trade.hidden && companion(0) !== blank, 'restore cosmetic');
      const foot = document.createElement('footer');
      const battle = city.encounters(foot, {checked:false});
      for (const dragon of [true,false]) {
        for (let seed=0;seed<12;seed++) {
          for (const t of [1,5,27,31]) {
            const room = city.galleryAt(seed,dragon,t,32);
            clear();
            city.paintGallery(c,room,{seed},t);
            check(pixels() !== blank,'empty gallery');
          }
        }
        const frame = t => { clear(); battle.draw(c, t*1000, dragon, t, 'guest'); return [foot.textContent,pixels()]; };
        const before = frame(3), after = frame(7.2);
        check(after[0].split(' · ').some(part => part.endsWith(' 2')) && after[0].length > before[0].length &&
          after[1] !== before[1], 'guardian phase');
        battle.hide();
        check(frame(7.2)[0] === after[0], 'reopened battle');
      }
      const species = new Set();
      for (const site of ['marina','beach']) {
        for (const hour of [3,9,15,21]) {
          const catchNow = city.catchAt(site,hour);
          check(catchNow.high !== city.catchAt(site,hour-.01).high,'tide boundary');
          species.add(catchNow.species);
          for (const cue of city.repertoire().filter(q => q[0]===site && ['fish','release'].includes(q[4]))) {
            const paint = () => {clear(); city.perform(c,cue,0,4,[{seed:2}],hour,true);return pixels();};
            const still = paint();
            check(still !== blank && still === paint(), 'still catch');
          }
        }
      }
      check(species.size === 4,'tide species');
      {
        const board = city.councilBoard();
        const lookup = () => ({entered:0, pause:22});
        check(!board(0, ['a'], lookup), 'wait for second speaker');
        const pair = board(1, ['b','a'], lookup);
        check(pair.speakers.join() === 'a,b' && board(2,['b','c','a'], lookup) === pair, 'fixed speakers');
        const cue = city.repertoire().find(q => q[0] === 'hall');
        const cast = pair.speakers.map((id,seed) => ({id,seed}));
        function turn(t) {
          clear();
          const heads = [];
          city.perform(c,cue,t,t,cast,13,false,(i,x,y) => heads[i] = {x,y},true);
          return {heads, say:city.exchange('hall',t,'council'), frame:pixels()};
        }
        const start = turn(0), question = turn(2), reply = turn(5), end = turn(8);
        check(question.heads.length === 2 && question.heads.every(({y},i) =>
          y < start.heads[i].y && y < end.heads[i].y), 'walk to and from council board');
        check(question.frame !== reply.frame && question.say && reply.say &&
          question.say !== reply.say && !end.say, 'different turns and dialogue');
        check(!board(6,['b','c'],lookup), 'no replacement speaker mid-meeting');
        const note = city.councilNote();
        tools.append(note);
        note.hidden = false;
        note.value = 'Benches by the fountain';
        note.hidden = true;
        note.hidden = false;
        check(note.value === 'Benches by the fountain' && !city.councilNote().value, 'visit-local note');
        note.remove();
      }
      {
        const [x,y] = city.lots.tower;
        const guests = [];
        for (const seat of [0,1]) {
          const agent = {id:'guest'+seat,seed:seat+1,x,y};
          const trip = { seat:city.vacantSeat(guests.map(g => ({coffee:g.trip}))), delivery:false };
          check(trip.seat === seat, 'distinct seats');
          guests.push({agent,trip});
        }
        function travel(site) {
          const [u,v] = city.lots[site];
          for (const {agent} of guests) {
            agent.route = city.directions(agent.x,agent.y,u,v);
            let budget = 6000;
            while (agent.route.length && budget--) city.advanceWalker(agent,1/30);
            check(agent.x === u && agent.y === v, 'arrive at ' + site);
          }
        }
        travel('cafe');
        const frames = new Set();
        for (const t of [4.6,5.6,6.6,9,10.5,13,16.5,23.5,25.9,29.6]) {
          const crowd = guests.map((g,i) => ({...g,age:t-i*1.5}));
          clear();
          city.paintCafe(c,crowd,t,true,true);
          frames.add(pixels());
          if (t === 16.5) {
            check(city.cafeMeeting(crowd).reach === 1,'cup contact');
            const pair = pixels();
            clear();
            city.paintCafe(c,crowd.slice(1),t,true,true);
            check(pixels() !== pair && !city.cafeMeeting(crowd.slice(1)).toast,'solo after interruption');
          }
        }
        check(frames.size === 10,'distinct café stages');
        travel('tower');
      }
      const ties = city.companions();
      ties.completed('a','a');
      check(!ties.knows('a','a') && !ties.invite('a',()=>true), 'no initial friendship');
      ties.completed('a','b'); ties.completed('b','a'); ties.completed('a','c');
      check(ties.knows('b','a') && ties.invite('a',()=>true)==='b' &&
        ties.invite('a',id=>id!=='b')==='c' && !ties.invite('a',()=>false),'invitations');
      const [x,y] = city.lots.tower;
      const p = {x,y,route:[],destination:'',pause:0};
      const journal = city.parcelJournal(tools,city.lots,city.directions,()=>{});
      const blocked = city.parcelJournal(document.createElement('div'),city.lots,()=>[],()=>{});
      check(!blocked.start('a','A',p,0) && blocked.step('a') === -1,'unreachable market');
      check(journal.start('a','A',p,0),'start');
      check(!journal.start('b','B',p,0),'overlapping couriers');
      journal.cancel('a',1);
      check(journal.step('a') === -1 && journal.start('a','A',p,15),'cancel');
      for (const site of ['market','cafe','market']) {
        check(p.destination===site && p.route.length,'route to ' + site);
        for (let i=0;i<p.route.length;i+=2) {
          const u=p.route[i],v=p.route[i+1];
          check(Math.abs(p.x-u)+Math.abs(p.y-v)===8,'broken footpath');
          p.x=u;p.y=v;
        }
        p.route=[];
        journal.depart('a',p,40);
      }
      check(tools.querySelector('.town-parcels summary').textContent.endsWith('· 1'),'receipt');
    });
    const peer = await context.newPage();
    await peer.goto('http://city.test/');
    const write = crystal => peer.evaluate(n => {
      localStorage.setItem('qubit-city.relics.v1.local',
        JSON.stringify({ version: 1, crystal: n, stone: 1, plume: false }));
    }, crystal);
    await write(2);
    await page.waitForFunction(() => !document.querySelector('.town-relics button').hidden);
    await page.evaluate(() => document.querySelector('.town-relics button').click());
    assert.equal(await page.locator('.town-relics button').last().evaluate(b => b.hidden), false);
    await write(3);
    await page.waitForFunction(() => document.querySelector('.town-relics button:last-child').hidden);
    assert.ok((await page.locator('.town-relics summary').innerText()).endsWith('♦ 14'));
    await peer.evaluate(() => localStorage.clear());
    await page.waitForFunction(() => document.querySelector('.town-relics canvas').hidden, null, {timeout:3000});
    await page.evaluate(() => window.pack.dispose());
    await page.evaluate(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw Error('unavailable'); } });
      const tools = document.createElement('aside');
      document.body.append(tools);
      const c = document.querySelector('canvas').getContext('2d');
      let demo = false;
      const scope = () => demo;
      const record = city.fieldGuide(tools, document.querySelector('main'), scope, () => {});
      const pack = city.relics(tools, scope);
      pack.visit({},true,17);
      record({ kind:'fox', x:30, y:30 }, 6, 0, c);
      demo = true;
      pack.sync();
      record({ kind:'owl', x:30, y:30 }, 22, 1, c);
      demo = false;
      pack.sync();
      record({ kind:'otter', x:30, y:30 }, 12, 2, c);
      if (!tools.querySelector('.town-relics summary').textContent.endsWith('♦ 3') ||
          !tools.textContent.includes('06:00') || tools.textContent.includes('22:00') ||
          !tools.textContent.includes('12:00')) throw Error('temporary scope isolation');
      pack.dispose();
    });
    assert.deepEqual(errors,[]);
    console.log('City outings passed in Chromium');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
