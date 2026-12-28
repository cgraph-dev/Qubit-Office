// Flood natural terrain only, without piers, bridges, roads or building sprites.
const launch = require('./city-browser.cjs');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');

(async () => {
  const { outputFiles } = buildSync({
    stdin: {
      resolveDir: __dirname + '/../client/src/ui/town',
      contents: `
        import { shoreline,river } from './geography';
        import { ridgeLand,ridgeRiver } from './headlands';
        import { districtShore } from './expansion';
        import { summitShore,summitLake,meltwater } from './summitPlan';
        import { landJoins } from './mainland';
        import { deltaShore,lagoons,alpineLake,alpineRiver } from './reservePlan';
        import { headlands } from './soundPlan';
        import { seaWalk,lakeHomes,stadiumCentre,lakeOutline } from './stadiumPlan';
        import { terminalGate,terminalY } from './terminalPlan';
        export { seaWalk,lakeHomes };
        export const terrain=[shoreline,ridgeLand,districtShore,summitShore,...landJoins,...deltaShore,...headlands];
        export const lakes=[...lagoons,alpineLake,summitLake,lakeOutline];
        export const streams=[river,ridgeRiver,meltwater,alpineRiver];
        export const gates={airport:[terminalGate,terminalY],stadium:[stadiumCentre.x,stadiumCentre.y],
          summit:[1124,-1380],village:[400,-722],lagoon:[240,1260],farm:[1080,1452],
          estate:[2016,900],garden:[2744,976],club:[3104,1332],beacon:[4032,1464],beach:[5520,1200]};
      `,
    },
    bundle:true, globalName:'chart',write:false,
  });
  const browser=await launch();
  try {
    const page=await browser.newPage();
    await page.addScriptTag({content:outputFiles[0].text});
    const disconnected=await page.evaluate(()=>{
      const canvas=document.createElement('canvas');
      const w=canvas.width=1750,h=canvas.height=1040;
      const c=canvas.getContext('2d');
      c.scale(.25,.25);
      c.translate(200,2320);
      for(const path of chart.terrain)c.fill(new Path2D(path));
      c.globalCompositeOperation='destination-out';
      for(const path of chart.lakes)c.fill(new Path2D(path));
      c.lineWidth=28;
      for(const path of chart.streams)c.stroke(new Path2D(path));
      const pixels=c.getImageData(0,0,w,h).data;
      const at=(x,y)=>Math.floor((x+200)/4)+Math.floor((y+2320)/4)*w;
      const seen=new Uint8Array(w*h),queue=[at(1080,348)];
      for(const cell of queue){
        for(const next of [cell-1,cell+1,cell-w,cell+w]){
          if(!seen[next] && pixels[next*4+3]>245){
            seen[next]=1;
            queue.push(next);
          }
        }
      }
      for(const {x,y} of chart.lakeHomes)if(!seen[at(x,y)])return ['door',x,y];
      const walk=chart.seaWalk;
      for(let i=2;i<walk.length;i+=2){
        const x=walk[i-2],y=walk[i-1],dx=walk[i]-x,dy=walk[i+1]-y;
        const steps=Math.ceil(Math.hypot(dx,dy)/4);
        for(let k=0;k<=steps;k++){
          for(const [u,v] of [[0,0],[12,0],[-12,0],[0,12],[0,-12]]){
            if(!seen[at(x+dx*k/steps+u,y+dy*k/steps+v)])return ['promenade',x,y,k];
          }
        }
      }
      return Object.keys(chart.gates).filter(id=>!seen[at(...chart.gates[id])]);
    });
    assert.deepEqual(disconnected,[]);
    console.log('Land connected to downtown at all landmarks, six lake homes and the full promenade');
  } finally {
    await browser.close();
  }
})();
