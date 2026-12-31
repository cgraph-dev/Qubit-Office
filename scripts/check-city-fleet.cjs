const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage();
    const code = buildSync({
      stdin: {
        resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
        contents: `
 import {fairway,highDecks} from './harborChannel';
 import {headlands,fingers,fingerEnd,deckEdge,berths} from './soundPlan';
 import {soundBoat,clubCraft,clubPose,clubPeriod,soundDeparture} from './marinaTraffic';
 import {docks} from './marinaPlan';
 import {track} from './streetTrack';
 import {freightHalfWidth,freightLanes,quayHeader,quayEnd} from './quayPlan';
 import {coastalPose,coastalLeg,project,hull,shuttle} from './yacht';
 import {districtShore} from './expansion';
 import {deltaShore} from './reservePlan';
 import {vehicleRoutes,shoreline,boardwalks,isLagoonPier,lagoonHalfWidth,lightDeck,lagoonPier,wetPosts} from './geography';
 import {sailings,outline,sailingAt,model,vessel} from './harborFleet';
 import {eastArt} from './eastArt';
 import {buoys} from './seaLife';
 import {roadVehicle} from './vehicles';
 import {railCar} from './rollingStock';
 window.audit=()=>{
 let maxError=0;
 for(const d of vehicleRoutes){
   const lane=document.createElementNS('http://www.w3.org/2000/svg','path');
   lane.setAttribute('d',d);
   const points=track(d);
   if(Math.abs(points.length-lane.getTotalLength())>1.1)throw Error('Route length changed');
   for(let i=0;i<points.length;i+=37){
     const ref=lane.getPointAtLength(i);
     maxError=Math.max(maxError,Math.hypot(points[i].x-ref.x,points[i].y-ref.y));
   }
 }
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=18*100;
 document.body.append(canvas);
 const c=canvas.getContext('2d',{willReadFrequently:true});
 const land=new Path2D(shoreline), lowland=new Path2D(deltaShore.join(" "));
 // Check against the native shoreline, including smooth cubic segments.
 c.save();
 c.lineWidth=20;
 for(const y of wetPosts)for(const side of [-1,1]){
   const x=lagoonPier[0]+side*(lagoonHalfWidth+3);
   for(const dx of [0,side*8])for(const dy of [-3,5]){
     if(c.isPointInPath(lowland,x+dx,y+dy)||c.isPointInStroke(lowland,x+dx,y+dy))
       throw Error('Pier wake touches bank at '+x+','+y);
   }
 }
 c.restore();
 const dock=new Path2D();
 dock.rect(lightDeck.left-2,lightDeck.top-4,lightDeck.right-lightDeck.left+4,lightDeck.bottom-lightDeck.top+6);
 for(const x of freightLanes)dock.rect(x-freightHalfWidth-2,quayHeader-6,2*freightHalfWidth+4,quayEnd-quayHeader+12);
 for(const [x,y,a,b] of boardwalks) {
   if(isLagoonPier(x,y,a,b)){
     dock.rect(x-lagoonHalfWidth-2,y-6,2*lagoonHalfWidth+4,fairway.north-y+6);
     dock.rect(x-lagoonHalfWidth-2,fairway.south,2*lagoonHalfWidth+4,b-fairway.south+6);
     continue;
   }
   const w=6;
   dock.rect(Math.min(x,a)-w,Math.min(y,b)-6,Math.abs(x-a)+2*w,Math.abs(y-b)+12);
 }
 for(const [x,y] of buoys) {
   dock.moveTo(x+10,y);
   dock.arc(x,y,10,0,Math.PI*2);
 }
 // Both abutments must be solid. A hull can only pass under the clear span.
 for(const {x,half} of highDecks)for(const y of [fairway.north,fairway.south])
   dock.rect(x-half-5,y-5,2*half+10,12);
 const hits=new Set();
 let frames=0;
 for(const [i,r] of sailings.entries()){
   let prev=sailingAt(r,0);
   const samples=Math.max(1440,Math.ceil(r.line.length*2));
   for(let j=1;j<=samples;j++){
     const now=sailingAt(r,j*r.period/samples),at=model(now.angle);
     if(Math.cos(now.angle-prev.angle)<.98||Math.hypot(now.x-prev.x,now.y-prev.y)>2) hits.add('jump '+i);
     for(const [u,v] of outline){
       const [a,b]=at(u,v);
       for(const bob of [-1,1]){
         const x=now.x+a*r.scale, y=now.y+b*r.scale+bob;
         if(c.isPointInPath(land,x,y)||c.isPointInPath(lowland,x,y)||c.isPointInPath(dock,x,y)) {
           if(!hits.has('grounding '+i))console.warn('First grounding',i,x,y);
           hits.add('grounding '+i);
         }
       }
     }
     prev=now;
     frames++;
   }
 }
 const resort=new Path2D(districtShore);
 const boundary=hull.flatMap(([x,y],i)=>{
   const [u,v]=hull[(i+1)%hull.length];
   const steps=Math.ceil(Math.hypot(u-x,v-y)/2);
   return Array.from({length:steps},(_,j)=>[x+(u-x)*j/steps,y+(v-y)*j/steps]);
 });
 let coastalFrames=0;
 for(let i=0;i<2*coastalLeg*30;i++){
   const t=i/30,pose=coastalPose(t),other=shuttle(t);
   if(Math.hypot(pose.x-other.x,(pose.y-other.y)/.55)<100)hits.add('yacht separation');
   for(const [u,v] of boundary){
     const [x,y]=project(pose,u,v);
     if([land,lowland,resort,dock].some(mask=>c.isPointInPath(mask,x,y)))
       hits.add('coastal grounding '+Math.floor(t));
   }
   coastalFrames++;
 }
 const soundLand=headlands.map(d=>new Path2D(d));
 const soundDeck=new Path2D();
 for(const {left,right} of fingers)soundDeck.rect(left-2,deckEdge,right-left+4,fingerEnd-deckEdge+3);
 const slips=new Path2D();
 for(const {piers,end} of docks)for(const pier of piers)slips.rect(pier-8,164,16,end-161);
 let soundFrames=0,clubFrames=0;
 for(const [index,berth] of berths.entries())for(let j=0;j<=1500;j++){
   const t=soundDeparture(index)+j/30;
   const pose=soundBoat(index,t),at=model(pose.angle+.028*Math.sin(t+berth.i));
   for(const [u,v] of outline){
     const [a,b]=at(u,v);
     const x=pose.x+a*1.13,y=pose.y+b*1.13+Math.sin(t*1.6+berth.i+berth.side);
     if([soundDeck,...soundLand].some(mask=>c.isPointInPath(mask,x,y))){
       const key='slip grounding '+index;
       if(!hits.has(key))console.warn(key,t,x,y);
       hits.add(key);
     }
   }
   soundFrames++;
 }
 for(const boat of clubCraft)for(let tick=0;tick<clubPeriod*10;tick++){
   const p=clubPose(boat,tick/10);
   if(p.tied && tick>63)continue;
   for(const [u,v] of [[0,-22],[-7,-10],[7,-10],[0,20],[-7,16],[7,16]]){
     const x=p.x+u*Math.cos(p.angle)-v*Math.sin(p.angle);
     const y=p.y+u*Math.sin(p.angle)+v*Math.cos(p.angle);
     if(c.isPointInPath(slips,x,y)||c.isPointInPath(resort,x,y)){
       const key='club grounding '+boat.x;
       if(!hits.has(key))console.warn(key,tick/10,x,y);
       hits.add(key);
     }
   }
   clubFrames++;
 }
 const missing=[];
 for(let row=0; row<18;row++) for(let col=0;col<8;col++){
   const x=col*120,y=row*100,angle=col*Math.PI/4;
   c.save();c.translate(x+60,y+62);
   if(row<11){ c.scale(2.5,2.5);roadVehicle(c,row,angle,1,false,true); }
   else if(row===11){ c.scale(2.5,2.5);c.beginPath();c.rect(-21,-14,42,26);c.clip();eastArt(c,'base',54,30,148,140,angle/.34); }
   else if(row<16){c.scale(1.7,1.7);vessel(c,sailings[[0,1,2,6][row-12]],angle,1);}
   else {
     const samples=Array.from({length:35},(_,i)=>({x:(i-17)*Math.cos(angle),y:(i-17)*Math.sin(angle),angle}));
     c.scale(2,2);railCar(c,samples,17,0,row===16,false,2);
   }
   c.restore();
   const rgba=c.getImageData(x,y,120,100).data;
   // A bare train roof still has plenty of pixels. Check the passenger
   // stripe itself in every oblique and side view.
   if(row>=16 && col%4!==2) {
     const [r,g,b] = row===16 ? [20,155,153] : [53,109,192];
     if(!rgba.some((v,i)=>i%4===0 && v===r && rgba[i+1]===g && rgba[i+2]===b))
       missing.push(['stripe',row,col]);
   }
   let pixels=0;
   for(let j=3;j<rgba.length;j+=4) if(rgba[j])pixels++;
   if(pixels<280)missing.push([row,col,pixels]);
 }
 c.globalCompositeOperation='destination-over';
 c.fillStyle='#267795';c.fillRect(0,1200,960,400);
 c.fillStyle='#56586b';c.fillRect(0,0,960,1800);
 return {frames, coastalFrames,soundFrames,clubFrames, maxError, hits:[...hits], missing};
 };`,
      },
      bundle: true,
      write: false,
    });
    await p.addScriptTag({ content: code.outputFiles[0].text });
    p.on('console',message=>console.log(message.text()));
    const result = await p.evaluate(() => window.audit());
    if (process.env.CITY_SHEET)
      await p.locator('canvas').screenshot({ path: process.env.CITY_SHEET + '-fleet.png' });
    console.log(result);
    assert.ok(result.maxError < 0.25);
    assert.deepEqual(result.hits, []);
    assert.deepEqual(result.missing, []);
  } finally {
    await b.close();
  }
})();
