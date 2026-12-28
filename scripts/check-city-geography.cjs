const { chromium } = require('playwright-core');
const load = (name) => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const { lanes, lots, network, walking, northRows, benches } = load('harbor');
const { expanded, beachRescue, districtShore, footbridges, resortSides } = load('expansion');
const { marinaSpans, clubDecks, docks, quaySeats } = load('marinaPlan');
const { beachTide, pierX } = load('resortLayout');
const [centre,base,width,height] = expanded.beach;
const sand = Array.from({length:width/2+1},(_,i)=>[centre-width/2+i*2,base-height+beachTide(i*2,width)-5]);
const swimPier = [centre-width/2+pierX,base-height+141,centre-width/2+pierX,base];
const { shuttle, project, hull } = load('yacht');
// One full voyage including both turns, sampled ten times a second.
const { dispatchAt, servicePeriod } = load('dispatch');
const calls = ['fire','depot'].flatMap(id => Array.from({length: servicePeriod[id] * 60}, (_, i) => {
  const { x, y, angle } = dispatchAt(id, i / 60);
  return [id,x,y,angle];
}));
for(let frame=0;frame<servicePeriod.depot*60;frame++){
  const {x,y,angle}=dispatchAt('depot',frame/60,null,true);
  calls.push(['depot',x,y,angle]);
}
for(const relief of [false,true])for(let i=0;i<(relief?70:58)*60;i++){
  const {x,y,angle}=dispatchAt("fire",i/60,{call:"prison",start:0,relief});
  calls.push(["fire",x,y,angle]);
}
const voyage = Array.from({length: 320}, (_, i) =>
  hull.map(([u, v]) => project(shuttle(i / 10), u, v)),
);
const routes = [];
for (let j = -northRows; j < network.h; j++)
  for (let i = 0; i < network.w; i++) if (walking.walkable(i, j)) routes.push([4 * i, 4 * j]);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await b.newPage();
    const errors = await page.evaluate(
      ({ pierAxis, pierEnd, fingers, fingerEnd, channelDeck, waterDecks, terrain, promenadeX, sand, swimPier, marinaSpans, clubDecks, docks, quaySeats, lanes, lots, benches, routes, calls, voyage, beachRescue, districtShore, footbridges, resortSides, ridgeLand, ridgeRiver, creekDecks, creekHalfWidth, fleetSizes, cityWidth, shoreline, river, roads, turningBays, crossings, verticalCrossings, boardwalks, riverBridge }) => {
        const c = document.createElement('canvas').getContext('2d');
        const coast = new Path2D(shoreline),
          stream = new Path2D(river);
        coast.addPath(new Path2D(districtShore));
        const issues = new Map();
        function issue(id, x, y) {
          if (!issues.has(id)) issues.set(id, [Math.round(x), Math.round(y), 0]);
          issues.get(id)[2]++;
        }
        const rescue = document.createElementNS('http://www.w3.org/2000/svg','path');
        rescue.setAttribute('d',beachRescue);
        const length = rescue.getTotalLength();
        for(let i=0;i<=length;i+=.5){
          const {x,y} = rescue.getPointAtLength(i);
          for (let k=0;k<16;k++){
            const u=x+9*Math.cos(k*Math.PI/8), v=y+9*Math.sin(k*Math.PI/8);
            if(!c.isPointInPath(coast,u,v)) issue('rescue curb off shore',u,v);
            // Walking cells straddle the centre by four units. Preserve two more for clearance.
            if(v>=388 && v<=684 && u<promenadeX+6) issue('rescue curb on promenade',u,v);
          }
        }
        for (const [site,x,y,angle] of calls) {
          for (const u of [-12, 12]) for (const v of [-4.25, 4.25]) {
            const a = x + u * Math.cos(angle) - v * Math.sin(angle);
            const b = y + u * Math.sin(angle) + v * Math.cos(angle);
            if (!c.isPointInPath(coast, a, b)) issue(site + ' vehicle off land', a, b);
            for (const [id, [cx, cy, w, h]] of Object.entries(lots))
              if (id !== site && id !== 'port' && Math.abs(2*a - cx) < w/2 && 2*b > cy-h && 2*b < cy)
                issue(site + ' vehicle in ' + id, a, b);
          }
        }
        for (const frame of voyage) {
          for (const [x, y] of frame) {
            if (c.isPointInPath(coast, x, y)) issue('yacht over shore', x, y);
            for (const [a, b, u, v] of boardwalks)
              if (x >= Math.min(a, u) - 8 && x <= Math.max(a, u) + 8 &&
                  y >= Math.min(b, v) - 8 && y <= Math.max(b, v) + 8)
                issue('yacht over pier', x, y);
          }
        }
        const creek = new Path2D(ridgeRiver);
        const islands=[coast,new Path2D(ridgeLand),...terrain.map(d=>new Path2D(d))];
        const onLand=(x,y)=>islands.some(mask=>c.isPointInPath(mask,x,y));
        // Only these two activity canvases deliberately straddle water.
        for (const [id, [x, y, w, h]] of Object.entries(lots)) {
          if (id === 'marina' || id === 'beach') continue;
          for (let u = (x - w / 2) / 2; u <= (x + w / 2) / 2; u += 2)
            for (const v of [(y - h) / 2, y / 2])
              if (!onLand(u,v)) issue(id + ' off land', u, v);
        }
        const paths = [...roads, ...turningBays, ...lanes.slice(fleetSizes.length)];
        // Compare asphalt on either side of one another, including folds of the
        // same curve. Shared nodes intersect at an angle. Parallel runs must not.
        const samples = [];
        for (const [id, d] of roads.entries()) {
          for (const segment of d.split('M').filter(Boolean)) {
            const edge = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            edge.setAttribute('d', 'M' + segment);
            const length = edge.getTotalLength();
            for (let u = 0; u < length - 1; u += 2) {
              const { x, y } = edge.getPointAtLength(u);
              const b = edge.getPointAtLength(u + 1);
              for (const p of samples) {
                if (p.edge === edge && u - p.u < 32) continue;
                if (Math.abs(x - p.x) > 22 || Math.abs(y - p.y) > 22) continue;
                const dx = b.x - x,
                  dy = b.y - y,
                  rx = p.x - x,
                  ry = p.y - y;
                if (Math.abs(dx * p.dx + dy * p.dy) < 0.94) continue;
                if (Math.abs(rx * dx + ry * dy) > 1.1) continue;
                if (
                  Math.hypot(rx, ry) < 22 &&
                  !(p.edge !== edge && Math.hypot(rx, ry) < 1.2 && (u === 0 || p.u === 0))
                )
                  issue('parallel asphalt ' + p.id + ' / ' + id, x, y);
              }
              samples.push({ x, y, id, edge, u, dx: b.x - x, dy: b.y - y });
            }
          }
        }
        const surface = new Path2D(roads.join(' '));
        c.lineWidth = 22;
        for (const [x, y] of crossings)
          for (let j = -10; j <= 10; j++)
            if (!c.isPointInStroke(surface, x, y + j)) issue('crossing outside asphalt', x, y);
        for (const [x, y] of verticalCrossings)
          for (let j = -10; j <= 10; j++)
            if (!c.isPointInStroke(surface, x + j, y)) issue('vertical crossing outside asphalt', x, y);
        // Moving vehicles use the actual driving lines in check-city-traffic.
        c.lineWidth = 31;
        for (const [x, y] of benches)
          if (c.isPointInStroke(surface, x / 2, y / 2)) issue('bench in road', x / 2, y / 2);
        for (const [i, d] of paths.entries()) {
          const path = new Path2D(d);
          c.lineWidth = i >= roads.length + turningBays.length ? 12 : i === 4 ? 40 : 32;
          for (const [id, [x, y, w, h]] of Object.entries(lots)) {
            for (let a = (x - w / 2) / 2; a <= (x + w / 2) / 2; a += 2)
              for (let v = (y - h) / 2; v < y / 2; v += 2)
                if (c.isPointInStroke(path, a, v)) issue(i + ' hits ' + id, a, v);
          }
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          line.setAttribute('d', d);
          c.lineWidth = 24;
          for (let k = 0; k < line.getTotalLength(); k += 2) {
            const { x, y } = line.getPointAtLength(k);
            if (x < 0 || x >= cityWidth) continue;
            if (!c.isPointInPath(coast, x, y)) issue(i + ' sea', x, y);
            if (
              c.isPointInStroke(stream, x, y) &&
              !(i === 4 && y === riverBridge[1] && x >= riverBridge[0] && x <= riverBridge[2])
            )
              issue(i + ' river', x, y);
          }
        }
        c.lineWidth = 24;
        // Use the physical deck footprints, independent of walk routes.
        // An inlet path alone omits the tea garden and every bridge span.
        const marina = new Path2D();
        marina.rect(pierAxis-16,1198,32,pierEnd-17-1198);
        marina.rect(pierAxis-50,pierEnd-30,100,46);
        for(const {left,right} of fingers) marina.rect(left,1224,right-left,fingerEnd-1224);
        for (const {left,right} of marinaSpans) marina.rect(left,174,right-left,143);
        for (const {piers,end} of docks) for (const x of piers)
          marina.rect(x-8,174,16,end-174);
        for (const {x,face,aisle} of clubDecks) marina.rect(x-aisle-5,175,2*aisle+10,face+19-175);
        for (const [x,y] of quaySeats) marina.rect(x-33,y-15,66,340-y);
        marina.rect(3500-9,173,18,48);
        marina.moveTo(3608,227);
        marina.ellipse(3512,227,96,23,0,0,Math.PI*2);
        const beach = new Path2D();
        beach.moveTo(sand[0][0],swimPier[1]);
        for(const [x,y] of sand) beach.lineTo(x,y);
        beach.lineTo(sand.at(-1)[0],swimPier[1]);
        beach.closePath();
        const decks = [
          ...waterDecks, swimPier,
          ...boardwalks,
          ...footbridges.map(([start,end,y])=>[start,y,end,y]),
          ...resortSides.map(([x,start])=>[x,start,x,1080]),
          [3008,1080,4144,1080],
        ];
        for (const [x, y] of routes) {
          if (y < 0) {
            const crossing=x>=channelDeck.west && x<=channelDeck.east && Math.abs(y-channelDeck.y)<=4;
            if (!crossing && !onLand(x,y)) issue('trail over sea', x, y);
            if (c.isPointInStroke(creek, x, y) && !creekDecks.some(deck=>{
              const along=deck.vertical?y-deck.y:x-deck.x;
              const across=deck.vertical?x-deck.x:y-deck.y;
              return along>=0 && along<=deck.length && Math.abs(across)<creekHalfWidth-2;
            }))
              issue('trail off bridge', x, y);
            continue;
          }
          const deck = c.isPointInPath(marina,x,y) || decks.some(
            ([a, b, u, v]) =>
              x >= Math.min(a, u) - 5 &&
              x <= Math.max(a, u) + 5 &&
              y >= Math.min(b, v) - 5 &&
              y <= Math.max(b, v) + 5,
          );
          if (!deck && !c.isPointInPath(beach,x,y) && !onLand(x,y)) issue('walk over sea', x, y);
          if (!deck && c.isPointInStroke(stream, x, y)) issue('walk over river', x, y);
        }
        c.lineWidth = 22;
        const traffic = new Path2D([...roads, ...turningBays].join(" "));
        for (const [x, y] of routes) {
          if (!c.isPointInStroke(traffic, x, y)) continue;
          if (crossings.some(([a,b]) => a === x && Math.abs(b-y) <= 14)) continue;
          if (verticalCrossings.some(([a,b]) => b === y && Math.abs(a-x) <= 14)) continue;
          issue("unmarked crossing", x, y);
        }
        return Object.fromEntries(issues);
      },
      { terrain:[load('summitPlan').summitShore,...load('mainland').landJoins,...load('reservePlan').deltaShore,...load('soundPlan').headlands],
        pierAxis:load('southBeachPlan').pierAxis, pierEnd:load('southBeachPlan').pierEnd,
        fingers:load('soundPlan').fingers, fingerEnd:load('soundPlan').fingerEnd,
        channelDeck:load('expansion').channelDeck,
        waterDecks:[...load('reservePlan').tideBridges,...load('soundPlan').harborDecks],
        promenadeX:load('expansion').promenadeX, sand, swimPier, marinaSpans, clubDecks, docks, quaySeats, lanes, lots: require('./city-footprints.cjs'), benches, routes, calls, voyage, beachRescue, districtShore, footbridges, resortSides, creekDecks:load('creek').creekDecks, creekHalfWidth:load('creek').creekHalfWidth, ridgeLand: load('headlands').ridgeLand, ridgeRiver: load('headlands').ridgeRiver, ...JSON.parse(JSON.stringify(load('geography'))) },
    );
    console.log(
      lanes.length - load('geography').fleetSizes.length + load('geography').roads.length + load('geography').turningBays.length,
      'paths,',
      routes.length,
      'walking cells,',
      Object.keys(lots).length,
      'sites,', Object.keys(require('./city-footprints.cjs')).length, 'footprints',
      errors,
    );
    if (Object.keys(errors).length) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
