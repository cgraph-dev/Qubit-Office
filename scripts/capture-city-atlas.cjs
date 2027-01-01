// Exercise the production ground, then add actors, moving effects and a separate emissive pass.
const launchCityBrowser = require('./city-browser.cjs');
const {buildSync}=require('esbuild');

const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/street-surfaces';
const code=buildSync({bundle:true,write:false,globalName:'town',stdin:{
  resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export {paintStreetOptics} from './streetOptics';
    export {stadiumGround} from './nationalStadium';
    export {stadiumGame} from './stadiumGame';
    export {visibleActivity,visibleStreetLayer} from './streetVisibility';
    export {appearanceFromSeed,characterSprite} from '../../art';
    export {matchSeed,possessions} from './match';
    export {localVisits} from './localVisits';
    export {aquatics} from './aquatics';
    export {activityScale} from '../../art/town/cityScale';
    export {fixture} from './tennisMatch';
    export {cityRise} from './metropolitan';
    export {eastLots} from './eastLots';
    export * as quay from './quayMarket';
    export {residences} from './residential';
    export {portals} from './geography';
    export {skiPose,skiCentre} from './bayMotion';
    export {sailings,sailingAt} from './harborFleet';
    export {clipBeachBoarding,throughTramCalls,throughTramAt} from './throughTram';
    export {throughTramLine,reserveDeparture,journeyPhase,doorStep} from './journeys';
    export {railLines,railCalls} from './railSchedule';
    export {labPlatform,hallPlatform} from './commercialPlan';
    export {venueStop} from './entertainmentBlock';
    export {roadTransit,shelters} from './transit';
    export {policePatrol,policeFlight} from './policeFlight';
    export {rescue,rescueFlight} from './rescue';
    export {wayfinder} from './wayfinder';
    export {beachSand,pierOutline,duneShades,lookoutSeats} from './southBeachPlan';
    export {spans} from './tideGates';
    export {policeHeight} from './harbor';
    export {prisonHeight} from './harbor';
    export {flagMount} from './districtRoofs';
    export {frontageWidth,facadeHeight} from '../../art/town/projection';
    export {setback} from '../../art/town/forecourt';
    export {frontage} from './frontage';
    export {dispatch,dispatchAt} from './dispatch';
    export {cityLighting} from './cityLighting';
    export {thresholdLights} from './thresholdLight';
    export {outdoorAmbient} from '../../world/render/skyLight';
    export {choose} from '../../world/climate';
    export {weather} from './weather';
    export {flights} from './ridgeWildlife';
    export {shoreFlock} from './seaLife';
    export {trailGate} from './regional';
    export {harbor,width,height,lots,benches,directions} from './harbor';
    export {shoreActivity} from './expansion';
    export {paintActivity} from './activityScene';
    export {greenhouseGates} from './conservatory';
    export {clubDecks,launchPeriod,launchTime} from './marinaPlan';
    export {seafront} from './resortLayout';
    export {prepareLights} from '../../art/town/facadeLights';
    export {groundPitch} from '../../art/town/projection';
    export {fleetLight,streetTraffic,paintVehicle} from './vehicles';
    export {sky} from './sky';
    export {surfaceLight} from '../../art/town/surfaceLight';
    export {fly,flight} from '../../art/town/flight';
    export {streetProp} from './streetProps';
    export {flurries} from './highlands';
    export {streetLighting} from './nightNetwork';
  `}}).outputFiles[0].text;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await launchCityBrowser();
  try{
    const page=await browser.newPage();
    await page.goto('about:blank');
    await page.evaluate(()=>{let seed=123;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
    await page.addScriptTag({content:code});
    const result=await page.evaluate(({civic,weather,neighborhood,upper,rail,fleet,husbandry,prison,tickets,shops,houses,seaside,fronts,venues,services,transport,offices,landmarks,retail,institutions,airfield,eastern,roofs,lamps,minis,crowns,pond,games,campus,selectedViews})=>{
      if(selectedViews.includes('lakeDeck')){
        // Check the actual cached tree canvases for clipped crowns or roots.
        const seen=new Set();
        for(const y of [-1300,-300,120,680])for(const kind of ['tree','pine']){
          for(let x=0;x<5600;x+=13){
            const {canvas}=town.streetProp(kind,x,y);
            if(seen.has(canvas))continue;
            seen.add(canvas);
            const {width:w,height:h}=canvas;
            const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data;
            for(let i=0;i<w*h;i++){
              if(i>=w && i<w*(h-1) && i%w!==0 && i%w!==w-1)continue;
              if(pixels[4*i+3]>16)throw Error('Cropped '+kind+' at '+x+','+y+' pixel '+i%w+','+Math.floor(i/w));
            }
          }
        }
        if(seen.size<20)throw Error('Insufficient tree variants');
      }
      const {harbor,width,height,lots}=town;
      const city=harbor(),canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
      if(neighborhood || upper || rail || campus==='west'){
        // The map adds the stop sprites after constructing the harbor.
        const rides=town.roadTransit(document.createElement('dialog'),document.createElement('select'),
          [],document.createElement('input'),()=>{});
        const world=document.createElement('div');
        rides.stops(world,city.layers,width,height);
        if(!town.shelters.length || world.childElementCount!==town.shelters.length)throw Error('Missing transit stops');
      }
      const lightStreets=town.streetLighting(lots,town.benches);
      const lightCity=town.cityLighting(lots,city.layers,lightStreets);
      const arenaGame=town.stadiumGame(),groundPasses=city.layers.flatMap(layer=>layer.groundPass?[layer.groundPass]:[]);
      groundPasses.push(town.stadiumGround);
      const landings=town.thresholdLights(lots);
      const roster=town.localVisits();
      roster.sync(new Set(),false);
      function paint(x,y,time,theme,hour,zoom,expand=false,sky='',openings=new Map(),counter,culling=true,visitors=new Map(),trips=[],match=arenaGame){
        town.choose(sky);
        const ambient={...town.outdoorAmbient(hour),solar:hour};
        const {night}=ambient;
        const scale=zoom;
        c.setTransform(scale,0,0,scale*town.groundPitch,canvas.width/2-2*x*scale,canvas.height/2-2*y*scale*town.groundPitch);
        c.save();
        const riders=trips.filter(j=>town.journeyPhase(j,time)==='riding');
        const seats=riders.reduce((mask,j)=>mask|(1<<j.seat),0);
        const sun=town.surfaceLight(hour);
        town.prepareLights(c); city.ground(c,time,[0,0,seats],night,undefined,sun); landings(c,night,sky==="rain",time,false);
        town.paintStreetOptics(c,groundPasses,hour,time);const sunlight=town.fleetLight(hour);
        match.paint(c,time,match===arenaGame?new Map():new Map([['guest',{id:'guest',name:'Guest',seed:782}]]),new Map(),1,undefined,undefined,undefined,night,undefined,hour);
        lightStreets(c,night,"fixtures",sky==="rain",time); town.dispatch(c,time,false,undefined,true,night,sunlight);
        for(const id of ['farm','garden','park','court','pool','football','beach','marina','pingpong']){
          const m=c.getTransform();
          if(!town.visibleActivity(lots[id],m.e,m.f,m.a,m.d,canvas.width,canvas.height))continue;
          const stage=id==='beach'?town.shoreActivity(lots.beach):lots[id];
          const game=games&&['court','football','pool','beach','pingpong'].includes(id)?roster.stage(id,time):undefined;
          town.paintActivity(c,id,stage,time,game,roster.players,new Map(),()=>{},town.groundPitch,1,false,hour,roster.activitySide(id,time,game));
          if(games&&(id==='pool'||id==='beach')){
            const [px,py,w,h]=stage;
            c.save();c.translate(px-w/2,py-h);c.scale(w/384,h/224);
            town.aquatics(c,id,time,roster.extras.get(id),()=>{},false,town.activityScale(w,h,town.groundPitch),true);
            c.restore();
          }
        }
        const view=c.getTransform();
        const cars=town.streetTraffic(city.passingCars(),[],undefined,city.cyclists(time));
        const birds=[];
        town.shoreFlock(c,time,true);town.flights(c,time,night,birds);
        for(const [index,j] of trips.entries()){
          const phase=town.journeyPhase(j,time);
          if(phase!=='alighting' && phase!=='boarding')continue;
          const step=town.doorStep(j,time,phase==='alighting');
          const sprite=town.characterSprite({appearance:town.appearanceFromSeed(388+index,{}),pose:'walk',dir:step.dir,frame:Math.floor(time*8)%4});
          birds.push({depth:step.y,paint:()=>{
            c.save();c.globalAlpha*=step.alpha;
            town.clipBeachBoarding(c);
            c.translate(step.x,step.y);c.scale(1,1/town.groundPitch);
            c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);c.restore();
          }});
        }
        // Staged occlusion probes at the back and front of each counter.
        if(pond && counter){
          const route=town.directions(1072*2,472*2,1224*2,472*2);
          const index=2*Math.floor((route.length/2-1)*counter);
          const depth=route[index+1];
          const s=town.characterSprite({appearance:town.appearanceFromSeed(388,{}),pose:'walk',dir:'right',frame:index/2%4});
          birds.push({depth,paint:()=>c.drawImage(s.canvas,route[index]-s.ax,depth-s.ay)});
        }else if(counter)for(const [dx,dy] of [[-12,-6],[13,6]]){
          const depth=counter*2+dy;
          const s=town.characterSprite({appearance:town.appearanceFromSeed(400+dx,{}),pose:'walk',dir:'right',frame:3});
          birds.push({depth,paint:()=>c.drawImage(s.canvas,x*2+dx-s.ax,depth-s.ay)});
        }
        birds.sort((a,b)=>a.depth-b.depth);
        let i=0, mask; const cutouts=[];
        for(const layer of city.layers){
          while(birds.length && birds[0].depth < layer.y) birds.shift().paint();
          while(i<cars.length && cars[i].y<=layer.y)town.paintVehicle(c,cars[i++],night,sunlight);
          if(culling && !town.visibleStreetLayer(layer,view.e,view.f,view.a,view.d,canvas.width,canvas.height))continue;
          const visible=expand && layer.skyline ? layer.skyline() : layer; mask ??= visible.streetMask; if(visible.streetCutout)cutouts.push(visible.streetCutout); visible.paint(c,time,openings,night,undefined,visitors,undefined,theme,town.dispatchAt("fire",time).lift,true,hour);
        }
        while(i<cars.length)town.paintVehicle(c,cars[i++],night,sunlight);
        while(birds.length) birds.shift().paint(); town.shoreFlock(c,time,false);town.flights(c,time,night);town.trailGate(c,time,night,true);
        town.dispatch(c,time,true,undefined,true,night,sunlight);
        town.flurries(c,time);
        lightCity(c,'auto',ambient,time,null,true,mask,cutouts);
        town.sky(c,time,width,height);
        if(civic||services||selectedViews.some(id=>/PadLight|PickupLight/.test(id))){
          town.policePatrol(c,time,lots,town.policeHeight,false,night,sun);
          town.rescue(c,time,lots,night,sun);
        }
        town.fly(c,time,lots.airport,width,night,undefined,sun);
        town.weather(c,sky,time,false);
        c.restore();
      }

      const frames={};
      canvas.width=960;canvas.height=540;
      // A regular sweep includes the spaces between landmark cameras.
      // At .49 zoom each view covers 980 by 641 plan units with overlap.
      if(selectedViews.includes('islandSweep')){
        for(let row=0;row<6;row++)for(let col=0;col<7;col++){
          c.reset();paint(295+col*904,-1610+row*600,6,'none',12,.49);
          frames['sector-'+row+'-'+col]=canvas.toDataURL();
        }
        return frames;
      }
      if(campus==='west'){
        // Close views of the arts district and both station approaches.
        const views=[
          ['netEast',3476,-348,3],['netWest',3116,-348,3],['keeperCatch',3476,-348,3],
          ['valleyTreeLight',1110,-48,2.4],['bluffTrailLight',260,-538,2.1],
          ['riverTreeLight',1950,-275,1.9],['creekTreeLight',80,-76,2],
          ['fairTreeLight',365,-186,1.6],['northShoreLight',-45,-322,1.6],
          ['saddleTrailLight',1950,-644,2.1],['lodgePathLight',485,-810,2],
          ['orchardRoadLight',1350,1192,2.4],['ridgeWoodLight',1180,-422,1.6],
          ['pressBoxLight',3406,-575,4],['trackLaneLight',3296,-208,1.25],
          ['matchFieldLight',3296,-348,.8],['tennisGameLight',4316,184,1.65],
          ['tennisFenceLight',4220,115,3.8],['tennisLineLight',4440,184,2.4],
          ['basketLight',3556,606,1.55],['schoolFieldLight',3764,606,1.55],
          ['swimLight',3980,608,1.65],['sandGameLight',4904,1308,1.55],
          ['stadiumGateLight',3296,-119,3.8],['stadiumBaysLight',3394,-120,3.6],
          ['stadiumTurnLight',3650,-308,1.3],['stadiumMastLight',3565,-129,2.7],
          ['cornerFlag',3476,-467,3],['stadiumWestLamp',3027,-541,2.1],['stadiumPress',3296,-575,1.9],
          ['substitution',3296,-348,.73],['midfield',3296,-348,.81],['finalThird',3400,-348,1.19],
          ['homeFans',3296,-538,2.4],['awayFans',3296,-158,2.4],
          ['trackFinish',3442,-207,1.65],['soundHelm',3343,1272,3.8],['soundMast',3413,1316,3.8],['soundSea',3629,1624,4],['soundDeparture',3344,1350,1.8],['soundTurn',3548,1600,1.25],['soundFleet',3592,1420,.59],
          ['yachtNorth',2400,712,2.7],['yachtSouth',2412,1252,2.7],['trussWalk',432,903,2.4],['trussCycle',856,903,2.4],['shuttleCabin',1964,692,3.9],['shuttleRun',1964,716,2.4],['shuttleStop',2112,727,2.6],['clubRental',2676,245,2.2],['paddlePair',2649,272,6],['rescueCrew',3870,272,6],['sailCrew',2932,272,6],
          ['riverLaunch',2396,352,3],['riverTurn',2412,512,3.8],['launchBridge',2468,266,3.8],
          ['launchReturn',2428,332,3],['clubSailing',2920,250,2.2],['clubRescue',3870,244,2.2],['outerRescue',3928,254,2.4],
          ['marketRun',585,774,1.35],['quayRun',1438,750,1.3],['basinRun',1272,812,1.44],
          ['farmSpan',856,908,1.56],['lagoonSpanWest',432,908,1.56],['crossBay',740,904,.48],
          ['ringRelease',418,-74,4],['ringWin',418,-74,4],['ringMiss',418,-74,4],['midwayLights',309,-75,1.65],['midwaySign',336,-61,4],['shoreCrew',1743,861,4],['seaRider',town.skiCentre.x,town.skiCentre.y,3],
          ['westRun',0,903,1],['marketWestPool',790,795,4],['marketEastPool',938,795,4],['vacantBath',868,785,2],['grounds',2712,540,1.05],['portalStands',3296,-124,2.1],
          ['swingGate',370,-68,4],['boardingLight',338,-38,3],['fairLight',309,-60,1.8],['terraceGardenLight',1192,325,2.5],
          ['cottageGardenLight',709,-36,2.6],['fairWest',222,-72,3],
          ['readingDepth',3414,626,2.4],['quayDepth',2696,311,2.5],
          ['islandDepth',3490,228,2.4],['terraceDepth',2658,434,2.7],
          ['theatreDepth',304,105,1.8],['orchardDepth',1500,519,1.8],
          ['tableDepth',3756,492,2.1],
          ['bonsaiCourt',3414,601,2.45],['cafeCourt',1464,290,1.65],
          ['jettyLight',866,716,1.8],['produceLight',1100,1218,2],['stallLight',4876,1086,2.25],
          ['glasshouseLight',1516,466,2.25],['flowerLight',230,379,2.6],['clockLight',597,76,2.25],
          ['bellLight',2871,510,3.2],['gazeboLight',3538,230,3],['shelterLight',206,276,3],
          ['kioskLight',1410,269,3],['ticketLight',387,210,3.5],['parkLight',1074,397,3],
          ['studyLight',3414,554,3],['cafeLight',3756,439,2.4],['passageLight',808,530,2],
          ['pierLight',3048,215,2.6],['boardLight',2676,205,3],['rescueLight',3872,208,3],
          ['suiteLight',3280,731,1.52],['beachLight',3960,738,1.28],['rentalLight',3102,753,1.92],
          ['terraceLight',1166,404,2.4],['ridgeLight',404,-537,2.1],['terminalLight',2812,-690,1.8],
          ['cottageLight',692,-44,2.1],['hotelLight',648,255,2.4],
          ['pressBoard',3296,-578,2.1],['livePitch',3296,-348,.46],['firepit',526,-174,4],['woodsFire',133,146,4],['lanternWalk',2704,588,3],['starCourt',2871,430,4],['vigilCourt',2871,580,4],['sunCourt',2558,579,4],['roseCourt',2871,653,4],['moonPool',2558,504,4],['midwayBench',328,-96,4],['cityShine',2000,356,1.3],['rider',city.cyclists(1)[0].x/2,city.cyclists(1)[0].y/2,4],
          ['hillMeadow',496,-935,2.4],['hillDeck',172,-532,2.6],['hillReturn',620,-534,2.6],
          ['railVerge',4,308,2.1],['curveVerge',0,436,2.1],['dockVerge',0,628,2.1],
          ['inletBuoy',2176,694,1.95],['inletHead',2300,732,1.9],['inletBend',2244,768,2.4],['inletTop',2392,822,1.85],
          ['inletGrove',2318,929,1.75],['inletPass',2400,996,1.4],['inletGarden',2460,1088,1.75],
          ['inletFork',2344,1184,2.1],['inletSteps',2480,1280,2.25],['inletWest',2344,1280,2.25],
          ['inletRocks',2402,1374,1.85],['inletMouth',2444,1440,1.45],['inletPoint',2356,1490,2.2],
          ['inletWide',2400,1080,.4],
          ['shipGate',196,716,2.4],['shipHeader',150,766,2.45],['shipRail',156,822,2.55],
          ['shipWide',148,761,1.3],['shipWest',84,800,3.8],['shipEast',228,800,3.8],
          ['ferryMain',1816,670,3],['ferryVilla',2112,761,3],['ferryLane',1960,718,1.28],
          ['ferryDoor',1816,634,3.6],['ferryWalk',2112,788,3.2],['ferryJunction',1752,732,2.2],
          ['estateCorner',2168,793,3],['estateWalk',2168,867,1.8],['estateSouth',2168,942,3],
          ['quayTurn',-14,720,1.6],['quayBank',-96,558,1.35],['lowWest',-81,354,1.45],
          ['lowBay',-80,160,1.4],['lowBend',-65,4,1.6],['lowCreek',-4,-120,1.95],
          ['lowCut',-65,-256,1.65],['lowTunnel',-30,-350,2.1],['lowBluff',-26,-486,1.6],
          ['hillToe',96,-570,2.3],['hillCross',264,-352,2.3],['hillNorth',540,-480,2.1],
          ['hillSouth',540,-224,2.15],['hillEast',776,-352,2.1],['hillWide',378,-337,.58],
          ['ridgeToe',108,-748,1.35],['ridgeSurf',145,-1070,1.2],['ridgeIce',612,-1604,1.15],
          ['summitSurf',940,-1778,1.2],['summitLip',1470,-1670,1.05],['ridgeHook',1800,-1540,1.2],
          ['ridgeDrop',1996,-1312,1.3],['ridgeSeam',2072,-1124,1.9],['ridgeBay',2250,-970,1.65],
          ['ridgeRise',2448,-1136,1.65],['ridgeJoin',2540,-1340,2.4],
          ['airSaddle',2580,-1370,1.65],['airNorth',3000,-1410,1.3],['airEast',3736,-1380,1.2],
          ['airCliff',3920,-1120,1.6],['airTurn',3990,-796,2],['arenaBank',4156,-520,1.4],
          ['arenaCove',4320,-144,1.75],['arenaWest',4216,-172,3],['arenaEast',4424,-172,3],
          ['arenaMouth',4320,-48,2.4],['airWide',3520,-732,.4],
          ['tideStart',4632,-128,2.1],['tideHead',4752,-62,2.6],['tideBay',4900,84,2.1],
          ['tideTerrace',5200,156,2.2],['tideRim',5484,72,2.6],['tideBend',5720,-32,2.25],
          ['tideCape',5856,16,2.4],['tideJoin',5934,156,3.2],['tideWalk',5900,302,1.9],
          ['tideWide',5240,72,.54],['tideBluff',4500,1080,1.7],['tideSouth',5840,1160,1.65],
          ['shelfWest',180,1470,1.35],['shelfPoint',350,1556,2.4],['shelfBay',694,1492,2.4],
          ['shelfFarm',868,1480,2.5],['shelfReef',1080,1560,3.8],['shelfSouth',1340,1576,1.3],
          ['shelfLagoon',1660,1446,2.2],['shelfReeds',1920,1536,2.2],['shelfMouth',2280,1512,1.8],
          ['bayBend',1342,661,1.76],['marketEdge',1653,700,1.78],['baySweep',1592,662,.57],
          ['upperDeck',1300,-790,2.95],['bendDeck',1264,-625,2.95],
          ['inletDeck',1880,-362,2.95],['outflowDeck',1990,-179,2.95],
          ['eastRiverDeck',2120,-40,3],['westDeck',68,-44,3],['fairDeck',260,-156,3],
          ['townGardens',540,364,2.4],['cafeWell',383,477,3.8],['terraceWell',1234,338,3],
          ['theatreVerge',249,121,2],['uplandVerge',1140,73,1.56],['eastVerge',2000,110,1.45],
          ['forestVerge',86,134,2],['westBankTrees',64,386,1.43],['westernQuay',200,640,1.37],
          ['estateWest',1854,865,1.64],['estateEast',2194,877,1.68],['estateFront',2016,952,1.43],
          ['serviceVerge',1134,679,1.41],['tramVerge',1558,630,1.5],['eastQuayTrees',2048,633,1.6],
          ['signalNorth',640,70,1.35],['signalSouth',680,278,1.35],['signalWest',168,492,1.45],
          ['signalCampus',3464,368,1.5],['signalFire',1184,605,1.65],['signalEast',1216,165,1.68],
          ['precinctGuide',1000,190,1.9],['eastGuide',2140,367,1.5],
          ['lightOrchard',1512,1100,1.35],['lightEstate',2220,954,1.25],
          ['gardenEast',5528,532,1.02],['gardenWest',4872,532,1.02],['seatEast',5506,635,2.1],['seatWest',4894,635,2.1],
          ['lakeBankNorth',5200,396,1.42],['lakeBankSouth',5200,690,1.42],
          ['lakeNorthDeck',1880,-376,3],['lakeSouthDeck',1990,-192,2.7],['lakeEastDeck',2112,-40,2.65],['lakeOutlet',1941,-226,4],
          ['airportWest',2790,-656,.94],['cityCourt',1298,92,1.86],['outlet',1256,-942,2.1],['meltHigh',1300,-804,2],['meltLow',1264,-640,2],
          ['hillCourt',402,-288,2.1],['hillFountain',402,-288,4.2],['hillGate',146,-401,3],['hillCorner',315,-294,3.8],
          ['ridgeLinkWest',266,-565,2.1],['ridgeLinkEast',586,-565,1.52],['hillZebra',145,-480,3.8],
          ['peakParking',406,-516,1.52],['westParking',2760,-348,1.24],['eastParking',3812,-348,1.24],['airParking',3280,-682,1.38],['lakeParking',5190,300,.79],['alpineGroves',1070,-774,.29],['upperPines',1084,-1448,.228],['valleyGroves',1310,-416,.38],
          ['zooShore',3010,520,1.34],['rescueCurb',4100,514,.99],
          ['fallsLip',76,59,4.35],['creekUpperRail',260,-145,3.8],
          ['creekMidway',284,-60,1.9],['creekLanding',70,-44,3.8],['creekBend',115,-104,3.2],
          ['creekLoop',48,-59,2.1],['creekBirds',144,-78,2.1],['creekNorth',262,-151,1.9],['creekFair',228,-107,.86],['bluffFirst',201,-525,1.85],['bluffSecond',644,-525,1.85],['bluffShore',12,-124,1.08],['ridgeQuarters',370,-344,.43],
          ['customsWalk',196,699,1.76],['customsPier',181,764,3],['portStreet',164,636,1.38],
          ['capeSeats',5724,-4,3.8],['capeGarden',5724,27,1.52],['capeRail',5700,-12,5],
          ['capeWest',4708,26,1.3],['capeBend',5870,92,1.7],['capeWalk',5556,104,1.4],
          ['capeGateW',4936,226,1.74],['capeGateE',5460,226,1.74],['capeLoop',5200,110,.4],
          ['eastLoop',5800,192,1.56],['eastSeats',5778,142,3.8],['eastRamp',5744,245,3],['eastDune',5912,190,3.4],
          ['gateLoop',4616,170,1.8],['gateSeats',4616,126,3.8],['gateBend',4656,244,3],['gateGreen',4616,180,4],
          ['resortMatch',lots.beach[0]/2-48,(lots.beach[1]-lots.beach[3]/4)/2-54,2.1],
          ['tableMatch',lots.pingpong[0]/2,(lots.pingpong[1]-lots.pingpong[3]/2)/2,4],
          ['schoolRun',3416,610,1.8],['poolClub',3980,608,1.65],['pitchClub',3764,606,1.6],['hoopClub',3556,606,1.67],
          ['campusStrip',3736,610,.5],['netPlay',4316,184,1.32],['tennisRow',4330,184,.91],['courtEntry',3556,680,2],
          ['shopA',3104,796,2],['shopB',3280,796,2],['shopC',3460,796,2],['shopD',3696,796,2],['shopE',3872,796,2],['shopF',4052,796,2],
          ['pierTurn',3008,975,2.55],['tramWest',3008,1072,2.3],['tramBoard',3576,1080,2.35],['frontRow',3576,814,.54],
          ['diningGate',4144,912,2.7],['diningTables',4030,916,2],['returnEast',3916,947,2.2],['returnWest',3236,953,2.2],['swimAccess',3700,949,1.9],['westMats',3300,912,1.35],['swimEdge',3576,1016,1.37],['eastMats',3900,911,1],['deckRoute',4144,969,2],
          ['fishJoin',4384,948,3],['fishWest',4240,906,2],['fishEast',4474,942,2.7],['fishLanding',4384,1070,3.2],['fishPool',4384,1010,1.45],['fishLoop',4320,940,.93],
          ['westLink',4550,934,1.22],['westStep',4464,896,3],['westTurn',4644,960,2.7],
          ['westSill',4760,1112,3],['eastSill',5640,1112,3],['eastLink',5660,965,1.7],
          ['eastStep',5696,952,3.8],['eastTurn',5660,1016,3],['westAisle',4704,1016,2.6],
          ['cafeFork',4992,1132,3.8],['cafeWest',4790,1124,3.2],['cafeDeck',4876,1106,2.4],['cafeEast',5610,1124,3.2],
          ['marketEntry',5200,1020,.69],['marketBench',5096,1032,3.3],['parkSpine',5200,927,.94],
          ['parkNW',4992,784,2.6],['parkN',5200,784,2.6],['parkNE',5408,784,2.6],
          ['parkSW',4992,968,2.6],['parkS',5200,968,2.6],['parkSE',5408,968,2.6],
          ['lakeAxis',5200,272,1.54],['lakeCentre',5200,272,3],['lakeWalk',5200,238,.64],
          ['lakeWestEnd',4880,310,2.4],['lakeCourtWest',5100,312,2],['lakeCourtEast',5300,312,2],
          ['shoreSeats',5496,324,2.5],['shoreBench',5464,324,4],['shoreReturn',5408,292,2],
          ['westArm',2848,-348,1.8],['eastArm',3744,-348,1.8],
          ['westUpper',2848,-400,3],['westLower',2848,-296,3],
          ['eastUpper',3744,-400,3],['eastLower',3744,-296,3],
          ['westMouth',2760,-348,2.4],['eastMouth',3816,-348,2.4],
          ['arrivalWide',3284,-740,.7],['arrivalGate',3284,-788,2.1],['northSlot',3288,-704,3],
          ['northWest',3180,-682,2.2],['northEast',3390,-682,2.2],['pickupTop',2650,-685,3],
          ['pickupBottom',2650,-584,3],['arrivalBench',3208,-768,4],
          ['fanPlaza',3284,40,1.08],['fanCross',3144,48,2],['fanLink',3424,64,2],
          ['ovalEntry',3296,-110,4],['ovalSouth',3296,-68,1.16],['ovalRing',3296,-348,.52],
          ['ovalWest',3144,-52,2.4],['ovalEast',3424,-52,2.4],['ovalBays',3284,2,1.7],
          ['fanWest',3200,0,4],['fanEast',3368,0,4],['courtOne',4210,302,3.8],
          ['courtTwo',4320,302,3.8],['courtThree',4440,302,3.8],['courtRow',4336,316,1.22],
          ['tennisPark',4336,180,.92],['tennisNet',4316,184,2.4],['tennisGates',4296,292,2],['tennisNorth',4380,68,1.9],
          ['lakePorches',4872,520,1.58],['lakeHedge',5518,516,1.58],
          ['lakeCornerWest',4790,618,2.1],['lakeCornerEast',5610,618,2.1],
          ["lakeDeckWest",5060,552,2.52],["lakeDeckEast",5340,552,2.52],["lakeBridge",5200,550,1.04],
          ['seaTerrace',5200,176,1.94],['lakeIn',4992,280,2],['lakeOut',5350,287,2.25],
          ['courtEast',5716,408,1.98],['courtWest',4684,408,1.98],['courtSouth',5670,528,1.85],
          ['lakeEastBend',5756,598,1.34],['lakeWestBend',4644,598,1.34],['lakeZebra',5830,202,2.25],['lakeArc',5200,538,.35],
          ['pierDeck',5200,1634,3.8],['pierSeat',5168,1622,5.4],['pierWake',5230,1658,5],['pierJoin',5200,1606,5],
          ['spurNorth',5916,108,2.4],['spurTip',5932,156,3.8],['spurPalm',5920,284,2.1],['spurShore',5904,354,.72],['spurReeds',5912,454,1.8],
          ['bendNorth',5860,712,2.25],['bendPair',5806,790,2.35],['bendSouth',5708,858,2.14],['bendMouth',5668,828,3.2],['bendWalk',5788,782,.94],
          ['rescueWest',4768,1240,3.2],['rescueEast',5632,1240,3.2],['sunLane',4954,1280,2.1],['sunEast',5360,1302,1.42],['sunMouth',5004,1210,2.8],['sunRows',4992,1330,1.32],
          ['strandWest',4904,1216,2.65],['strandPier',5104,1216,2.5],['strandInner',5296,1216,2.5],['strandEast',5496,1216,2.65],
          ['volleyMatch',4904,1308,1.42],['volleyNet',4904,1300,3.8],['volleyScore',4886,1236,3.6],['volleyFan',5040,1334,3.2],['volleyRow',5200,1300,.59],
          ['duneDeck',5696,936,4],['duneEntry',5628,912,3.8],['duneLower',5700,902,1.9],
          ['duneHead',5894,756,2.7],['duneGate',5824,808,3],['dunePair',5760,870,2.4],
          ['duneCurve',5624,830,2.4],['duneEnd',5640,977,2.3],['duneOverview',5772,834,1.05],
          ['surfLoop',5200,1390,.63],['rackTurn',5048,1416,3],['rackReturn',5340,1416,3],
          ['surfMouth',5200,1200,3.8],['matWest',4824,1400,2.4],['matEast',5576,1348,2.4],
          ['matBend',4948,1400,3.1],['matShore',4996,1416,2.1],['surfNight',5200,1520,.95],
          ['surfStand',5200,1424,1.52],['surfJoin',5200,1432,4],['surfWestRack',5118,1414,3.55],['surfEastRack',5298,1424,3.1],['surfCourt',5100,1408,1.7],
          ['fringeEast',4532,1060,3.2],['fringeWest',4216,1044,2.5],['fringeWide',4384,1040,.95],
          ['duneShade',5876,767,1.55],['duneBank',5760,1050,1.65],['pierFoot',5200,1594,2.4],
          ['marketFront',5200,1164,.55],['marketEastGate',5640,1112,2.6],
          ...[4876,5096,5304,5524].flatMap((x,i)=>[
            ['cafeExit'+i,x,1157,2.9],['courtEntry'+i,[4908,5108,5300,5500][i],1206,3.2],
            ['courtLink'+i,x,1178,1.66],
          ]),
          ['fishGate',4384,948,3.8],['fishFoot',4384,1070,4.2],['fishPool',4384,1014,1.9],
          ['fishAisle',4384,850,2.1],['fishWide',4374,912,1.05],['fishSand',4548,932,1.8],['fishWest',4224,892,1.9],
          ['sandWest',3236,848,2.4],['sandEast',3916,848,2.4],['sandWestSeat',3236,918,1.9],
          ['sandEastSeat',3916,918,1.9],['sandCafe',4088,923,2.4],['sandPier',3700,840,2.4],
          ['marketWestGate',4760,1112,2.6],['coveEntry',4384,886,2.2],['coveTip',4384,1050,2.85],
          ['beachUpperTurn',4144,808,1.8],['beachLowerTurn',4144,967,2.1],['beachTrestle',3008,1024,2.25],
          ['groveMouth',2480,1064,3.2],['botanicGate',2768,1064,3.2],['botanicFront',2620,1074,1.15],['botanicEast',2880,1060,1.72],['channelGrove',2580,1150,1.22],
          ['duneJoin',5950,636,2.4],['strandJoin',5840,1170,1.55],['pierWash',5200,1512,3.8],
          ['pierPiles',5200,1650,4],['duneFork',5800,772,2.2],['capeMarket',5696,998,1.2],
          ['westLakeBend',4656,599,2.1],['eastLakeBend',5744,599,2.1],
          ['channelSeat',2296,1174,3.8],['channelCross',2344,1184,2.1],
          ['channelNorth',2392,810,1.3],['channelSouth',2402,1396,1.43],
          ['beachLamp',3700,1008,4.35],['beachFoam',3700,1052,3.18],
          ['northLift',2400,725,2.52],['southLift',2412,1269,2.45],['tideApproach',2472,736,3.2],['liftFork',2348,1280,2.9],
          ['villaThreshold',2016,961,2.6],['villaGrove',2016,1012,1.21],['orchardFront',960,1174,1.48],['tideHedge',1352,1380,1.5],['deltaPines',1690,1088,.93],['eastWindbreak',2296,790,1.44],
          ['marketWest',754,738,3],['produceEast',993,751,3],['marketPier',1008,791,3],['marketLoop',872,733,1.31],
          ['marinaWall',738,744,2.52],['marinaExit',740,658,3.8],['marinaLights',522,666,3],['marinaLanding',716,687,2.45],['marinaBay',620,686,1.35],
          ['freightTurn',155,814,2.7],['freightPad',72,788,3],['freightEdge',233,788,3],
          ['westGulls',128,1128,2.4],['southGulls',357,1605,2],['fleetBend',316,938,1.9],['cargoWide',158,743,1.24],['cargoWest',76,785,2.35],['cargoEast',221,784,2.35],['cargoGate',148,761,2.05],['fireBridge',65,24,2.25],['fireTrail',116,168,2.05],['fireBasin',66,207,1.64],['fireWide',78,114,1.15],
          ['beaconJunction',424,760,1.9],['westLookout',398,775,4.2],['waterPosts',432,855,4.5],['lagoonFoot',432,992,4.6],['farmJunction',870,816,4.5],['lightSpan',432,886,1.24],['lightFork',444,1030,1.4],['lightNorth',278,1216,1.6],['lightSouth',520,1460,1.6],['lightPool',422,1330,.62],
          ['millWest',1020,1186,1.22],['millEast',1352,1364,1.72],['orchardBike',1036,1466,1.49],['orchardCove',820,1450,1.47],['lagoonCove',1640,1450,1.26],['deltaFarm',1156,1330,.55],
          ['lightJetty',424,764,2.65],['lagoonSpan',432,866,2.15],['lagoonJoin',432,988,2.25],['produceGate',868,816,3],['lightLoop',469,749,1.22],
          ['farmRide',844,956,1.63],['farmCross',844,1088,2],['farmExit',844,1168,2.1],
          ['millDoor',972,1144,2.6],['millSweep',1352,1312,2.4],['stallRows',1106,1194,2.1],
          ['westLanding',388,1434,3],['northLanding',1972,1232,3],['westSeat',444,1452,3],['eastSeat',2080,1156,3],
          ['westWater',388,1340,1.02],['eastWater',1972,1320,.94],
          ['marshWest',438,1332,1.3],['marshEast',2048,1330,1.1],['duckWest',418,1360,3],['duckEast',2014,1312,2.7],['marshBench',536,1452,2.1],['marshBend',272,1204,2.1],
          ['grainBench',1344,1196,3.8],['millBench',1392,1492,3.8],['coveBench',1920,1456,3.8],
          ['orchardBench',900,1448,3.8],['linkGravel',2808,1242,5],['quayFork',2768,1256,3.2],
          ['clubSteps',3104,1320,2.7],
          ['clubHouseFront',3104,1296,3.8],['gardenWalk',2624,1160,2.1],['gardenSouth',2580,1252,3],['gardenWest',2508,1160,3],
          ['clubBorder',2924,1236,2.4],['clubCorner',3008,1224,3],['clubLane',3008,1144,2.7],
          ['clubCove',3240,1368,2],['clubRim',3488,1480,2.5],['clubBay',3184,1524,2.15],
          ['clubRise',2900,1512,2.4],['clubShallows',2588,1408,2.15],['clubOverview',3020,1350,.56],
          ['gardenSeat',2680,1292,2.4],['gardenSeam',2814,1240,3],['gardenBay',2836,1316,.85],['gardenBank',2816,1440,1.9],
          ['bluffRocks',4560,1140,2.1],['bluffCrest',4480,1088,2],['bluffTrees',4350,1240,1.65],
          ['quayWest',3200,1186,1.75],['quayEast',3984,1186,1.75],['slipTips',3666,1352,1.8],
          ['clubPalm',2952,1420,2.7],['clubSeat',3160,1380,2.8],['clubPoint',3376,1488,3],
          ['lightPoint',3784,1492,3],['lightSeat',4104,1364,2.7],['lightPalm',4236,1272,2.7],
          ['beaconBeach',4330,1282,2.35],['beaconBank',4282,1380,2.35],['beaconFoot',4032,1478,4.2],
          ['beaconCape',4170,1548,2.4],['beaconBight',3968,1544,2.2],['beaconPoint',3696,1488,2.1],
          ['beaconBasin',3896,1344,2.1],['beaconCourt',4064,1242,2.2],['beaconSpine',4144,1144,2.8],
          ['capeLoop',4172,1452,1.8],['capeGate',4060,1224,2.4],['capeOrchard',4064,1324,2.2],
          ['beaconGarden',4052,1436,2.65],['beaconWide',4064,1352,.74],['beaconWest',3008,1080,2.35],
          ['slipOne',3378,1235,3.6],['slipTwo',3522,1235,3.6],['slipThree',3666,1235,3.6],['slipFour',3810,1235,3.6],
          ['beaconWalk',4032,1452,2.85],['clubWalk',3104,1328,2.8],['berthLines',3522,1312,3.55],
          ['berthLights',3810,1370,3.3],['berthWest',3272,1236,3.6],['berthEast',3886,1236,3.6],
          ['quayWestGate',3200,1166,2.36],['quayEastGate',3984,1166,2.36],
          ['sailingLanding',3274,1226,2.1],
          ['sailingWest',3104,1292,1.52],['sailingEast',4032,1440,1.55],['sailingDeck',3522,1250,2.1],['sailingBasin',3592,1300,.55],['sailingJoin',3938,1230,2.12],
          ['transferAisle',2188,77,2.1],['transferApproach',2188,130,1.48],
          ['beachBasket',5304,1096,3.8],['cafeRail',5304,1146,3.1],['stallSide',4992,1112,3.2],
          ['parkwayWest',4876,870,1.42],['parkwayEast',5524,870,1.42],['fishDeck',4876,1108,1.74],['produceDeck',5304,1108,1.74],['marketGate',5200,1112,2.4],['marketSpan',5200,1094,.46],
          ['tennisMerge',4512,210,.94],['tennisSouth',4300,364,1.33],['lakePaint',5200,272,.92],['marketRoad',5200,876,.84],['ringPaint',3288,-648,1.35],['ringArm',2756,-348,1.55],
          ['duneNorth',5900,270,1.56],['duneTurn',5836,585,1.24],['duneSouth',5670,830,1.15],['duneCoast',5720,553,.41],
          ['pierRails',3700,1084,2.4],['tramBorder',3436,1110,1.47],['southLanding',4144,1080,1.8],['marinaSpine',3540,1150,.46],
          ['lakeHouse',1816,-232,2.25],['marketEast',5716,1044,1.33],['coveWest',4180,956,1.63],['squareWalk',532,382,1.52],['resortFull',3720,930,.42],['coveWalk',4372,890,1.07],['fishingDeck',4384,1014,2.1],['marketBend',4640,1040,1.38],['southStrip',4464,1096,.225],['bayDining',4028,922,1.75],
          ['lakeWestBay',1764,-368,2.4],['lakeEastBay',2176,-192,2.4],['lakeSouthBay',1752,-124,2.4],
          ['lakeOutlet',1988,-196,2.2],['lakeFoot',2112,-40,2.35],['lakeLoop',1950,-217,.79],
          ['lakeTurn',2012,-95,1.9],['lakeCape',2080,-281,2.3],['highSpan',1264,-640,2.3],['meltBank',1355,-831,3.1],
          ['valleyFlow',1510,-478,1.08],['streamBend',1332,-560,1.88],['inletDeck',1880,-376,2.1],
          ['tideWrap',5850,1010,1.25],['tidePier',5200,1510,1.24],['parkBeds',4936,873,1.6],['courtBeach',5070,1310,.77],['tideEast',5940,681,1.8],
          ['schoolEast',3968,466,1.85],['schoolWest',3560,466,1.85],['lakeEast',5512,484,.76],['lakeWest',4888,484,.76],['eastReturn',5648,446,.91],['westReturn',4752,446,.91],
          ['ridgeVerge',1120,-300,1.58],['porchNorth',1400,-230,1.68],['porchSouth',1120,-112,1.7],
          ['orchardJoin',832,-148,3.8],['fireJoin',596,-192,3.4],['fairJoin',260,-120,2.4],['fairBank',245,-100,1.52],['fairEast',360,-77,1.7],
          ['fairSeats',371,-75,2.95],['fairSouth',285,-40,2.1],
          ['arenaWestBank',2848,-348,1.5],['arenaEastBank',3744,-348,1.5],['fairMouth',406,-183,3.8],['gardenStrip',974,-190,2.3],
          ['valleyWest',972,-206,1.8],['valleyGrid',1288,-204,.67],['valleyGate',1232,-205,2.1],
          ['orchardBays',746,-140,2.1],['orchardFire',525,-159,3.2],['orchardPorch',624,-47,2],
          ['valleyGarden',1576,-146,1.67],['valleyCross',1232,-205,1.64],
          ['apronWest',2690,-862,1.56],['apronEast',3892,-856,1.52],['lakeGrass',2048,-222,3.2],
          ['upperForestJoin',2038,-1016,1.66],['lowerForestJoin',2016,-561,1.65],['airportVerge',2564,-735,1.62],
          ['saddlePaving',2540,-468,2.4],['saddleFork',2456,-808,2.2],['saddleBend',2296,-492,1.3],
          ['inletDetail',2376,-71,2.7],
          ['ambulanceLight',787,275,4],['fireRunLight',1288,700,3],
          ['depotRunLight',248,632,3],['responseLight',1167,591,3],
          ['hospitalAccess',810,280,2.4],
          ['serviceMerge',1272,618,2.25],['prisonEntry',994,639,1.8],
          ['tvCorner',2216,220,1.58],['workshop',148,552,1.36],['fireHall',1216,644,1.62],
          ['bikeVerge',2010,150,1.35],
          ['pineToe',560,-1030,1.3],['dungeonToe',1810,-976,1.1],['westJoin',98,-538,1.35],['quayCorner',2202,796,1.65],['bankMid',2400,980,1.63],
          ['saltJoin',2700,1376,1.45],['clubJoin',2992,1550,1.15],['lakeJoin',1940,-310,1.45],
          ['upperJoin',1240,-948,1.7],['saddleWest',2000,-540,.84],['windbreak',2560,-870,1],
          ['ridgeGates',448,-699,1.29],['ridgePorch',322,-711,3.8],['ridgeOrchard',568,-662,2.4],
          ['deerWatch',488,-931,2.95],['deerWest',416,-945,2.4],['deerEast',566,-949,2.4],
          ['lagoonNorth',272,1204,2.4],['lagoonSouth',536,1452,2.4],['millSeat',900,1440,2.4],['fieldSeat',1344,1188,2.4],['orchardSeat',1392,1492,2.4],['palmSeat',1920,1452,2.4],['channelLanding',2296,1168,2.4],['westClubBench',2952,1420,2.4],['northSeat',3160,1380,2.4],['westLoop',3376,1488,2.4],['eastSeatLoop',3784,1492,2.4],['beaconSeat',4104,1364,2.4],['capeSeat',4236,1272,2.4],
          ['fallsHead',1125,-1290,2.1],['fallsFoot',1112,-1164,2.2],['iceBowl',1214,-1064,.88],['icePeak',1108,-1604,.87],['icePines',932,-1220,1.52],['iceTrail',1210,-866,1.5],
          ['iceSpan',1300,-804,2.6],['lowerSpan',1264,-640,2.6],['dungeonToe',1712,-906,1.22],['caveToe',816,-968,1.2],
          ['summitLookout',1124,-920,2.2],
          ['lowerGate',2412,1280,2.1],['lodgeTrail',490,-842,.83],['estuaryWide',2100,260,.114],['farmNeck',868,807,1.58],['ridgeLodge',492,-848,2.1],['formerLodge',984,48,1.53],['strait',2400,238,.41],['riverMouth',2360,-53,1.36],['estateSailing',2230,708,1.25],['tideGate',2400,735,1.46],['soundExit',2410,1338,.8],['fairway',2310,1064,.242],['northBay',2320,-1140,.72],['lowerLake',1980,-274,1.08],['outfall',2340,-60,1.55],['habitats',3060,542,1.04],['keep',2710,538,1.43],['westCourt',2550,552,2],['eastCourt',2872,552,2],['zooGate',3228,584,1.9],['zooSeat',3052,450,2.4],['memorialWalk',2752,607,2.3],['picnicWay',3120,632,1.65],['poolWalk',3980,663,2],['resortBend',4112,681,2.4],['parkTransfer',4324,636,2.4],['eastDeck',4144,814,1.55],['tramWest',3072,1092,1.9],['arenaBowl',3296,-348,.73],['arenaDoor',3296,-130,2.4],['snowDetail',1120,-1300,.9],['cascadeDetail',1100,-1190,1.75],['resortSand',3344,946,1.1],['resortSurf',3640,980,1.45],['villaPath',2016,951,1.6],['deltaFork',2768,1256,2.1],['quayBenches',2016,608,1.35],['eastBelt',4776,34,.78],['estateTrees',2016,1004,.91],['highFork',1960,-640,1.5],['tramEast',3900,1092,1.9],['tramBeach',3576,1090,2],['resortPier',3700,1064,2],['resortWest',3008,1024,1.55],['resortShore',4144,996,1.45],['pitchLive',3296,-348,.88],['arenaGoal',3296,-362,.87],['arenaShot',3296,-362,.87],['arenaSave',3296,-362,.87],['northCrown',1154,-1810,1.9],['westCrown',427,-1458,1.52],['saddleFork',2420,-815,1.02],['westExpress',2612,-410,1.06],['eastExpress',3948,-348,1.14],['westGate',2848,-348,1.14],['saddleEdge',2030,-860,.89],['capeTrees',475,1030,1.2],['rimTrees',274,-487,1.51],['riverWalk',1290,-754,1.04],['lakeDeck',1124,-913,1.78],['liftWalk',772,-786,1.01],['glacier',1112,-1232,.99],['range',1120,-1240,.226],['iceGate',816,-952,1.56],['vaultGate',1712,-867,1.34],['mountainPass',1232,-920,.39],['oldGate',1124,55,1.28],['forecourt',556,226,1.48],['civicBlock',480,202,.49],['bluffSurf',4536,1144,.64],['beachFront',5200,1212,.29],['pierLanding',5200,1390,.53],['stalls',5096,1100,1.08],['duneTurn',5680,875,.55],['eastShore',5200,276,.197],['westBank',4900,464,.75],['eastBank',5512,484,.76],['point',5636,164,.56],['frontage',1268,-248,.64],['lowerRidge',1160,-424,.235],['estateJoin',2128,884,.57],['basin',1320,932,.35],['orchardRoad',864,1012,.49],['southern',2340,1100,.106],['capeJoin',2792,1228,.42],['slips',3640,1200,.28],['cable',756,-780,.39],['valley',1312,-368,.37],['ridgeFull',1136,-892,.117],['eastCoast',5740,608,.25],['eastBluff',5160,124,.18],['sailJoin',4100,1090,.6],['gardensJoin',2460,1032,.7],['spine',2320,-688,.31],['peninsula',2680,1150,.26],['campusFull',3296,-668,.18],['orchardLane',648,-86,1.14],['venues',2144,360,.74],['venueShore',2296,390,.92],['studioParking',2300,288,2],['clubParking',2300,462,2],['venueLanding',2326,552,2],['soundBridge',2400,556,2],['soundNorth',2400,132,2],['soundGarden',2520,556,1.4],['northVenues',2144,246,1.36],['southVenues',2144,488,1.34],['orchards',1444,510,1.35],["summit",1120,-1050,.163],["snowline",900,-1244,.43],["northVillage",400,-732,.82],["gorge",1312,-810,.78],["gateNorth",3296,-96,1.05],["westTrail",2752,-470,.5],["eastTrail",3820,-426,.42],["airPort",3284,-1068,.45],["arrivals",3284,-824,.95],["apronNorth",3170,-1162,.76],["interchange",2800,84,1.22],["headland",3296,-348,.45],["stadiumLake",5200,530,.47],["deckNorth",5200,410,1.34],["sportsCoast",4460,-360,.076],["eastYards",1808,376,.85],["gardenCourt",1464,280,1.52],["hillRow",157,-420,1.7],['lagoon',436,1000,.56],['cape',432,1088,1.3],["cloisters",2720,548,.89],['homesEast',3968,466,1.85],['schoolLane',3548,463,1.45],['narrows',4320,-145,.6],['lookout',4232,-176,1.3],['artsWalk',348,204,1.25],['gateway',4240,-54,.25],['finance',874,508,1.22],['exchangeWalk',816,506,2.1],['bankWalk',922,500,2.1],['birdbaths',896,566,2.5],['retail',496,448,1.39],['cafeCorner',390,458,2.4],['cinemaGate',2080,315,2.2],['studioGate',2216,320,2.2],['clubGate',2212,535,2.2],['cabaretGate',2080,530,2.2],['islands',3300,-320,.066],['theatrePark',304,99,1.56],['transfer',200,393,1.55],['bluff',172,-466,1.42],['bay',612,-456,1.46],['west',1150,348,.2],['arts',266,169,.78],['lane',1176,326,.78],
          ['civicPark',564,222,.76],['stationPlaza',168,298,1.36],['pierPark',1074,584,.8],
          ['eastBlocks',1944,380,.45],['hillside',404,-352,.5],['waterwalk',568,502,.8]];
        if(selectedViews.includes('beachBoarding')){
          const trips=[];
          for(const [from,to] of [[2,3],[2,0],[3,0]]){
            const j={line:town.throughTramLine,from,to,service:'tram',destination:to?'beach':'station',boardOffset:-16};
            town.reserveDeparture(j,0,trips);
            trips.push(j);
          }
          for(const [label,hour] of [['day',12],['night',22]]){
            for(const [name,offset] of [['approach',-3],['exit',-1.68],['entry',-.72],['seated',-.2],['away',1]]){
              const time=town.throughTramCalls[3].departure+offset;
              if(town.throughTramAt(time).stopped!== (offset>=-2 && offset<0))throw Error('Tram dwell drift');
              c.reset();paint(3576,1085,time,'none',hour,3.8,false,'',new Map(),undefined,true,new Map(),trips);
              frames['boarding-'+name+'-'+label]=canvas.toDataURL();
            }
          }
        }
        if(selectedViews.includes('westLookout')){
          const panel=document.createElement('div');
          panel.popover='manual';document.body.append(panel);
          const bounds={x:600,y:1200,w:1520,h:1000};
          let picked,focus;
          const finder=town.wayfinder(panel,bounds,lots,new Map([['farm','Farm']]),
            document.createElement('select'),()=>{},(id,view)=>{picked=id;focus=view},()=>{});
          finder.openSearch();
          finder.update({x:0,y:0,w:20,h:20},12,new Map(),{x:0,y:0},false);
          const chart=panel.querySelector('canvas'),rect=chart.getBoundingClientRect();
          frames.westChart=chart.toDataURL();
          for(const [x,y,id] of [[384,780,'tidalGardens'],[432,880,'tidalGardens'],[870,816,'farm']]){
            picked=focus=undefined;
            chart.dispatchEvent(new MouseEvent('click',{
              clientX:Math.round(rect.left+(2*x-bounds.x)*rect.width/bounds.w),
              clientY:Math.round(rect.top+(2*y-bounds.y)*rect.height/bounds.h)
            }));
            if(picked!==id||!focus||Math.abs(2*x-focus.x)>focus.w/2||Math.abs(2*y-focus.y)>focus.h/2)
              throw Error('Crossing outside requested view at '+x+','+y);
          }
          panel.remove();
        }
        if(selectedViews.includes('pierPiles')){
          const panel=document.createElement('div');
          panel.popover='manual';document.body.append(panel);
          const bounds={x:8200,y:0,w:4000,h:3500};
          let picked='';
          const finder=town.wayfinder(panel,bounds,lots,new Map([['farm','Farm']]),
            document.createElement('select'),()=>{},id=>{picked=id},()=>{});
          finder.openSearch();
          finder.update(bounds,12,new Map(),{x:0,y:0},false);
          const chart=panel.querySelector('canvas'),rect=chart.getBoundingClientRect();
          frames['beachChart']=chart.toDataURL();
          for(const [x,y] of [...town.lookoutSeats,...town.duneShades.map(p=>[p.x,p.y]),[4876,1020]]){
            picked='';
            chart.dispatchEvent(new MouseEvent('click',{
              clientX:Math.round(rect.left+(2*x-bounds.x)*rect.width/bounds.w),
              clientY:Math.round(rect.top+2*y*rect.height/bounds.h)
            }));
            if(picked!=='southBeach')throw Error('Incorrect chart destination at '+x+','+y);
          }
          panel.remove();
          const probe=document.createElement('canvas').getContext('2d');
          const sand=new Path2D(town.beachSand),pier=new Path2D(town.pierOutline);
          for(const {x,y} of town.duneShades)
            if(!probe.isPointInPath(sand,x,y))throw Error('Missing dune on chart');
          for(const [x,y] of town.lookoutSeats)
            if(!probe.isPointInPath(pier,x,y))throw Error('Missing lookout on chart');
          for(const [x,y] of [[5200,1690],[5270,1616],[5970,642]])
            if(probe.isPointInPath(sand,x,y)||probe.isPointInPath(pier,x,y))throw Error('Beach extends into open water');
        }
        const airTimes={northApronLight:1,eastApronLight:2,northTaxiLight:3,soundHullLight:0,
          riverBoatLight:town.launchTime(2396,352)};
        views.push(['northApronLight',2916,-1228,2.7],['eastApronLight',3590,-1228,1.3],
          ['northTaxiLight',3205,-1308,2],['soundHullLight',3343,1272,3.8],['riverBoatLight',2396,352,4]);
        for(const [name,time,isRescue] of [['medicalPadLight',1,true],['patrolPadLight',1,false],
          ['bankPickupLight',17.6,false],['sandPickupLight',46,true]]){
          const pose=isRescue?town.rescueFlight(time,lots):town.policeFlight(time,lots,town.policeHeight);
          airTimes[name]=time;
          views.push([name,pose.x/2,(pose.y-pose.altitude/2-20)/(2*town.groundPitch),3.1]);
        }
        for(const kind of ['ferry','tug']){
          const route=town.sailings.find(r=>r.kind===kind);
          const time=route.period*1.24-route.offset;
          const {x,y}=town.sailingAt(route,time);
          airTimes[kind+'Light']=time;views.push([kind+'Light',x,y-14,4]);
        }
        if(selectedViews.some(name=>['touchdownLight','gateJetLight','gateExitLight','gateArrivalLight'].includes(name))){
          const [cx,,span]=lots.airport;
          const middle=((cx-span/2)/(span/544)+192)/96;
          for(let t=middle;t<180;t+=.1){
            const pose=town.flight(t,lots.airport,width);
            if(t!==middle && pose.serviceTime<2)continue;
            const name=t===middle?'touchdownLight':'gateJetLight';
            airTimes[name]=t;views.push([name,pose.x/2,pose.y/2,1.65]);
            if(t!==middle){
              for(const [key,dt] of [['gateArrivalLight',-3.1],['gateExitLight',5.9]]){
                airTimes[key]=t+dt;
                views.push([key,pose.x/2,pose.y/2,1.45]);
              }
              break;
            }
          }
        }
        const pickups=views.filter(([name])=>selectedViews.includes(name)&&
          ['lakeAxis','lakeCourtWest','lakeCourtEast','westParking','eastParking','peakParking','cityCourt','airportWest','studioParking','clubParking'].includes(name));
        if(pickups.length){
          let frame=0;
          const curb=pickups.some(([name])=>name==='studioParking'||name==='clubParking');
          for(const second of (curb?[1,16,22,28,32,49,56,70,95,108,119]:[1,14,20,30,44,62])){
            while(frame<second*30){
              city.parking.advance(1/30,[]);
              const car=city.parking.shoreCar();
              city.vehicles.advance(1/30,[],car?[car]:[]);
              frame++;
            }
            for(const [name,x,y,z] of pickups){
              c.reset();paint(x,y,second,'none',second===44?22:12,z);
              frames[name+'-drive'+second]=canvas.toDataURL();
            }
          }
        }
        if(selectedViews.includes('harborHelms')){
          for(const [i,route] of town.sailings.entries()){
            const t=route.period*.24-route.offset+route.period;
            const {x,y}=town.sailingAt(route,t);
            for(const [label,hour] of [['day',12],['night',22]]){
              c.reset();paint(x,y-17,t,'none',hour,4.2);
              frames['helm-'+i+'-'+label]=canvas.toDataURL();
            }
          }
        }
        for(const [name,x,y,z] of views){
          if(selectedViews.length && !selectedViews.includes(name))continue;
          for(const [label,hour,defaultTime] of [['day',12,1],['night',22,4]]){
            const t=airTimes[name]??({ambulanceLight:1.55,fireRunLight:4,depotRunLight:3.75,responseLight:13.6})[name]??defaultTime;
            if(name.endsWith('Parking')||name==='airportWest'||name==='cityCourt')city.parking.advance(3,[]);
            c.reset();paint(x,y,t,'none',hour,z);
            frames[name+'-'+label]=canvas.toDataURL();
            if(name==='substitution'){
              const match=town.stadiumGame();
              match.join('guest',5);
              for(const second of [9,16,24,28]){
                if(second===24)match.leave('guest',20);
                c.reset();paint(x,y,second,'none',hour,z,false,'',new Map(),undefined,true,new Map(),[],match);
                frames[name+'-'+second+'-'+label]=canvas.toDataURL();
              }
            }
            const crossingTime=(i,leg)=>town.spans[i].windows[leg].reduce((a,b)=>(a+b)/2);
            const visitTime={yachtNorth:crossingTime(0,0),yachtSouth:crossingTime(1,1),shuttleCabin:6,riverLaunch:town.launchTime(2396,352),riverTurn:town.launchTime(2412,512),
              launchBridge:town.launchTime(2464,266),launchReturn:town.launchTime(2428,332),ringRelease:3,ringWin:1.75,ringMiss:8,netEast:56.68,netWest:20.68,keeperCatch:32.55,cornerFlag:56.86,midfield:4,finalThird:55.5,homeFans:57.2,awayFans:57.2,trackFinish:14,arenaGoal:56.6,arenaShot:20.6,arenaSave:32.6,soundHelm:0,soundMast:0,soundSea:116,soundDeparture:4,soundTurn:20,soundFleet:11,shuttleRun:6,shuttleStop:12.4,paddlePair:19,rescueCrew:54.64,sailCrew:31,clubRental:19,clubSailing:30,clubRescue:54,outerRescue:54+3*town.launchPeriod}[name];
            if(visitTime!==undefined){
              c.reset();paint(x,y,visitTime,'none',hour,z);
              frames[name+'-moving-'+label]=canvas.toDataURL();
            }
            if(name==='shuttleStop'){
              for(const second of [13.5,14,14.5]){
                c.reset();paint(x,y,second,'none',hour,z);
                frames[name+'-turn-'+second+'-'+label]=canvas.toDataURL();
              }
            }
            if(name==='seaRider'||name==='shoreCrew'){
              const moments=name==='seaRider'?[0,3.65,7.3,10.96]:[.7,6.6,8.7,10,10.8];
              for(const second of moments){
                const rider=name==='seaRider'?town.skiPose(second):null;
                c.reset();paint(rider?rider.x:x,rider?rider.y-6:y,second,'none',hour,rider?6:z);
                frames[name+'-'+second+'-'+label]=canvas.toDataURL();
              }
            }
            const ship={marketRun:3,quayRun:5,basinRun:2}[name];
            if(ship!==undefined){
              const route=town.sailings[ship];
              let sec=0;
              while(sec<route.period){
                const p=town.sailingAt(route,sec);
                if(Math.abs(p.x-x)<1 && p.y<870)break;
                sec+=.04;
              }
              if(sec>=route.period)throw Error('Unreached quay '+name);
              c.reset();paint(x,y,sec,'none',hour,z);
              frames[name+'-pass-'+label]=canvas.toDataURL();
            }
            if((name==='farmSpan'||name==='lagoonSpanWest')&&label==='day'){
              const route=town.sailings[2];
              for(const dx of [-70,0,70]){
                let t=0;
                while(t<route.period && Math.abs(town.sailingAt(route,t).x-x-dx)>1)t+=.05;
                c.reset();paint(x,y,t,'none',hour,z);
                frames[name+'-transit'+dx]=canvas.toDataURL();
              }
            }
            if((name==='ferryMain'||name==='ferryVilla')&&label==='day'){
              const start=name==='ferryMain'?28:12;
              for(const dt of [.5,2,3.5]){
                c.reset();paint(x,y,start+dt,'none',dt===3.5?22:12,z);
                frames[name+'-dock'+dt]=canvas.toDataURL();
              }
            }
            if(['matWest','matEast','matShore','surfLoop','fishGate','fishPool','fishFoot','beaconBeach','beaconBank','beaconBight','beaconPoint','beaconCape','slipTips','clubRise','clubCove','clubRim','clubJoin','gardenBank','saltJoin','inletHead','inletPass','inletRocks','inletPoint','quayBank','lowCreek','hillToe','ridgeSeam','ridgeJoin','airNorth','arenaCove','shelfReef','tideTerrace','tideJoin','tideBend'].includes(name) && label==='day'){
              c.reset();paint(x,y,t+1.9,'none',hour,z);
              frames[name+'-surge']=canvas.toDataURL();
            }
            if(name==='beaconWalk' && label==='night'){
              for(const sec of [0,1.8,3.65,5.48]){
                c.reset();paint(x,y,sec,'none',22,z,false,sec===3.65?'rain':'');
                frames[name+'-turn'+sec]=canvas.toDataURL();
              }
            }
            if(games&&label==='day'&&(name==='pitchClub'||name==='hoopClub')){
              // Locate actual contacts in the running fixture, independent
              // of which team scores first or the chosen kickoff offset.
              const football=name==='pitchClub',site=football?'football':'court';
              const game=roster.stage(site,200);
              const phases={};
              for(const attempt of town.possessions(football,town.matchSeed(game))){
                const contact=game.start+attempt.contact;
                if(attempt.lane.intercept){
                  const steal=game.start+attempt.start+attempt.lane.cutTime;
                  phases.press??=steal-.24;
                  phases.steal??=steal;
                  phases.counter??=steal+.72;
                  continue;
                }
                if(attempt.recovery?.pickup.slot%2===1){
                  const pickup=contact+attempt.recovery.seconds;
                  phases.forward??=pickup;
                  phases.outlet??=(pickup+game.start+attempt.end)/2;
                  phases.restart??=game.start+attempt.end;
                }
                if(attempt.retained){
                  phases.chase??=contact+attempt.recovery.seconds*.6;
                  phases.rebound??=contact+attempt.recovery.seconds;
                  phases.followup??=game.start+attempt.end+.65;
                }
                if(football){
                  if(attempt.scored)phases.goal??=contact;
                  else {
                    phases[attempt.team?'south':'save']??=contact;
                    phases.recover??=contact+attempt.recovery.seconds;
                    phases.deflect??=contact+attempt.recovery.seconds*.36;
                  }
                }else if(attempt.scored)phases[attempt.points===3?'three':'score']??=contact;
                else if(!phases.miss)Object.assign(phases,{miss:contact,grab:contact+attempt.recovery.seconds,land:contact+1.03});
              }
              if(Object.keys(phases).length<4)throw Error('Insufficient contacts for '+site);
              for(const [phase,sec] of Object.entries(phases)){
                c.reset();paint(x,y,sec,'none',hour,z);
                frames[name+'-'+phase]=canvas.toDataURL();
              }
            }
            if(games&&label==='day'&&(name==='resortMatch'||name==='tableMatch')){
              for(const sec of [1.5,4.4,151,162]){
                c.reset();paint(x,y,sec,'none',hour,z);
                frames[name+'-play'+sec]=canvas.toDataURL();
              }
            }
            if(games&&label==='day'&&name==='poolClub'){
              for(const sec of [1,6,13.8,20,29,46,53]){
                c.reset();paint(x,y,sec,'none',hour,z);
                frames[name+'-heat'+sec]=canvas.toDataURL();
              }
            }
            if(name==='netPlay' && label==='day'){
              const sets=town.fixture(0),first=sets[0].strokes;
              const rally=first.find(s=>!s.serve);
              const change=first.find(s=>s.games[0]+s.games[1]===1);
              let end=0;
              for(const [i,set] of sets.entries()){
                if(i)end+=sets[i-1].strokes.at(-1).after[0][1]*set.strokes[0].before[0][1]<0?8:2;
                end+=set.duration;
              }
              for(const [phase,sec] of Object.entries({serve:first[0].start,return:rally.start,
                bounce:rally.start+rally.timeToBounce,change:change.start-5.2,
                next:sets[0].duration+12,finish:end+2.4})){
                c.reset();paint(4220,184,sec,'none',hour,1.39);
                frames[name+'-'+phase]=canvas.toDataURL();
              }
            }
            if(name==='swingGate' && label==='day'){
              for(const sec of [6.2,7.5,8,14.4,15.5,16]){
                c.reset();paint(x,y,sec,'none',hour,z);
                frames[name+'-transfer-'+sec]=canvas.toDataURL();
              }
            }
            if(name==='volleyMatch' && label==='day'){
              for(const sec of [.48,2.4,4.08,4.5,5.1,143.5]){
                c.reset();paint(x,y,sec,'none',hour,z);
                frames[name+'-rally-'+sec]=canvas.toDataURL();
              }
            }
            if(label==='day' && (name==='channelSouth'||name==='channelNorth')){
              const [outbound,inbound]=town.spans[Number(name==='channelSouth')].windows;
              const delta=name==='channelSouth'?2.4:1;
              for(const [stage,time] of [['wake',outbound[1]+delta],['inbound',inbound[0]-delta]]){
                c.reset();paint(x,y,time,'none',hour,z);
                frames[name+'-'+stage]=canvas.toDataURL();
              }
            }
            if(label==='day' && (name==='northLift'||name==='southLift')){
              const [outbound,inbound]=town.spans[Number(name==='southLift')].windows;
              for(const [stage,time,h,sky] of [
                ['rise',outbound[0]-1,12,''],['pass',outbound[1]-1.2,12,''],
                ['return',(inbound[0]+inbound[1])/2,22,'rain'],['close',inbound[1]+1,22,''],
              ]){
                c.reset();paint(x,y,time,'none',h,z,false,sky);
                frames[name+'-'+stage]=canvas.toDataURL();
              }
            }
            if(label==='day' && (name.endsWith('Light') || ['cityShine','livePitch','netPlay','poolClub','hoopClub','pitchClub','tennisRow','schoolRun','courtEntry','campusStrip','shopA','shopC','shopF','pierTurn','tramWest','tramBoard','diningGate','diningTables','returnEast','returnWest','swimEdge','swimAccess','fishJoin','fishPool','fishWest','fishEast','westLink','westSill','eastSill','eastLink','parkN','parkS','marketBench','parkSpine','lakeAxis','lakeWestEnd','shoreSeats','lakeCentre','westArm','eastArm','westMouth','eastMouth','arrivalWide','northSlot','pickupTop','arrivalBench','fanPlaza','fanCross','fanLink','ovalEntry','ovalWest','ovalSouth','ovalRing','fanWest','fanEast','courtOne','courtThree','courtRow','tennisPark','capeSeats','capeBend','capeGateE','capeGateW','capeWest','lakeZebra','seaTerrace','duneDeck','duneEntry','duneHead','duneGate','duneOverview','surfLoop','rackTurn','rackReturn','matShore','pierSeat','surfNight','cafeExit0','courtEntry1','marketFront','courtLink3','westLookout','waterPosts','lagoonFoot','farmJunction','lightJetty','lightFork','grainBench','millBench','coveBench','orchardBench','linkGravel','quayFork','marshBend','marshBench','gardenSeat','duckEast','duckWest','beaconWalk','clubWalk','berthLines','berthLights','berthWest','berthEast','quayWestGate','quayEastGate','duneJoin','strandJoin','pierWash','pierPiles','duneFork','capeMarket','westLakeBend','eastLakeBend','channelSeat','channelCross','beachLamp','beachFoam','upperDeck','bendDeck','inletDeck','outflowDeck','eastRiverDeck','westDeck','fairDeck','forestVerge','estateEast','terraceWell','tramVerge','fallsLip','creekUpperRail','fireBasin','orchardJoin','fairJoin','upperForestJoin','lowerForestJoin','airportVerge','lakeBankNorth','lakeBankSouth','lakeOutlet','lakeFoot','orchardBays','valleyGarden','creekBend','creekLanding','deerWatch','lakeDeckWest','lakeDeckEast','lakeBridge','spurNorth','spurTip','spurPalm','spurShore','spurReeds','bendNorth','bendPair','bendSouth','bendMouth','rescueWest','rescueEast','sunLane','sunEast','sunMouth','sunRows','strandWest','strandPier','strandInner','strandEast','fringeEast','fringeWest','surfJoin','surfWestRack','surfEastRack','volleyNet','volleyFan','volleyScore','beachBasket','cafeRail','stallSide','pierSeat','pierWake','pierJoin','eastSeats','eastRamp','eastDune','gateSeats','gateBend','gateGreen','tennisNet','tennisGates','tennisNorth','seaTerrace','lakeIn','lakeOut','courtEast','courtWest','courtSouth','lakeEastBend','lakeWestBend','lakeZebra','duneShade','duneBank','pierFoot','coveEntry','coveTip','beachUpperTurn','beachLowerTurn','beachTrestle','groveMouth','botanicGate','botanicFront','villaThreshold','villaGrove','tideHedge','marketWest','produceEast','marketPier','marinaExit','marinaLights','marinaLanding','freightPad','freightEdge','freightTurn','lightJetty','lagoonSpan','produceGate','farmRide','farmCross','millDoor','millSweep','stallRows','duckWest','duckEast','gardenSeam','gardenSeat','bluffRocks','bluffTrees','bluffCrest','quayEast','slipTips','sailingDeck','tramBorder','pierRails','tideEast','tidePier','resortSurf','fishingDeck','squareWalk','streamBend'].includes(name))){
              if(name.endsWith('Light')||name==='cityShine'){
                for(const [suffix,solar,weather] of [['morning',8,''],['afternoon',16,''],['wet-night',22,'rain']]){
                  c.reset();paint(x,y,t,'none',solar,z,false,weather);
                  frames[name+'-'+suffix]=canvas.toDataURL();
                }
              }
              for(const sky of ['','rain','fog','snow']){
                c.reset();paint(x,y,t+.85,'none',hour,z,false,sky);
                frames[name+'-'+(sky||'motion')]=canvas.toDataURL();
              }
            }
            if(name==='rider'){
              const seen=new Set();
              for(let sec=1;sec<2400 && seen.size<6;sec+=.25){
                for(const r of city.cyclists(sec)){
                  const key=r.ride?(r.vertical?r.dir>0?'south':'north':r.dir>0?'east':'west'):r.vertical?'walkNS':'walkEW';
                  if(seen.has(key))continue;
                  seen.add(key);
                  c.reset();paint(r.x/2,r.y/2,sec,'none',hour,6,false,label==='night'?'rain':'');
                  frames[name+'-'+key+'-'+label]=canvas.toDataURL();
                }
              }
              if(seen.size!==6)throw Error('Missing bike views '+[...seen]);
            }
            if(name==='farmRide' && label==='day'){
              for(let sec=0;sec<1200;sec+=.25){
                if(!city.cyclists(sec).some(r=>r.ride && r.vertical && r.x===1688 && Math.abs(r.y-1912)<12))continue;
                c.reset();paint(x,y,sec,'none',hour,z);
                frames[name+'-rider']=canvas.toDataURL();break;
              }
            }
            if(label==='day' && ['ridgeLodge','estateSailing','tideGate','lowerGate','soundExit'].includes(name)){
              const at={ridgeLodge:8,estateSailing:6,tideGate:town.spans[0].windows[0][1]-1.2,lowerGate:town.spans[1].windows[0][1]-1.2,soundExit:28}[name];
              c.reset();paint(x,y,at,'none',hour,z);
              frames[name+'-motion']=canvas.toDataURL();
            }
            if(['streamBend','valleyFlow','inletDeck','glacier','riverWalk','iceGate','vaultGate'].includes(name) && label==='day'){
              c.reset();paint(x,y,t+.35,'none',hour,z);
              frames[name+'-flow']=canvas.toDataURL();
            }
          }
        }
        return frames;
      }
      if(campus){
        if(city.vehicles.fleets[3][0].lane.points[0].y < -300){
          const car=city.vehicles.fleets[3][0];
          for(let tick=0;tick<=65*30;tick++){
            const p=car.lane.points[Math.floor(car.position)];
            for(const [id,x,y] of [['bend',-54,-249],['enter',-54,-218],['below',-56,-175],['exit',10,27.5],['clear',48,27.5]]){
              if(Math.hypot(p.x-x,p.y-y)>1 || frames[id])continue;
              canvas.width=640;
              c.reset();paint(y<0?-48:16,y<0?-218:16,tick/30,'none',22,2);
              frames[id]=canvas.toDataURL();
            }
            city.vehicles.advance(1/30,[]);
          }
          for(const id of ['bend','enter','below','exit','clear'])if(!frames[id])throw Error('Missing tunnel capture '+id);
        }
        // Follow the ferry in the inner harbor east of the farm lane.
        const ferry=town.sailings[2];
        let time=0;
        while(time<ferry.period && Math.abs(town.sailingAt(ferry,time).x-1120)>1)time+=.04;
        if(time>=ferry.period)throw Error('Missing western ferry crossing');
        for(const dt of [-2,0,2]){
          c.reset();paint(1120,900,time+dt,'none',12,1.58);
          frames['span'+dt]=canvas.toDataURL();
        }
        for(const [name,x,y,z] of [['poolRoad',3956,660,1.3],['farmLink',868,1030,.65],['farmBus',852,661,1.3],['campus',3910,548,.36],['parkGate',4340,520,1.02],['homesEast',3968,466,1.85],['farmGate',1080,1350,1.1],['sound',3616,1320,.3],['clubhouse',3104,1296,1.85],['sails',3472,1280,1.05],['light',4032,1440,1.6],['wood',4320,-145,.6],['outer',5752,434,.6],['delta',1440,1336,.16],['mills',1180,1360,.7],['reef',400,1340,.65],['wetland',2050,1320,.58],['pass',1950,-243,.48],['lake',1956,-287,1.15],['landing',2092,46,1.6],['hillmouth',2,-286,1.34],['hillpass',792,-352,1.55],['hillcoast',16,-118,.65],['hills',400,-350,.52],['hillwest',155,-392,1.8],['hillpark',406,-269,1.6],['hillbridge',260,-152,2],['islands',3300,-320,.132],['south',5200,1176,.21],['marketwalk',5096,1100,1.55],['jetty',5200,1460,.69],['southroad',5160,888,.75],['dunes',5480,1300,.9],['arena',3296,-348,.24],['stands',3296,-96,1.3],['tennis',4320,180,.72],['apron',3284,-1068,.28],['ridge',1240,-204,.47],['cove',4400,866,.63],['runners',5220,-160,1.6]]){
          canvas.width=name==='islands'?1920:960;
          for(const [label,hour,t] of [['day',12,1],['night',22,4]]){
            c.reset();paint(x,y,t,'none',hour,z);
            frames[name+'-'+label]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(games){
        const {lot:[cx,base,,h],art:[,ah]}=town.eastLots.airport;
        const views={library:[3414,548,4.6],surf:[2676,195,5],rescue:[3872,199,5],clock:[cx,base+h*(73/ah-1),1.85],entrance:[cx,base+h*(111/ah-1),.85]};
        for(const [name,[x,y,z]] of Object.entries(views)){
          for(const [key,hour,t,sky,amount] of [['day',10.25,10,'',0],['night',22.75,12,'',1],['rain',18.6,14,'rain',.5]]){
            c.reset();
            const openings=new Map(['3388/568','3440/568','2676/216','3872/220'].map(k=>['home/'+k,amount]));
            paint(x,y,t,'none',hour,z,false,sky,openings);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        for(const id of ['court','football']){
          const [x,y,w,h]=lots[id];
          for (const t of [0,1.4,2.4,3,4,5,8]){
            c.reset();paint(x/2,(y-h/2)/2,t,'none',13,2.1);
            frames[id+'-'+t]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(pond){
        for(const [name,x,y,z] of [['lot',1136,467,1.76],['deck',1156,472,3.35]]){
          for(const [key,hour,t,sky] of [['day',13,10,''],['night',23,12,''],['rain',18.6,14,'rain'],['walk',13,9,''],['entry',13,8,''],['exit',13,10,'']]){
            c.reset();
            paint(x,y,t,'none',hour,z,false,sky,new Map(),({walk:.5,entry:.12,exit:.88})[key]);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(crowns){
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        const views={campus:[3756,404,5],produce:[808,743,3.8],quay:[865,713,1.93],garden:[1516,464,3.5],cafe:[1410,259,4]};
        for(const id of ['tower','tech','market','hall']){
          const [x,y,w]=chart[id],h=town.facadeHeight(id,chart)+town.cityRise(id);
          views[id]=[x,y-town.setback(id)-(h-13)/town.groundPitch,Math.min(6,425/w)];
        }
        for(const [name,[x,y,z]] of Object.entries(views)){
          for(const [key,hour,t,sky] of [['day',13,10,''],['night',23,12,''],['rain',18.6,14,'rain']]){
            c.reset();paint(x,y,t,'none',hour,z,false,sky);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(minis){
        const views={quay:[865,713,1.93],fish:[808,687,3.8],fruit:[923,742,3.8],ridge:[557,-44,2.52],
          north:[742,-43,2.48],east:[1166,292,3.6],spring:[1262,212,3.8],south:[1166,385,3],
          pavilion:[600,70,2.55],cafeSquare:[1464,285,1.98],orchard:[1444,502,1.65],
          glass:[1516,464,3.5],nursery:[1370,551,3.5]};
        for(const [name,[x,y,z]] of Object.entries(views)){
          for(const [key,hour,t,sky,amount] of [['day',13,10,'',0],['night',23,12,'',1],['rain',18.6,14,'rain',.5]]){
            c.reset();
            const openings=new Map([...town.residences,...town.greenhouseGates].map(({x,y})=>['home/'+x+'/'+y,amount]));
            paint(x,y,t,'none',hour,z,false,sky,openings);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(lamps){
        const views={civic:[655,290],fire:[1216,580],bank:[410,465],homes:[1216,165],
          shore:[3610,680],terminal:[3150,140],park:[3030,360],east:[1800,368]};
        for(const [id,[x,y]] of Object.entries(views)){
          for(const [key,hour,sky] of [['day',13,''],['night',23,''],['rain',22,'rain']]){
            c.reset();
            paint(x,y,11,'none',hour,1.8,false,sky);
            frames[id+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(eastern){
        for(const site of ['borough','redstreet','trailers','island','vice','base']){
          const {lot:[cx,base,w,h]}=town.eastLots[site];
          if(site==='vice')for(const t of [0,.19,.41]){
            c.reset();
            paint(cx,base-h*.89,t,'none',13,450/w,false);
            frames['fans-'+t]=canvas.toDataURL();
          }
          for(const [key,hour,t,sky] of [['day',13,0,''],['night',23,2,''],['rain',18.6,9,'rain']]){
            c.reset();
            paint(cx,base-h*.5,t,'none',hour,Math.min(445/w,250/(h*town.groundPitch)),false,sky);
            frames[site+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(airfield){
        const {lot:[cx,base,w,h],art:[aw,ah]}=town.eastLots.airport;
        const views={hangars:[52,96,1.56],tower:[145,87,1.6],hall:[272,95,1.5],
          east:[424,98,.74],freight:[409,100,1.75]};
        for(const [name,[u,v,z]] of Object.entries(views)){
          for(const [key,hour,t,sky,theme] of [['day',13,0,'','none'],['night',23,2,'','none'],
            ['rain',18.6,9,'rain','none'],['snow',11,5,'snow','christmas']]){
            c.reset();
            paint(cx+w*(u/aw-.5),base+h*(v/ah-1),t,theme,hour,z,false,sky);
            if(key==="day"){
              // A missing wall cache still leaves all the live panes on the pavement.
              const pixels=c.getImageData(160,80,640,380).data;
              let steel=0;
              for(let i=0;i<pixels.length;i+=4) if(pixels[i]<75 && pixels[i+2]>pixels[i]+20) steel++;
              if(steel<640*380*.05) throw new Error("Missing airport facade in "+name);
            }
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(roofs){
        c.reset();
        paint(1216,165,11,"none",13,2.4);
        frames["homes-crossing"]=canvas.toDataURL();
      }
      if(roofs||services||transport||offices||landmarks||retail||institutions){
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        const sites=roofs?['depot','fire','studio','cinema','cafe','restaurant','suburb','hotel','homes']:institutions?['school','base','prison']:retail?['bank','cafe','restaurant']:landmarks?['hall','hotel','theatre']:offices?['exchange','brokerage','tower','tech','market','arcade']:
          transport?['station','depot','fire']:['hospital','police'];
        for(const id of sites){
          const [x,y,width]=chart[id],base=y-town.setback(id);
          const h=town.facadeHeight(id,chart)+town.cityRise(id);
          for(const [key,hour,t,sky] of [['day',13,11,''],['night',23,11,''],['rain',18.6,14,'rain'],['deck',13,0,'']]){
            c.reset();
            const roof=key==='deck';
            paint(x,base-h*(roof?.89:.54)/town.groundPitch,t,'none',hour,
              roof?395/width:Math.min(390/width,215/h),false,sky);
            frames[id+'-'+key]=canvas.toDataURL();
          }
          if(id==='cafe')for(const t of [0,.45,.9]){
            c.reset();
            paint(x,base-town.facadeHeight(id,chart)*.23/town.groundPitch,t,'none',13,465/width);
            frames['counter-'+t]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(venues){
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        for(const id of ['studio','cinema','cabaret','alley','vice']){
          const [x,y,width,height]=chart[id];
          const base=id==='vice'?y:y-town.setback(id);
          const h=id==='vice'?height:town.facadeHeight(id,chart);
          const ridge=id==='vice'?y-height:base-(h+town.cityRise(id))/town.groundPitch;
          for(const [key,hour,t,sky] of [['day',13,10,''],['night',23,11,''],['rain',18.6,14,'rain']]){
            c.reset();
            paint(x,id==='vice'?y-height*.59:base-h*.50/town.groundPitch,t,'none',hour,Math.min(4,425/width,241/h),false,sky);
            frames[id+'-'+key]=canvas.toDataURL();
          }
          if(id==='studio'||id==='vice'){
            for(const t of [0,.24,.55]){
              c.reset();
              paint(x,ridge+8,t,'none',18,Math.min(5,450/width));
              frames[id+'-roof-'+t]=canvas.toDataURL();
            }
          }
        }
        return frames;
      }
      if(fronts){
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        for(const [id,[x,y,width,height]] of Object.entries(chart)){
          const base=y-town.setback(id);
          const h=Math.max(height,town.facadeHeight(id,chart)+town.cityRise(id)+12);
          const zoom=Math.min(4,410/width,195/h);
          if(!Number.isFinite(zoom)||zoom<=0)throw Error('Invalid frontage '+id);
          for(const [key,hour,t] of [['day',13,10],['night',23,12]]){
            c.reset();
            paint(x,base-h*.54/town.groundPitch,t,'none',hour,zoom);
            frames[id+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(seaside){
        const [cx,base,width,height]=lots.beach;
        for(const [i,site] of town.seafront.entries()){
          const x=(cx-width/2)/2+site.centre;
          const rise=site.floors.length*29;
          const y=(base-height)/2+46-rise/2;
          for(const [key,hour,t,sky] of [['day',13,10,''],['night',23,12,''],['rain',18.6,14,'rain']]){
            c.reset();
            paint(x,y,t,'none',hour,Math.min(2.85,295/(108+rise)),false,sky);
            frames['shore'+i+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(houses){
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        const views={north:[536,-45,4.6],ridge:[742,-45,4.1],spring:[1262,211,4.4],
          garden:[1244,274,5],east:[1166,291,3.8],south:[1166,384,3.2]};
        for(const id of ['homes','suburb']){
          const [x,y,width]=chart[id];
          const w=town.frontageWidth(id,width),h=town.facadeHeight(id,chart);
          views[id]=[x,y-town.setback(id)-(h+30)/2/town.groundPitch,Math.min(410/w,230/(h+45))];
        }
        for(const [name,[x,y,z]] of Object.entries(views)){
          for(const [key,hour,t,sky,amount] of [['day',13,10,'',0],['night',23,12,'',1],['rain',18.6,14,'rain',.5]]){
            c.reset();
            const openings=new Map(town.residences.map(({x,y})=>['home/'+x+'/'+y,amount]));
            paint(x,y,t,'none',hour,z,false,sky,openings);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(shops){
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        for(const site of ['restaurant','bank','cafe','depot','fire']){
          const [x,y,width]=chart[site];
          const w=town.frontageWidth(site,width),h=town.facadeHeight(site,chart);
          const base=y-town.setback(site);
          if(site==='fire'||site==='depot'){
            for(const t of [0,.5,1,1.5,3]){
              c.reset();
              paint(x,base-h*.29/town.groundPitch,t,'none',13,Math.min(445/w,310/h));
              frames[site+'-doors-'+t]=canvas.toDataURL();
            }
          }
          for(const [label,hour,sky,time] of [['day',13,'',11],['night',23,'',4],['rain',18.6,'rain',7]]){
            c.reset();
            paint(x,base-h*.56/town.groundPitch,time,'none',hour,Math.min(410/w,182/h),false,sky);
            frames[site+'-'+label]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(tickets){
        const views={metro:[108,241,3.8],vault:[108,229,6],
          corner:[153,248,8],office:[71,260,8],
          theatre:[256,194,2.4],boxoffice:[320,215,6]};
        for(const [name,[x,y,z]] of Object.entries(views)){
          for(const [label,hour,sky,time] of [['day',13,'',11],['night',23,'',4],['rain',18.6,'rain',7]]){
            c.reset();
            paint(x,y,time,'none',hour,z,false,sky);
            frames[name+'-'+label]=canvas.toDataURL();
          }
        }
        const chart=Object.fromEntries(Object.entries(lots).map(([id,lot])=>[id,lot.map(n=>n/2)]));
        for(const site of ['hall','hotel','school','fire','theatre']){
          const [x,y,width]=chart[site];
          const w=town.frontageWidth(site,width),h=town.facadeHeight(site,chart);
          const mount=town.flagMount(site,w,h);
          for(const t of [0,1.5,3]){
            c.reset();
            paint(x+mount.x-w/2,y-town.setback(site)+(mount.y-h)/town.groundPitch,t,'none',13,site==='theatre'?3.5:6);
            frames[site+'-flag-'+t]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(prison){
        const [cx,base,span]=lots.prison;
        const w=town.frontageWidth('prison',span/2), h=town.prisonHeight;
        const cy=base/2-town.setback('prison')-h*.5/town.groundPitch;
        const guests=new Map([['prison',{agent:{seed:15},companion:{seed:32},elapsed:1}]]);
        for(const [label,hour,sky,t] of [['day',13,'',1],['night',23,'',5],['rain',18.6,'rain',2]]){
          const zoom=Math.min(4,240/h);
          for(const [name,x,y,z] of [['gate',cx/2,cy,zoom],
            ['west',cx/2-.38*w,cy-.17*h/town.groundPitch,8],
            ['east',cx/2+.38*w,cy-.17*h/town.groundPitch,8]]){
            let empty;
            for(const occupied of [false,true]){
              c.reset();
              paint(x,y,t,'none',hour,z,false,sky,new Map(),undefined,true,occupied?guests:new Map());
              frames[name+'-'+label+(occupied?'-visit':'')]=canvas.toDataURL();
              // A new occupant may change the room, never the metalwork.
              if(name==='gate' || sky)continue;
              const pixels=c.getImageData(380,170,200,200).data;
              if(!occupied){empty=pixels;continue}
              let changed=0, spill=0, sample=[];
              for(let i=0;i<pixels.length;i+=4){
                if(Math.abs(pixels[i]-empty[i])+Math.abs(pixels[i+1]-empty[i+1])+
                   Math.abs(pixels[i+2]-empty[i+2])<36)continue;
                const dx=Math.abs(i/4%200-99.5)/(2*z*w/100);
                const dy=Math.abs(Math.floor(i/800)-99.5)/(2*z*h/100);
                if(dx>5.5 || dy>5.5 || Math.abs(dx-2.5)<.2 || Math.abs(dx-4)<.2){spill++;if(sample.length<8)sample.push([dx,dy]);}
                changed++;
              }
              if(changed<100 || spill)throw Error(name+' '+label+' changed='+changed+' outside glass='+spill+JSON.stringify(sample));
            }
          }
        }
        return frames;
      }
      if(husbandry){
        for(const [name,x,y,zoom] of [['barn',4419,474,2.65],['tractor',4380,498,6],['coop',4460,498,6]]){
          for(const [label,hour,sky] of [['day',13,''],['night',23,''],['rain',18.6,'rain']]){
            c.reset();
            paint(x,y,11,'none',hour,zoom,false,sky);
            frames[name+'-'+label]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(fleet){
        for(const route of [town.sailings[0],town.sailings[2]]){
          const {kind,period}=route;
          for(let index=0;index<8;index++){
            const angle=index*Math.PI/4;
            let t=0,best=-Infinity;
            for(let at=0;at<period;at+=.025){
              const alignment=Math.cos(town.sailingAt(route,at).angle-angle);
              if(alignment>best){best=alignment;t=at;}
            }
            const {x,y}=town.sailingAt(route,t);
            c.reset();
            paint(x,y-13,t,'none',13,5,false);
            frames[kind+'-'+index]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(rail){
        // Eastern camera previews are allowed to simplify static terrain
        // while moving. The first settled frame must recover vector detail.
        for(const [x,y] of [[3200,-950],[3100,424],[5300,440]]){
          const render=(scale,dx,moving)=>{
            c.reset();
            c.setTransform(scale,0,0,scale*town.groundPitch,
              480-2*x*scale+dx,270-2*y*scale*town.groundPitch);
            city.ground(c,4,[],0,undefined,undefined,moving);
          };
          const pixels=()=>c.getImageData(0,0,960,540).data;
          render(1.5,0,false);
          render(1.5,0,false);
          const full=pixels();
          render(.25,0,true);
          render(1.5,300,true);
          render(1.5,0,true);
          render(1.5,0,false);
          const settled=pixels();
          let changed=0;
          for(let k=0;k<full.length;k++)if(Math.abs(full[k]-settled[k])>12)changed++;
          if(changed>full.length*.005)throw Error('Stale district preview at '+x+','+y+': '+changed);
          frames['settled-'+x]=canvas.toDataURL();
        }
        // At fixed time, the first render after a pan and the cached coast
        // must agree. Check the ground before any foreground sprites.
        for(const [x,y] of [...town.portals,...town.railLines.flatMap(l=>l.stops)]){
          function groundFrame(dx=0,dy=0){
            c.reset();
            c.setTransform(5,0,0,5*town.groundPitch,480-10*x+dx,270-10*y*town.groundPitch+dy);
            city.ground(c,4,[],0);
            return c.getImageData(0,0,960,540).data;
          }
          // Force a cold draw by changing scale, then leave the padded
          // window in both axes and come back. The two shifted strips must
          // meet the old land exactly, including the transparent shoreline.
          c.reset();
          c.scale(4,4);
          city.ground(c,4,[],0,undefined,undefined,true);
          const direct=groundFrame();
          groundFrame();
          groundFrame(285,-164);
          const cached=groundFrame();
          let changed=0;
          for(let k=0;k<direct.length;k++)if(Math.abs(direct[k]-cached[k])>12)changed++;
          if(changed>direct.length*.005)throw Error('Settled terrain mismatch '+x+','+y+': '+changed);
        }
        for(const [i,[x,y]] of town.portals.entries()){
          const line=Math.floor(i/2);
          const base=i%2 ? town.railLines[line].period/2 : 0;
          // T1's return trip starts farther behind the curved portal.
          for(const offset of (i===1?[1.3,1.7,2.1,2.5]:[.25,.65,1.05,1.45])){
            c.reset();
            paint(x,y-8,base+offset,'none',13,5,false);
            frames['portal-'+i+'-'+offset]=canvas.toDataURL();
          }
        }
        for(const [line,service] of town.railLines.entries()){
          for(const [index,[x,y,site]] of service.stops.entries()){
            const t=town.railCalls[line][index].departure;
            for(const [phase,hour,offset] of [['moving',13,.6],['boarding',13,-1],['closing',13,-.11],['night',23,-1]]){
              c.reset();
              paint(x,(service.y+y)/2,t+offset,'none',hour,4,false);
              frames[site+'-'+phase]=canvas.toDataURL();
            }
          }
        }
        return frames;
      }
      if(upper){
        // Compare narrow edge crops with an uncropped render at the
        // same camera, including a cart at the far end of its run.
        for(const [name,x,y,time,anchor] of [
          ['cafeWing',3756+60+37,426,11,3756],
          ['freight',72,806+270/(8*town.groundPitch)-18,0,72],
          ['pennant',3048,232-270/(8*town.groundPitch)-65,11,3048],
          ['floristEdge',236+60+32,368,11,236],
        ]){
          function edge(culling){
            c.reset();
            paint(x,y,time,'none',13,4,false,'',undefined,undefined,culling);
            return c.getImageData(0,0,canvas.width,canvas.height).data;
          }
          const scale=4;
          const ox=canvas.width/2-2*x*scale,oy=canvas.height/2-2*y*scale*town.groundPitch;
          const target=city.layers.find(layer=>layer.x===anchor*2 && layer.extent);
          if(!target)throw Error('Missing layer '+name);
          const inView=layer=>town.visibleStreetLayer(layer,ox,oy,scale,scale*town.groundPitch,canvas.width,canvas.height);
          if(!inView(target)||inView({...target,extent:undefined}))throw Error('Invalid edge framing '+name);
          const all=edge(false),visible=edge(true);
          frames[name+'-edge']=canvas.toDataURL();
          const delta=all.reduce((n,value,i)=>n+(Math.abs(value-visible[i])>8),0);
          if(delta)throw Error(name+' viewport lost '+delta+' color channels');
        }
        const views={kioskZoo:[3092,568,585],kioskSquare:[1410,260,277],kioskCivic:[387,203,214],wheel:[281,-76],ring:[418,-78],carousel:[208,-85],fair:[308,-70],beacon:[400,711],westCrane:[18,690],eastCrane:[296,690],cable:[764,-954],gardenWalk:[2744,982],farmWalk:[4344,568],quay:[148,695],barn:[4419,481],parkGate:[3750,671],campus:[3414,548],terraceCafe:[3756,420]};
        for(const {kind,x,face} of town.clubDecks)
          views['club'+kind]=[x,face-(kind==='sailing'?34:19)];
        Object.assign(views,{
          fishHall:[72,695,729],shippingOffice:[148,695,729],customs:[240,695,729],
          bellCourt:[2871,504],islandGarden:[3538,222],
          schoolCounter:[3388,546,566],plantCounter:[3440,548,566],coffeeCounter:[3756,426,452],
          florist:[236,369],coffeeRoom:[120,387],clockPavilion:[551,69],
          cafeDepth:[120,387,409],floristDepth:[236,369,389],clockDepth:[551,69,90],
          fernDepth:[1336,551,572],
        });
        for(const {room,x,y} of town.greenhouseGates){
          views[room]=[x,y-21];
          const poses=new Set();
          for(const amount of [0,.5,1]){
            c.reset();
            paint(x,y-11,11,'none',23,8,false,'',new Map([['home/'+x+'/'+y,amount]]));
            const png=canvas.toDataURL();
            frames[room+'-door-'+amount]=png;
            const pixels=c.getImageData(canvas.width/2-100,canvas.height/2-40,200,80);
            poses.add(new Uint32Array(pixels.data.buffer).join());
          }
          if(poses.size!==3)throw Error(room+' door pose repeated');
        }
        for(const [name,x,start] of [['fish',72,7],['office',148,0],['customs',240,0]]){
          const states=new Set();
          for(const [index,amount] of [0,.5,1].entries()){
            c.reset();
            const t=name==='office'?11:start+[4,2.18,1][index];
            paint(x,717,t,'none',13,6,false,'',new Map([['port',amount]]));
            frames[name+'-bay-'+index]=canvas.toDataURL();
            const pixels=c.getImageData(410,200,140,130);
            states.add(new Uint32Array(pixels.data.buffer).join());
          }
          if(states.size!==3)throw Error(name+' repeated harbor door pose');
        }
        for(const [index,t] of [8.4,8.7,9.2,9.7,10].entries()){
          c.reset();
          paint(2808,266,t,'none',23,4,false);
          frames['launch-'+index]=canvas.toDataURL();
        }
        views.catchRow=[865,686];
        views.gardenRow=[865,741];
        views.stallCrowd=[884,686,702];
        const [chapelX,chapelY,,plotHeight]=lots.cemetery;
        views.chapel=[chapelX/2,(chapelY-plotHeight*.7)/2];
        for(const [i,site] of town.seafront.entries()){
          const [cx,base,width,height]=lots.beach;
          views['resort'+i]=[(cx-width/2)/2+site.centre,(base-height)/2+42-site.floors.length*14.5];
        }
        for(const site of ['pool','football','court']){
          const [x,y,,h]=lots[site];
          views[site]=[x/2,(y-(site==='pool'?.87:.09)*h)/2];
        }
        for(const site of ['studio','cinema','cabaret','hotel','hall','bank','theatre','station','cafe','depot','fire']){
          const [x,y,,h]=lots[site];
          views[site]=[x/2,y/2-h*.44];
        }
        const stopViews={}, stopProbes={};
        const special=[town.hallPlatform,town.labPlatform,town.venueStop('studio')];
        for(const [x,y,site] of town.shelters){
          const probe=special.some(([u,v])=>x===u && y===v);
          if(!probe && ![2056,1756,2324,1680].includes(x))continue;
          const name='stop-'+site+'-'+x;
          views[name]=[x,y-8];
          stopViews[name]=10;
          if(probe)stopProbes[name]=site==='hall'?[-14,-5,24,4]:site==='tech'?[-14,-7,28,6]:[-20,-30,30,27];
        }
        if(Object.keys(stopProbes).length!==special.length)throw Error('Missing stop probes');
        // Change just the shelter surface, keeping all foreground art in
        // place. Opaque roofs and crossing signals block both probe colors.
        function checkStop(name,x,y,zoom,render){
          const layer=city.layers.find(l=>l.x===x*2 && l.y===y*2);
          const paint=layer.paint;
          const [dx,dy,w,h]=stopProbes[name];
          const pitch=zoom*town.groundPitch;
          function sample(color){
            layer.paint=c=>{
              c.fillStyle=color;
              c.fillRect(x*2+dx,y*2+dy,w,h);
            };
            render();
            return c.getImageData(481+dx*zoom,271+(16+dy)*pitch,w*zoom-2,h*pitch-2).data;
          }
          try{
            const black=sample('#000'),white=sample('#fff');
            let hidden=0;
            for(let i=0;i<black.length;i+=4)if(white[i]-black[i]<24)hidden++;
            if(hidden>black.length/4*.01)throw Error(name+' hidden pixels '+hidden);
          }finally{layer.paint=paint;}
        }
        const zooms={...stopViews,fishHall:3.3,shippingOffice:3.3,customs:3.3,bellCourt:5,islandGarden:4.7,coffeeCounter:4,florist:4.7,coffeeRoom:4.5,clockPavilion:4.8,
          palms:5,orchids:5,ferns:5,nursery:5,clubsailing:3.5,clubrental:6,clubrescue:6,catchRow:2,gardenRow:2,
          chapel:5.8,kioskCivic:8,wheel:3.25,carousel:4,ring:6,westCrane:6,eastCrane:6,
          cable:6,pool:4,football:4,court:4,barn:4,beacon:4,campus:3,terraceCafe:3};
        for(const [name,[x,y,counter]] of Object.entries(views)){
          const zoom=zooms[name]??(counter?5:name.startsWith('resort')?2:1.55);
          for(const [label,hour,sky] of [['day',13,''],['night',23,''],['rain',18.6,'rain']]){
            function render(probe){
              c.reset();
              paint(x,y,11,'none',hour,zoom,false,sky,undefined,probe);
            }
            render(counter);
            frames[name+'-'+label]=canvas.toDataURL();
            if(stopProbes[name])checkStop(name,x,y+8,zoom,render);
            if(!counter)continue;
            // Sample the torso inside each opaque counter, away from the
            // roof silhouette and the ground. Both renders use the same time.
            function pixels(dx,dy){
              const left=canvas.width/2+(dx-3)*zoom;
              const top=canvas.height/2+((counter-y)*2+dy-12)*zoom*town.groundPitch;
              return c.getImageData(left,top,6*zoom,6*zoom*town.groundPitch).data;
            }
            const back=pixels(-12,-6),front=pixels(13,6);
            render(undefined);
            const changed=(a,b)=>a.reduce((n,v,i)=>n+(Math.abs(v-b[i])>12),0);
            const rear=changed(back,pixels(-12,-6)),near=changed(front,pixels(13,6));
            if(rear>back.length*.05||near<front.length*.1)
              throw Error(name+' '+label+' counter occlusion '+rear+'/'+near);
          }
        }
        return frames;
      }
      if(neighborhood){
        const views={west:[558,-36],east:[742,-36],lane:[1256,246],terrace:[1167,355],
          refuge:[1010,38],boarding:[604,510],transfer:[1756,135],
          estate:[lots.island[0]/2,lots.island[1]/2-112],
          alley:[lots.vice[0]/2,lots.vice[1]/2-80]};
        for(const [name,[x,y]] of Object.entries(views)){
          for(const [key,hour,t,sky] of [['day',13,10,''],['night',23,12,''],['rain',18.6,14,'rain']]){
            c.reset();
            paint(x,y,t,'none',hour,name==='terrace'?1.65:2.2,false,sky);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        for(const amount of [0,.5,1]){
          c.reset();
          const openings=new Map(town.residences.map(({x,y})=>['home/'+x+'/'+y,amount]));
          paint(558,-36,12,'none',23,2.2,false,'',openings);
          frames['door-'+amount]=canvas.toDataURL();
        }
        return frames;
      }
      if(weather){
        const views={wheel:[281,-76],ring:[418,-78],carousel:[208,-85],fair:[308,-70],beacon:[400,711],westCrane:[18,690],eastCrane:[296,690],cable:[764,-954],gardenWalk:[2744,982],farmWalk:[4344,568],quay:[155,694],glasshouses:[1444,502],plaza:[180,370],
          rentals:[3191,743],promenade:[3576,743],suites:[3961,743]};
        for(const [name,[x,y]] of Object.entries(views)){
          for(const [key,hour,sky] of [['day',13,''],['night',23,''],['rain',18.6,'rain'],
            ['snow',13,'snow'],['fog',8,'fog'],['clouds',16,'clouds']]){
            c.reset();
            paint(x,y,11,'none',hour,1.22,false,sky);
            frames[name+'-'+key]=canvas.toDataURL();
          }
        }
        return frames;
      }
      if(civic){
        for(const id of ['tower','tech','police']){
          const layer=town.frontage(id,300,300,100,90);
          if(layer.skyline || layer.reveal)throw Error(id+' has variable elevation');
        }
        paint(910,196,0,'none',13,1.47);
        frames.landed=canvas.toDataURL();
        const centre=([x,y])=>[x/2,y/2-65];
        const closeups={
          civic:[910,196],hq:[673,301],crown:[673,175],finance:[563,430],
          shops:[180,370],farm:[4344,520],marina:[630,670],
          trading:[745,505],metro:centre(lots.station),housing:centre(lots.homes)
        };
        for(const [name,[x,y]] of Object.entries(closeups)){
          for(const [label,hour,time] of [['day',13,11],['night',23,11]]){
            c.reset();
            paint(x,y,time,'none',hour,1.47);
            frames[name+'-'+label]=canvas.toDataURL();
          }
        }
        return frames;
      }
      paint(2100,350,4,'none',13,.092);
      frames.overview=canvas.toDataURL();
      const views={core:[670,370],finance:[732,492],hq:[732,318],downtown:[666,474],commercial:[467,467],residential:[730,77],civic:[603,256],
        marina:[630,670],waterfront:[156,744],forest:[92,134],fair:[315,-82],snow:[1000,-70],
        cave:[lots.cave[0]/2,lots.cave[1]/2-48],junction:[932,304],entertainment:[2130,351],airport:[3284,-820],resort:[3940,856],farm:[4344,520],zoo:[3210,495],garden:[2744,865]};
      for(const [name,[x,y]] of Object.entries(views))for(const zoom of [.7,1.65]){
        c.reset();
        paint(x,y,4,'none',13,zoom);
        frames[name+'-'+zoom]=canvas.toDataURL();
      }
      c.reset(); paint(732,320,11,'none',23,.75); frames.night=canvas.toDataURL();
      c.reset(); paint(732,320,4,'none',13,1.65); frames.compact=canvas.toDataURL();
      c.reset(); paint(732,320,11,'none',23,.75,true); frames.inspect=canvas.toDataURL();
      for(const [name,[x,y]] of Object.entries(views)){
        for(const [key,hour,time,sky] of [['motion',13,4.55,''],['night',23,4,''],['rain',18.6,4,'rain']]){
          c.reset();
          paint(x,y,time,'none',hour,.7,false,sky);
          frames[name+'-'+key]=canvas.toDataURL();
        }
      }
      return frames;
    },{selectedViews:(process.env.CITY_VIEWS||"").split(",").filter(Boolean),campus:process.env.CITY_CAMPUS==="west"?"west":process.env.CITY_CAMPUS==="1",games:process.env.CITY_GAMES==="1",pond:process.env.CITY_POND==="1",crowns:process.env.CITY_CROWNS==="1",minis:process.env.CITY_MINIS==="1",lamps:process.env.CITY_LAMPS==="1",roofs:process.env.CITY_ROOFS==="1",eastern:process.env.CITY_EASTERN==="1",airfield:process.env.CITY_AIRFIELD==='1',institutions:process.env.CITY_INSTITUTIONS==='1',retail:process.env.CITY_RETAIL==='1',landmarks:process.env.CITY_LANDMARKS==='1',offices:process.env.CITY_OFFICES==='1',transport:process.env.CITY_TRANSPORT==='1',services:process.env.CITY_SERVICES==='1',venues:process.env.CITY_VENUES==='1',fronts:process.env.CITY_FRONTS==='1',seaside:process.env.CITY_SEASIDE==='1',houses:process.env.CITY_HOUSES==='1',shops:process.env.CITY_SHOPS==='1',tickets:process.env.CITY_TICKETS==='1',prison:process.env.CITY_PRISON==='1',husbandry:process.env.CITY_FARM==='1',fleet:process.env.CITY_FLEET==='1',rail:process.env.CITY_RAIL==='1',civic:process.env.CITY_CIVIC==='1',weather:process.env.CITY_GLASS==='1',neighborhood:process.env.CITY_NEIGHBORHOOD==='1',upper:process.env.CITY_UPPER==='1'});
    for(const [id,data] of Object.entries(result)) fs.writeFileSync(out+'/'+id+'.png',Buffer.from(data.split(',')[1],'base64'));
    if(process.env.CITY_COUNTERS==='1'||process.env.CITY_COUNTERS==='beach'){
      const beach=process.env.CITY_COUNTERS==='beach';
      await page.addStyleTag({path:'client/src/ui/town/town.css'});
      await page.setViewportSize({width:960,height:540});
      await page.evaluate(({src,x,y})=>{
        document.body.className='town';
        const bg=document.createElement('img');bg.src=src;
        bg.style.cssText='position:fixed;inset:0;width:960px;height:540px';
        document.body.append(bg);
        const world=document.createElement('div'), z=3.8;
        world.className='town-terrain close-up';
        world.style.cssText='width:'+town.width*z+'px;height:'+town.height*z*town.groundPitch+
          'px;left:'+(480-x*2*z)+'px;top:'+(270-y*2*z*town.groundPitch)+'px';
        document.body.append(world);
        town.quay.mountQuayCounters(world,town.width,town.height);
      },beach?{src:result['beachBasket-day'],x:5304,y:1096}:{src:result['produce-day'],x:808,y:743});
      const counter=page.locator(beach?'[data-counter=beach-carrot]':'[data-counter=carrot]');
      if(beach){
        if(await page.locator('[data-market=beach]').count()!==12)throw Error('Missing beach counters');
        const b=await counter.boundingBox();
        if(Math.abs(b.x+b.width/2-480)>1 || Math.abs(b.y+b.height-270)>1)throw Error('Beach tray anchor drift');
      }
      const rect=await counter.boundingBox();
      const check=async n=>{
        if(!(await counter.getAttribute('title')).endsWith(n+'/3') ||
          await counter.locator('canvas').isVisible() !== !!n)throw Error('Incorrect selection '+n);
      };
      await check(0);
      for(const [i,n] of [[0,1],[2,2],[0,1],[1,2]]){
        await page.mouse.click(rect.x+(i+.5)*rect.width/3,rect.y+rect.height/2);
        await check(n);
      }
      if(beach && !(await page.locator('[data-counter=carrot]').getAttribute('title')).endsWith('0/3'))
        throw Error('Selection leaked across markets');
      await page.mouse.move(1,1);
      await page.screenshot({path:out+'/basket.png'});
      await counter.press('Escape');await check(0);
      for(const n of [1,2,3,0]){await counter.press('Enter');await check(n);}
      if(beach){
        // Recenter each counter at street zoom and exercise every tray.
        for(const item of await page.locator('[data-market=beach]').all()){
          await item.evaluate(button=>{
            const world=button.parentElement;
            const b=button.getBoundingClientRect();
            world.style.left=(parseFloat(world.style.left)+480-b.x-b.width/2)+'px';
            world.style.top=(parseFloat(world.style.top)+270-b.y-b.height/2)+'px';
          });
          const b=await item.boundingBox();
          for(let i=0;i<3;i++){
            await page.mouse.click(b.x+(i+.5)*b.width/3,b.y+b.height/2);
            if(!(await item.getAttribute('title')).endsWith((i+1)+'/3'))throw Error('Missed beach tray');
          }
          await item.press('Escape');
          if(await item.locator('canvas').isVisible())throw Error('Basket did not clear');
        }
        console.log('12 beach stalls, 36 tray clicks, keyboard cycle, reset and harbor isolation passed');
      }
    }
  }finally{await browser.close()}
})();
