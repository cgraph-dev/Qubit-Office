import { paintCycleways } from './cycleways';
import { paintCircle, terminalCircle } from './precinctCircle';
import { paintSurface, streetSurface } from './sidewalks';
import { bridges, docks, jetty, waterFeatures } from './gardenWater';
import { enamel } from './facadeGlass';
import { asphalt, sidewalkStone } from './streetMaterials';
import { silhouette } from '../../art/town/silhouette';
import { streetProp } from './streetProps';
import { roadVehicle } from './vehicles';
import {basin,fountainLayer} from './fountain';
import { resort, resortLights } from './resort';
import { groundFinish, groundTransition } from '../../art/town/surfaces';
import { tools } from '../../world/render/drawingTools';
import { bed, seat, turf } from '../../art/town/horticulture';
import { ledge, gable, cupola } from '../../art/town/roofForms';
import { causeways, terminalGate, rescueWalk, resortCrossings, shuttleCrossings, terminalApron, campusCrossings, beachRescue, footbridges, resortSides, districtShore, avenues, estate, expanded, airportLink, terminalParking, shuttleRoad } from './expansion';
import type { StreetLayer } from './frontage';
import { ruinCourt } from './ruinCourt';
import { memorialGarden } from './sanctuary';

type C = CanvasRenderingContext2D;

// A walled fountain court and a separate timber picnic deck at the aviary.
function zooCourts(c:C){
  const {box}=tools(c);
  c.fillStyle=groundFinish(c,'grove');
  c.fillRect(2958,404,138,88);
  for(const [inset,color] of [[0,'#2d4342'],[2,'#d7a051'],[3,'#467769']] as const){
    c.strokeStyle=color;c.lineWidth=inset===0?2:1;
    c.strokeRect(2958+inset,404+inset,138-2*inset,88-2*inset);
  }
  for(const x of [2965,3089])for(const y of [411,485])enamel(c,'grove',x,y);
  for(const x of [2964,3060]){
    seat(c,x+15,454);
    for(const y of [424,484])bed(c,x,y,30,2);
  }
  basin(c,3027,448);
  c.fillStyle=groundFinish(c,'hearth');
  c.fillRect(3072,630,126,42);
  for(const v of [630,670]){
    box(3072,v,126,2,'#644044');
    box(3072,v,126,.6,'#ffe2a1');
  }
  for(const x of [3080,3120,3160]){
    box(x,644,28,14,'#573a44');
    for(let j=0;j<4;j++)box(x+1,645+3*j,26,2.5,'#e3a362');
    for(const y of [638,661]){
      box(x+1,y,26,5,'#4c3341');box(x+2,y,24,3,'#c47942');box(x+2,y,24,.8,'#ffcb71');
    }
    for(let i=0;i<4;i++)box(x+10,645+i*3,8,3,i%2?'#ffebc5':'#bc4450');
    for(const u of [x+5,x+22]){
      tools(c).oval(u,650,3,2,'#f8eaca');tools(c).oval(u,650,2,1.3,'#629088');
    }
  }
}
export function districtGround(layers: StreetLayer[]) {
  layers.push(fountainLayer(3027,448), ...resortLights(), ...waterFeatures());
  // Bake just the shrine and its paths. The coast and boulevards stay vector.
  const tile = document.createElement('canvas');
  tile.width = estate[2] * 3;
  tile.height = estate[3] * 3;
  const g = tile.getContext('2d')!;
  g.scale(3, 3);
  g.translate(-estate[0], -estate[1]);
  layers.push(memorialGarden(g), ruinCourt(g, 2748, 672));
  layers.push({
    y: 704,
    paint(c, t, _doors, night) {
      const m = c.getTransform();
      if (4500 * m.a + m.e > c.canvas.width) return;
      c.save();
      c.scale(2, 2);
      districtLife(c, t, night ?? 0);
      c.restore();
    },
  });
  const shore = new Path2D(districtShore);
  const walks = new Path2D();
  for (const [x, y, ...rest] of avenues) {
    // The bridge apron stops at the sidewalk. A round cap centred on
    // the crossing at 148 previously covered the expressway's north lane.
    walks.moveTo(x === 2260 && y === 556 ? 2302 : x, x === 2260 && y === 148 ? 132 : y);
    for (let i = 0; i < rest.length; i += 2) walks.lineTo(rest[i], rest[i + 1]);
  }
  // Construct once in local coordinates, outside the per-tile paint callback.
  const parkingRows = [92,156,216,280];
  const approach = streetSurface(1880,704,ctx=>{
    ctx.translate(-2280,0);
    // The parallel shuttle tracks are 20 units apart. Unite their inner
    // edges before tracing the curb, including the two U-turns.
    ctx.lineWidth=20;
    ctx.stroke(new Path2D('M2308 98H2487Q2510 98 2510 121V340Q2510 368 2538 368H4055'));
    ctx.lineWidth=16;
    ctx.stroke(new Path2D(shuttleRoad));
    ctx.stroke(new Path2D('M2268 98H2312'));
    ctx.stroke(new Path2D(terminalParking));
    // Include each parking apron in the union so the curb follows the
    // perimeter instead of sealing off the turning aisle.
    for(const y of parkingRows) ctx.fillRect(4036,y-9,51,54);
    ctx.beginPath();
    ctx.arc(terminalCircle.x,terminalCircle.y,22,0,2*Math.PI);
    ctx.fill();
    ctx.lineWidth=terminalApron.radius*2;
    ctx.stroke(new Path2D(`M${terminalApron.left} 368H${terminalApron.right}`));
    ctx.lineWidth=12;
    ctx.stroke(new Path2D(airportLink));
    ctx.lineWidth=14;
    ctx.stroke(new Path2D(beachRescue));
    ctx.beginPath();
    ctx.ellipse(4120,655,13,16,0,0,2*Math.PI);
    ctx.fill();
  },4);
  const airportRoads = new Path2D();
  airportRoads.addPath(approach,new DOMMatrix().translate(2280,0));
  return (c: C) => {
    const m = c.getTransform();
    if (2250 * m.a + m.e > c.canvas.width) return;
    const { box, oval, stroke } = tools(c);
    c.lineJoin = c.lineCap = 'round';
    for (const [w, color] of [
      [24, '#96fcdf50'],
      [13, '#fff3c4'],
      [9, '#876651'],
      [6, '#edc589'],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke(shore);
    }
    c.fillStyle = groundFinish(c,'grass');
    c.fill(shore);
    c.save();
    c.globalAlpha = .3;
    c.fillStyle = groundTransition(c, 'meadow', 'sand', 23);
    c.fill(shore);
    c.restore();
    c.save();
    c.clip(shore);
    turf(c, 2456, -278, 1700, 1338);
    c.restore();
    box(...estate, '#353047');
    c.fillStyle=groundFinish(c,'grass');
    c.fillRect(2499,399,442,294);
    box(2499,399,442,294,'#37305d76');
    turf(c, 2499, 399, 442, 294);
    // Yew cloisters, rose walks and moon pools around the central sanctuary.
    for (const x of [2506, 2810]) {
      const w = x === 2506 ? 104 : 122;
      for (const y of [416, 562]) {
        const u = x + w / 2;
        for (const [d, color] of [
          [0, '#38324b'],
          [2, '#b49777'],
          [4, '#335548'],
        ] as const)
          box(x + d, y + d, w - 2 * d, 114 - 2 * d, color);
        c.fillStyle=groundFinish(c,'crystal');
        c.fillRect(u-26,y+5,52,104);
        for(const d of [-1,1]){
          box(u+d*26,y+5,1,104,'#d8ae6e');
          for(const v of [y+8,y+106])enamel(c,'crystal',u+d*26,v);
        }
        for (let i = 0; i < 4; i++) {
          bed(c, x + 8, y + 18 + i * 27, 18, 2);
          bed(c, x + w - 26, y + 18 + i * 27, 18, 2);
        }
        for (const v of [y + 24, y + 87]) {
          // East entrances run north/south. Leave a dry approach to each bench.
          if (x === 2810 && (y === 416 ? v < 462 : v > 612)) continue;
          // Distinct landmarks for each side of the cloister.
          if(x===2810){
            c.save();c.translate(u,v);
            if(y===416){
              // Bell pavilion
              for(const dx of [-16,12])box(dx,-10,4,27,'#803743');
              gable(c,-23,-25,46,16,'#566285','#26324e','#be7752','#ffcf81');
              for(const d of [-16,12]){
                box(d+1,-8,1,24,'#ed9150');box(d-1,12,6,3,'#e1ae6e');
              }
              silhouette(c,'M-2 -8H2V-5Q9 -5 9 5L12 9H-12L-9 5Q-9 -5 -2 -5Z','#c39552','#302639');
              box(-7,1,3,6,'#ffd991');oval(0,10,3,2,'#432d36');
              box(-21,17,42,3,'#b59279');
            }else{
              // Stone labyrinth
              for(let i=0;i<4;i++){
                const w=24-i*5;
                box(-w,-w*.7,w*2,w*1.4,'#c7ab8c');
                box(-w+2,-w*.7+2,w*2-4,w*1.4-4,'#382f4a');
                box(i%2?-6:2,-w*.7,4,3,'#382f4a');
              }
              oval(0,0,3,3,'#ffb161');
            }
            c.restore();continue;
          }
          if(y===562){
            if(v===586){
              // Sun dial
              oval(u,v,21,15,'#342c43');oval(u,v-2,19,13,'#c8af7c');
              for(let i=0;i<12;i++)oval(u+15*Math.cos(i*Math.PI/6),v-2+10*Math.sin(i*Math.PI/6),1,1,'#62413f');
              c.save();c.translate(u,v);silhouette(c,'M-9 0L3 -15L3 1Z','#485576','#f4e3a8');c.restore();
            }else{
              for(const dx of [-15,0,15]){
                const h=dx?18:32;
                box(u+dx-5,v+14-h,10,h,'#353047');box(u+dx-4,v+15-h,5,h-2,'#84799b');
                box(u+dx-6,v+14-h,12,2,'#e1ba7b');box(u+dx-2,v+20-h,4,4,'#ffdb85');
              }
            }
            continue;
          }
          if(v===440){
            for(const dx of [-10,10]){
              const pine=streetProp('pine',u+dx,v);
              c.drawImage(pine.canvas,u+dx-11,v-20,22,36);
            }
            continue;
          }
          oval(u, v, 23, 17, '#251f37');
          oval(u, v - 2, 22, 16, '#c29d6c');
          oval(u, v - 2, 20, 14, '#566187');
          oval(u, v - 4, 17, 11, '#648d99');
          for (let i = 0; i < 6; i++)
            oval(u + Math.cos(i) * 12, v - 3 + Math.sin(i) * 7, 2, 1.5, i % 2 ? '#fbabce' : '#a2bf67');
        }
      }
      for (let j = 0; j < 6; j++) bed(c, x + j * (w / 6), 548, 15, 2);
    }

    // Ground under the zoo annex and the school's entrance square.

    turf(c, 2952, 420, 148, 300);
    zooCourts(c);
    c.fillStyle=groundFinish(c,'civic');
    c.fillRect(3368,398,96,130);
    for (let j = 0; j < 6; j++) box(3369, 393 + j * 22, 94, 1, '#b99c82');
    for (const u of [3370, 3436]) bed(c, u, 522, 26, 0);
    c.fillStyle=groundFinish(c,'civic');
    c.fillRect(3368,522,98,154);
    for(const x of [3370,3461])box(x,526,1.4,148,'#ad774a');
    // A spectator court between the school gyms and the swimming hall.
    c.fillStyle=groundFinish(c,'civic');
    c.fillRect(3664,398,184,124);
    for(const x of [3674,3832])for(const y of [431,501]) {
      const tree=streetProp('tree',x,y);
      c.drawImage(tree.canvas,x-tree.ax,y-tree.ay,tree.width,tree.height);
    }
    for(const y of [446,492]){
      for(const x of [3728,3784])seat(c,x,y,'coast');
    }
    for(const x of [3720,3748,3776]) {
      ledge(c,x,463,24,12,'#386685','#fbd689');
      box(x+1,465,22,7,'#533848');
      box(x+2,466,20,2,'#efa65a');
    }
    // The parking aisle joins the terminal loop on its north side.
    // The four foot exits are all on the opposite side of the stalls.
    const pavement = asphalt(c);
    // Paired butterfly beds beside the zoo exit, between the two through paths.
    for(const x of [3248,3304]){
      box(x,630,44,20,'#34563e');
      box(x+1,631,42,18,'#8faa50');
      bed(c,x+3,646,38,x===3248?2:1);
    }
    // A single, staggered paving bond continues through every district.
    c.save();
    c.clip(shore);
    c.lineJoin=c.lineCap='round';
    for(const [w,color] of [[31,'#ac977c'],[29,sidewalkStone(c)]] as const) {
      c.strokeStyle=color;
      c.lineWidth=w;
      c.stroke(walks);
    }
    c.restore();
    // Carry the footways all the way to the kerb on both sides.
    c.save();c.clip(shore);
    c.fillStyle=sidewalkStone(c);
    c.fillRect(2516,326,1520,70);
    c.fillRect(2516,137,1520,37);
    c.fillRect(2478,150,55,238);
    c.restore();
    for (const [start,end,level] of footbridges) {
      c.save();
      c.translate(0, level - 148);
      for (let x = start; x < end; x += 4) {
        box(x, 139, 3.8, 18, '#af6441');
        box(x, 139, 1, 18, '#f6b972');
        if ((x - start) % 24 === 0)
          for (const y of level === 132 ? [157] : [139, 157]) {
            box(x - 2, y - 6, 4, 8, '#412f41');
            oval(x, y - 6, 3, 2, '#ffdf87');
          }
      }
      c.restore();
    }
    // The forecourt ends at the north curb. Paint it before the road so
    // the terminal cannot cover the carriageway or the stop lines.
    const [gate, apron, span]=expanded.airport;
    c.fillStyle=groundFinish(c,'transit');
    c.fillRect(gate-span/2,apron,span,10);
    for(const d of [-1,1]){
      const start=d<0?gate-span/2:gate+12;
      box(start,apron+4,span/2-12,1.5,'#ffde82');
      for(let x=start;x<start+span/2-12;x+=8)box(x,apron+4,.8,1.5,'#835650');
    }
    c.save();
    c.beginPath();
    c.rect(2280,0,1880,704);
    c.clip();
    paintCycleways(c,true);
    paintSurface(c,airportRoads,pavement,true);
    c.restore();
    for(const [i,y] of parkingRows.entries()){
      // Two full-size bays on the south side. Keep a continuous turning
      // aisle and a separate strip for the foot exit at the east edge.
      for(let j=0;j<=2;j++)box(4048+j*18,y+10,1,33,'#feebbc');
      for(let j=0;j<2;j++){
        box(4052+j*18,y+41,10,2,'#e5af54');
        if(i===j)continue;
        c.save();
        c.translate(4057+j*18,y+30);
        roadVehicle(c,[1,2,4,0][(i+j)%4],Math.PI/2,0,false,true);
        c.restore();
      }
      for(let j=0;j<5;j++)box(4069,y-6+2.6*j,7,1.3,'#ffecbb');
    }
    // Reserve the entire crossing and turning envelope before painting any
    // centre lines. The parking spur used to be hidden under the road fill.

    paintCircle(c,terminalCircle);

    c.save();
    // One divider between opposed lanes. Leave both turning heads,
    // crossings, and T junctions unmarked. Never use overlapping even-odd
    // cutouts here, as their intersection would restore the paint.
    c.lineCap='butt';
    c.setLineDash([6,5]);
    stroke('M4076 358H4090 M4118 380V620',.8,'#fff0bb');
    stroke('M2320 98H2486Q2510 98 2510 122V132 M2510 340Q2510 368 2536 368',.9,'#ffe9b7');
    stroke(`M2510 ${shuttleCrossings[0]+12}V${shuttleCrossings[1]-12}`,.9,'#ffe9b7');
    function divider(left:number,right:number,y:number,gaps:number[]){
      let start=left;
      for(const end of [...gaps.map(x=>x-12),right]){
        const count=Math.floor((end-start+5)/11);
        if(count>0){
          const inset=(end-start-(count*11-5))/2;
          stroke('M'+(start+inset)+' '+y+'H'+(end-inset),.9,'#ffe9b7');
        }
        start=end+24;
      }
    }
    divider(2536,terminalCircle.x-26,368,campusCrossings.filter(x=>x<terminalCircle.x));
    divider(terminalCircle.x+26,4030,368,[...campusCrossings.filter(x=>x>terminalCircle.x),3712].sort((a,b)=>a-b));
    divider(2530,4026,144,[...causeways,terminalGate].sort((a,b)=>a-b));
    for(const x of causeways) stroke('M'+x+' 176V316',.8,'#fff0bb');
    stroke('M4036 344V157 M4036 132V86 Q4036 64 4058 64H4068Q4080 64 4080 78V87',.8,'#ffe8b3');
    c.setLineDash([]);
    for(const x of causeways){
      for(const y of [177,318])box(x-5,y,4.5,1,'#fff0cc');
    }
    for(const x of campusCrossings)for(const d of [-1,1])
      box(x+d*10-.5,d>0?351:369,1,16,'#fff0cc');
    c.restore();
    for(const x of [rescueWalk-10,rescueWalk+10])box(x,352,1,12,'#ffc866');
    for(let y=385;y<618;y+=12) {
      box(4112,y,1,5,'#ffde8c');
      box(4123,y,1,5,'#ffde8c');
    }
    box(4115,653,10,4,'#ffe9d0');
    box(4118,650,4,10,'#ffe9d0');
    // Break the raised kerb at each driveway. Stop lines stay outside
    // the turning envelope of the scheduled bus.
    box(2286,99,1,7,'#fff0c4');

    box(4037,345,7,1,'#fff0c4');
    for(const y of shuttleCrossings)for(const side of [-1,1]){
      box(2501+side*9,y-side*10,16,1,'#fff2cd');
      box(2509+side*20,y-7,2,14,'#efb651');
    }
    for(const [left,right] of [[2570,2770],[2840,3240],[3328,3670],[3760,3970]]){
      for(let x=left;x<right;x+=38){
        const {canvas,width,height,ax,ay}=streetProp('tree',x,316);
        c.drawImage(canvas,x-ax*.68,316-ay*.68,width*.68,height*.68);
        if(x+22<right && Math.abs(x+11-3500)>20 &&
           !docks.some(([start,count])=>Array.from({length:count},(_,i)=>start+36*i).some(u=>Math.abs(u-x-11)<19)))
          bed(c,x,183,22,x%3);
      }
    }
    // The moving hulls share these pier positions with the dry deck.
    for(const [x,count] of docks)for(let j=0;j<count;j++){
      const u=x+j*36;
      jetty(c,u,174,248,10);
      if(j%3===2){
        box(u-9,233,18,14,'#482f39');
        box(u-8,234,16,12,'#d39352');
        enamel(c,'coast',u,240);
      }
    }
    // A terraced island on the east approach, reached from the north walk.
    oval(3500,250,104,40,'#34586a');
    oval(3500,247,103,39,'#e6be83');
    oval(3500,246,97,36,'#74a259');
    for(const x of [3428,3456,3544,3572]){
      const {canvas,width,height,ax,ay}=streetProp('tree',x,256);
      c.drawImage(canvas,x-ax,256-ay,width,height);
    }
    jetty(c,3500,173,227,14);
    c.fillStyle=groundFinish(c,'hearth');c.fillRect(3468,230,64,40);
    bed(c,3469,278,22,2);bed(c,3509,278,22,1);
    gable(c,3469,225,62,22,'#347684','#263955','#b25f46','#fdce7a');
    cupola(c,3500,227,16,10,'#8bd7c9','#387d7b','#254358','#ffcf71');
    for(const u of [3484,3508])seat(c,u,260,'coast');
    for(const u of [3476,3524])enamel(c,'coast',u,246);
    for(const x of [3478,3520])box(x,247,3,14,'#713944');
    box(3474,261,52,3,'#fcd391');
    for(const {x,y,horizontalBars,bands,width,spacing:step} of resortCrossings){
      // Snap the narrowest stripes to whole units to retain asphalt gaps at map scale.
      const thickness = step === 2 ? 1 : step*.55;
      for(let i=0;i<bands;i++){
        const d=(i-(bands-1)/2)*step-(step===2 ? 0 : thickness/2);
        if(horizontalBars)box(x-width/2,y+d,width,thickness,'#fff2cd');
        else box(x+d,y-width/2,thickness,width,'#fff2cd');
      }
    }
    for(const x of campusCrossings)
      for(const y of [345,386])box(x-7,y,14,2,'#f1bb59');
    resort(c);
    // Planked deck around the swim zone, open at both shore approaches.
    for (const [x,start] of resortSides) {
      for (let y = start; y < 1072; y += 4) {
        box(x - 9, y, 18, 4, '#744536');
        box(x - 8, y, 16, 3.4, '#d39055');
      }
    }
    for (let x = 3000; x < 4152; x += 4) {
      box(x, 1072, 4, 17, '#704734');
      box(x, 1073, 3.5, 15, '#cf854c');
      box(x, 1073, .7, 15, '#fed28b');
      if ((x - 3000) % 32 === 0) {
        box(x, 1084, 4, 7, '#492f39');
        box(x, 1084, 4, 2, '#fce8b9');
      }
    }
    // Each bus platform stays on the pedestrian side of the loop.
    for(const x of [2560,2856,3228,3320,3432,3572,3916]){
      c.fillStyle=groundFinish(c,'transit');
      c.fillRect(x-16,x===2856?394:391,32,5);
      for(let j=-12;j<=12;j+=3)box(x+j,x===2856?396:393,1.8,1.5,'#ffcb71');
    }
    // Sheltered courts around a shared pedestrian square. Keep the centre
    // and all four through routes free, including the reserved west seat.
    for(const x of [3389,3440]){
      for(const y of [564,636,672]){
        box(x-17,y-14,34,16,'#3f664d');
        box(x-16,y-13,32,14,'#87a75d');
        bed(c,x-14,y,28,x===3389?2:1);
      }
    }
    for(const x of [3376,3452]){
      box(x-1,586,2,12,'#423447');
      box(x-3,582,6,6,'#382741');
      box(x-2,583,4,4,'#ffdc84');
      ledge(c,x-4,582,8,2,'#326262','#ffca72');
    }
    c.drawImage(tile, ...estate);
  };
}

// A reed lake and a continuous walking circuit reuse the old airstrip.
export function lake(c: C) {
  const { oval, stroke } = tools(c);
  const shore =
    'M1450 39 Q1510 13 1580 40 T1740 39 Q1780 18 1850 39 T2040 32 Q2096 33 2052 74 Q2014 112 1920 84 T1756 91 Q1688 111 1640 82 Q1608 63 1548 86 Q1452 118 1423 78 Q1405 54 1450 39Z';
  for (const [w, color] of [
    [37, '#567849'],
    [34, '#f9d597'],
    [21, '#88b360'],
    [8, '#558052'],
    [5, '#fff0bb'],
  ] as const)
    stroke(shore, w, color);
  const depth=c.createLinearGradient(0,20,0,103);
  depth.addColorStop(0,'#88dfbf');depth.addColorStop(.4,'#248f9c');
  depth.addColorStop(.67,'#277c92');depth.addColorStop(1,'#70d6b9');
  c.fillStyle=depth;
  c.fill(new Path2D(shore));
  stroke(shore, 2, '#acede0');
  for (let i = 0; i < 38; i++) {
    const x = 1448 + i * 15,
      v = 60 + Math.sin(i * 1.72) * 8;
    oval(x, v, 5, 0.65, '#d4f7dd');
    if (i % 5 === 0) {
      oval(x, v, 8, 4, '#37777a');
      oval(x, v - 1, 7, 3, '#87b151');
      oval(x, v - 3, 2, 2, '#ffc3cd');
    }
  }
  for(const x of bridges){
    jetty(c,x,18,134,15);
    for(const v of [26,108]){
      c.fillStyle=groundFinish(c,'hearth');c.fillRect(x-11,v-5,22,10);
      enamel(c,'coast',x,v);
    }
  }
}

export function districtLife(c: C, t: number, night: number) {
  const { box, oval } = tools(c);
  for (const [x, y] of [
    [2544, 472],
    [2544, 612],
    [2868, 468],
    [2868, 612],
  ]) {
    for (let i = 0; i < 8; i++) {
      const u = x + Math.sin(i * 4 + t * 0.6) * 26,
        v = y + Math.cos(i * 3 + t) * 28;
      oval(u, v, 3, 3, '#a4ffdc33');
      oval(u, v, 0.8, 0.8, i % 2 ? '#e7ffd1' : '#c6fbff');
    }
  }
  for(let i=0;i<9;i++){
    const x=3268+(i%2)*54+17*Math.sin(t*.8+i*12);
    const y=633+7*Math.cos(t*1.35+i*2.7);
    for(const d of [-1,1]){
      const wing=.5+1.4*Math.abs(Math.sin(t*7+i));
      oval(x+d*wing,y,wing,1.8,i%2?'#ffbf45':'#8d70e3');
      oval(x+d*wing,y-.6,.6,.7,'#fff6d8');
    }
    box(x-.4,y-1,.8,3,'#402443');
  }
  // Taxiing baggage carts pause at the loading bays and reverse.
  for (const x of [2630, 3790]) {
    const phase = t * 0.32 + x;
    const u = x + 54 * (1 + Math.sin(phase));
    const sign = Math.cos(phase) > 0 ? 1 : -1;
    c.save();
    c.translate(u, 132);
    c.scale(sign, 1);
    for (let i = 0; i < 3; i++) {
      const a = -13 * i;
      box(a - 7, 0, 14, 2, '#22263c');
      box(a - 6, -6, 11, 6, '#424865');
      box(a - 5, -5, 9, 4, i ? '#c37841' : '#ffb753');
      if (!i) {
        box(a - 3, -9, 6, 6, '#2c415f');
        box(a - 2, -8, 4, 4, '#85dbed');
      }
      for (const d of [-4, 3]) oval(a + d, 1, 1.6, 1.6, '#212238');
    }
    c.restore();
  }
  for (const [start,end,y] of footbridges)
    for (let x = start; x < end; x += 24) {
      oval(x, y === 132 ? y + 3 : y - 15, 2, 2, '#ffec9d');
      if (night > 0.1) oval(x, y === 132 ? y + 3 : y - 15, 8, 8, '#ffdc7355');
    }
}
