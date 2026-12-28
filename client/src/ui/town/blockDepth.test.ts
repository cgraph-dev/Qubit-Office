import { expect, it } from 'vitest';
import { roofJoin } from './blockDepth';
import { cafePanel, bankBay, bankPier, districtBand, districts } from './districtRoofs';

it('keeps roof and wall projection constant for narrow wings and wide blocks',()=>{
  for(const width of [12,25,60,130]){
    const {face,run,lift,exposed}=roofJoin(width,-40,15);
    expect(face+run).toBeCloseTo(width);
    expect(lift/run).toBeCloseTo(.625);
    expect(exposed).toBe(55);
  }
});

it('shows only wall above the adjoining roof and never cuts a slot between wings',()=>{
  for(const [here,next,visible] of [[-60,-40,20],[-40,-60,0],[-40,-40,0],[-40,20,50]]){
    const join=roofJoin(35,here,10,next);
    expect(join.exposed).toBe(visible);
    expect(join.face).toBe(35);
  }
});

it('uses a continuous clerestory over the bank, school and depot',()=>{
  for(const id of ['bank','school','depot']){
    expect(districts[id].wings).toHaveLength(1);
    const [left,right,,bays]=districts[id].wings[0];
    expect(right-left).toBeGreaterThanOrEqual(90);
    expect(bays).toBeGreaterThanOrEqual(6);
  }
});

it('matches every resort eave to its highest floor and keeps it inside the lot',async()=>{
  const {seafront,roofHalf}=await import('./resortLayout');
  for(const [i,site] of seafront.entries()){
    const top=site.floors.length ? site.floors[site.floors.length-1] : 52;
    expect(roofHalf(i)-top).toBe(2);
    expect(roofHalf(i)).toBeLessThan(site.half);
    if(i>0)expect(site.centre-roofHalf(i)).toBeGreaterThan(seafront[i-1].centre+roofHalf(i-1));
  }
});

it('carries each outside wall from the last roof to the footing without a second offset',async()=>{
  const {districtJoin}=await import('./districtRoofs');
  for(const [id,{wings}] of Object.entries(districts)){
    if(id==='station')continue;
    const [left,right,height]=wings[wings.length-1];
    for(const width of [76,108,170]){
      const wall=districtJoin(width,100,left,right,height);
      expect(width*left/100+wall.face,id).toBeCloseTo(width*.97);
      expect(width*left/100+wall.face+wall.run,id).toBeCloseTo(width);
      expect(wall.exposed+5-height,id).toBeCloseTo(96);
      expect(wall.lift/wall.run,id).toBeCloseTo(.625);
    }
  }
});

it('matches party wall projections to the outside edge even on unequal bays', async () => {
  const {commercialJoin,roofSection} = await import('./metropolitan');
  const {districtJoin} = await import('./districtRoofs');
  for(const id of ['brokerage','arcade','tech','market','exchange','tower',...Object.keys(districts)]){
    const wings=roofSection(id);
    const joins=wings.map(([a,b,e],i)=>{
      const next=wings[i+1]?.[2];
      return districts[id] ? districtJoin(87,90,a,b,e,next) :
        commercialJoin(87,90,a,b,7-e,next===undefined?undefined:7-next);
    });
    for(const join of joins){
      expect(join.run,id).toBeCloseTo(joins[0].run);
      expect(join.lift,id).toBeCloseTo(joins[0].lift);
      expect(join.exposed,id).toBeGreaterThanOrEqual(0);
    }
  }
});

it('centres both skids and deck markings between the projected parapets',async()=>{
  const {padGeometry,roofMount}=await import('./blockDepth');
  for(const [x,y,w] of [[60,-54,34],[73.92,14.4,47.52]]){
    const {left,front,join,lights}=padGeometry(x,y,w);
    const centre=roofMount(left,front,join,.5,.5);
    expect(centre.x).toBeCloseTo(x);
    expect(centre.y).toBeCloseTo(y);
    expect(join.lift/join.run).toBeCloseTo(.625);
    for(const light of lights){
      expect(light.y).toBeLessThan(y);
      expect(light.y).toBeGreaterThan(front-join.lift);
      const offset=light.x-left-(front-light.y)/.625;
      expect(offset).toBeGreaterThan(0);
      expect(offset).toBeLessThan(w);
    }
  }
});

it('seats both front corners of the landing deck on the civic core', async () => {
  const {civicPad} = await import('./civicDeck');
  for (const id of ['hospital','police'] as const) {
    for (const width of [90,110,130]) {
      const pad = civicPad(id,width,100);
      expect(pad.left).toBeCloseTo((width-pad.width)/2);
      expect(pad.left+pad.join.face).toBeCloseTo((width+pad.width)/2);
      expect(pad.left+pad.join.face+pad.join.run).toBeLessThan(width);
      expect(pad.front+3).toBeLessThan(pad.shoulder);
    }
  }
});

it('keeps projected lights inside the head and sill courses on every district elevation',()=>{
  for(const [id,{style}] of Object.entries(districts)){
    for(const floor of [8,12,16,21,26])for(const row of [0,1]){
      const {top,height}=districtBand(id,style,floor,row);
      expect(top).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(floor*.35);
      expect(top+height).toBeLessThan(floor);
      if(floor>=16){
        if(style==='balcony')expect(top+height).toBeLessThanOrEqual(floor-4);
        if(id==='cinema'||id==='hotel')expect(top).toBeGreaterThanOrEqual(4);
        if(id==='cabaret')expect(top+height).toBeLessThanOrEqual(floor-5);
      }
    }
  }
});

it('keeps the bank seal on a solid pier at each scale',()=>{
  const count=districts.bank.wings[0][3];
  for(const w of [70,140,210]){
    for(let i=0;i<count;i++){
      const {u,pitch}=bankBay(w,.04*w+1.5,.97*w-1.5,i,count);
      expect(pitch).toBeGreaterThan(3);
      if(i<count/2)expect(u+pitch).toBeLessThanOrEqual(w*bankPier.left/100+.0001);
      else expect(u).toBeGreaterThanOrEqual(w*bankPier.right/100);
    }
  }
});

it('reserves the clock pier and keeps Metro glazing inside the vault',async()=>{
  const {stationLights,vaultEdge}=await import('./regional');
  expect(vaultEdge.right + vaultEdge.run).toBe(100);
  for(const [w,h] of [[112,55],[100,65],[120,90]]){
    const panes=stationLights(w,h).sort((a,b)=>a.x-b.x);
    expect(panes).toHaveLength(6);
    for(const [index,pane] of panes.entries()){
      const a=pane.x-50,b=a+pane.width;
      const edge=Math.max(Math.abs(a),Math.abs(b));
      expect(Math.min(Math.abs(a),Math.abs(b))*w).toBeGreaterThan(14.2*h);
      expect((edge/36)**2+((vaultEdge.spring-pane.y)/25)**2).toBeLessThan(1);
      expect(pane.y+pane.height).toBeCloseTo(vaultEdge.spring-1);
      if(index)expect(pane.x-panes[index-1].x-panes[index-1].width).toBeGreaterThan(1);
    }
  }
});

it('projects ticket canopies along the street axis on wide and tall facades',async()=>{
  const {frontLedge}=await import('../../art/town/roofForms');
  for(const [a,d] of [[4,2],[3,4],[1,1]]){
    const points:number[][]=[];
    const c={getTransform:()=>({a,d}),save(){},restore(){},translate(){},beginPath(){},
      moveTo(){},lineTo:(x:number,y:number)=>points.push([x,y]),closePath(){},fill(){},fillRect(){}} as unknown as CanvasRenderingContext2D;
    frontLedge(c,0,0,94,3,'#333','#fff');
    expect(points.some(([x,y])=>x===97 && Math.abs(y*d+3*a*.625)<.001)).toBe(true);
    expect(Math.max(...points.map(([x])=>x))).toBe(97);
  }
});

it('seats flagpoles on the exposed wing and clears its windows at maximum flutter',async()=>{
  const {flagMount,districtJoin,districts}=await import('./districtRoofs');
  for(const [id,w] of [['fire',124],['hall',110],['school',104],['theatre',183],['hotel',110],['hall',104],['theatre',150],['hotel',92]] as const){
    const {wings}=districts[id];
    const [a,b,height]=wings[wings.length-1];
    const mount=flagMount(id,w,96);
    const join=districtJoin(w,96,a,b,height);
    expect(mount.y).toBeLessThan(5-height);
    expect(mount.y).toBeGreaterThan(5-height-join.lift);
    expect(mount.x+7.5).toBeLessThan(.97*w);
    expect(mount.x-1.5).toBeGreaterThan(a*w/100);
  }
});

it('seats the café sign between complete window bays at narrow and wide frontages',()=>{
  const count=districts.cafe.wings[0][3];
  for(const pitch of [6,12,22]){
    const edges=Array.from({length:count+1},(_,i)=>4+i*pitch);
    const panel=cafePanel(edges,-12,18);
    expect(panel.first).toBe(2);
    expect(panel.left).toBe(edges[2]);
    expect(panel.right).toBe(edges[4]);
    expect(panel.scale).toBeGreaterThan(0);
    expect(36*panel.scale).toBeLessThanOrEqual(panel.right-panel.left-2);
    expect(28*panel.scale).toBeLessThanOrEqual(28);
  }
});

it('fits commercial glazing between the projected corner posts and crown ribs',async()=>{
  const {commercialBays,commercialJoin,frontagePalette}=await import('./metropolitan');
  for(const id of ['tower','tech','exchange','market','arcade','brokerage']){
    const wings=frontagePalette(id).wings;
    for(const [i,[a,b,e,count]] of wings.entries()){
      const {face}=commercialJoin(100,90,a,b,-e,wings[i+1]?.[2]);
      const {inset,pier,bay,lip}=commercialBays(id,a,face,count,e);
      const post=id==='tower'&&a===28?5:3;
      expect(inset+pier/2).toBeGreaterThan(post);
      expect(inset+bay*count-pier/2).toBeLessThan(face-post);
      expect(bay-pier).toBeGreaterThan(2);
      expect(2*lip).toBeLessThan(pier);
      expect(inset+pier/2-lip).toBeGreaterThanOrEqual(post);
    }
  }
});

it('retains the upper glass above the street origin and below the insignia',async()=>{
  const {glazingHead}=await import('./metropolitan');
  for(const roof of [-145,-72,-23,7]){
    expect(glazingHead('tower',28,roof+3,roof,150)).toBe(roof+27);
    expect(glazingHead('tower',28,roof+33,roof,150)).toBe(roof+34);
    expect(glazingHead('tech',1,roof+3,roof,71)).toBe(roof+4);
    expect(glazingHead('exchange',34,roof+3,roof,23)).toBe(roof+9);
  }
});

it('balances the ward and office bays around the landing core', async () => {
  const {civicWings}=await import('./civicDeck');
  for(const id of ['hospital','police'] as const){
    for(const width of [90,110,130]){
      const {wings:[[a,b],[d,e]],depth,pad}=civicWings(id,width,100);
      expect(b-a).toBeCloseTo(e-d);
      expect(d-b).toBeCloseTo(pad.width);
      expect(a).toBeCloseTo(depth);
      expect(e+depth).toBeCloseTo(width);
    }
  }
});

it('joins the Metro barrel to the end wall on a single projected tangent',async()=>{
  const {vaultProfile,vaultEdge}=await import('./regional');
  for(const lift of [.4,.65,1,1.7]){
    const {rx,ry,dx,dy,tangent}=vaultProfile(lift);
    expect(tangent).toBeGreaterThan(Math.PI);
    expect(tangent).toBeLessThan(1.5*Math.PI);
    expect(-ry*Math.cos(tangent)/(rx*Math.sin(tangent))).toBeCloseTo(dy/dx);
    expect(50+rx+dx).toBeCloseTo(100);
    expect(vaultEdge.spring+dy).toBeCloseTo(37-vaultEdge.run*lift);
  }
});

it('keeps the exchange clock and coping on the centre wing above the glazing',async()=>{
  const {exchangeCrown,glazingHead}=await import('./metropolitan');
  for(const face of [22,30,37,48]){
    const {half,radius}=exchangeCrown(face);
    expect(2*half).toBe(face);
    expect(radius).toBeLessThan(half);
    expect(2+radius).toBeLessThan(glazingHead('exchange',34,3,0,23));
  }
});

it('mirrors the council drum and the theatre glazing about the entrance',async()=>{
  const {chamberFacet}=await import('./districtRoofs');
  const {auditoriumBays,civicLobby}=await import('./regional');
  for(let i=0;i<9;i++){
    const a=chamberFacet(50,22,-29,i),b=chamberFacet(50,22,-29,8-i);
    expect(a.y).toBeCloseTo(b.y);
    expect(a.x+b.x+b.width).toBeCloseTo(100);
  }
  const bays=auditoriumBays();
  bays.forEach((mid,i)=>expect(mid+bays[6-i]).toBeCloseTo(100));
  for(const hall of [true,false])for(const lintel of [58,64,70,82]){
    const {top,height}=civicLobby(hall,lintel);
    expect(top).toBeGreaterThan(hall?56:63);
    if(height)expect(top+height).toBeLessThan(lintel);
    else expect(height).toBe(0);
  }
});

it('keeps the lowest pair of hotel suites clear of the entrance sign',async()=>{
  const {hotelSignTop,suiteHeight}=await import('./districtRoofs');
  for(const h of [65,85,110]){
    const sign=h*hotelSignTop/100;
    for(let j=0;j<8;j++){
      const height=suiteHeight(j,sign-8,12,h);
      expect(height).toBe(j===3||j===4?7:12);
      expect(suiteHeight(j,sign-20,12,h)).toBe(12);
    }
  }
});

it('reserves the retail rail, screen and sill outside the live windows',async()=>{
  const {shopReveal,coffeeCounters,cupOffsets}=await import('./districtRoofs');
  for(const [id,pier,post] of [['cafe',.65,0],['bank',1.5,1.3],['restaurant',1.1,1]] as const){
    for(const pitch of [8,12,16]){
      const {lip,width,height,jamb}=shopReveal(id,pitch,pier,8);
      expect(jamb-lip).toBeGreaterThanOrEqual(post-1e-8);
      expect(width).toBeGreaterThan(3);
      expect(width+jamb*2).toBeCloseTo(pitch);
      expect(height+2*lip).toBeCloseTo(8);
    }
  }
  for(const x of coffeeCounters)for(const offset of cupOffsets){
    expect(x+offset-4).toBeGreaterThanOrEqual(x);
    expect(x+offset+4.5).toBeLessThanOrEqual(x+18);
  }
});

it('reserves the clock cornice above the classroom gallery',async()=>{
  const {schoolLight}=await import('./districtRoofs');
  for(const h of [62,80,105]){
    for(let i=0;i<9;i++){
      const central=i>=3 && i<=5;
      const head=-10;
      const clear=schoolLight(i,head,24,h);
      if(central)expect(head+clear).toBeLessThan(.11*h-1);
      else expect(clear).toBe(24);
      expect(schoolLight(i,.2*h,12,h)).toBe(central?0:12);
    }
  }
});

it('centres both watch galleries and transoms on their service bays',async()=>{
  const {workshops,guardGallery}=await import('./eastLots');
  for(const bay of workshops.base){
    const {left,width,transom}=guardGallery(bay);
    const mid=bay.x+bay.width/2;
    expect(left+width/2).toBe(mid);
    expect(transom+10).toBe(mid);
    expect(left).toBeGreaterThan(bay.x);
    expect(left+width).toBeLessThan(bay.x+bay.width);
  }
});

it('keeps trunks and overhanging crowns clear of through roads and bends',async()=>{
  const {roadClearance}=await import('./streetTrack');
  const {roads}=await import('./geography');
  const near=roadClearance(roads);
  expect(near(1904,165,22,0)).toBe(true);
  expect(near(1904,210,22,48)).toBe(true);
  const bend=roadClearance(['M0 0H60Q100 0 100 40V100 M160 0V100']);
  expect(bend(90,10,3,0)).toBe(true);
  expect(bend(160,75,3,0)).toBe(true);
  expect(bend(130,75,3,12)).toBe(false);
});

it('separates workshop intakes from skylights and lookout glass from its piers',async()=>{
  const {workshopRoof,lookoutRow,districtJoin}=await import('./districtRoofs');
  for(const w of [96,116,122,160]){
    const face=districtJoin(w,76,4,96,30).face;
    const {intakes:[left,right],width}=workshopRoof(face);
    expect(left+width).toBeLessThan(face*.19);
    expect(right).toBeGreaterThan(face*.81);
    expect(right+width).toBeLessThan(face);
    const tower=districtJoin(w,75,35,65,41,21);
    const panes=lookoutRow(tower.face);
    for(const [i,pane] of panes.entries()){
      expect(pane.width).toBeGreaterThan(3);
      expect(pane.x-.4).toBeGreaterThan(i?panes[i-1].x+panes[i-1].width+.4:2);
      expect(pane.x+pane.width+.4).toBeLessThan(tower.face-2);
    }
  }
});

it('keeps roof gardens and skylights clear of chimney caps and flag bases',async()=>{
  const {roofRuns,flagMount,flueMount,diningGallery,districtJoin}=await import('./districtRoofs');
  for(const id of ['restaurant','cafe','suburb','hotel']){
    const {wings}=id==='restaurant'?diningGallery:districts[id];
    const [a,b,height]=wings[0];
    for(const w of [66,102,146]){
      const {face,run}=districtJoin(w,90,a,b,height,wings[1]?.[2]);
      const origin=w*a/100+run*.45;
      const mount=(id==='hotel'?flagMount:flueMount)(id,w,90).x-origin;
      const spans=roofRuns(face,mount);
      expect(spans).toHaveLength(2);
      expect(spans[0].left+spans[0].width).toBeLessThan(mount-3);
      expect(spans[1].left).toBeGreaterThan(mount+3);
      expect(spans[1].left+spans[1].width).toBeLessThan(face);
    }
  }
});

it('centers the HQ and lab medallions inside the reserved floor band',async()=>{
  const {crownBadge,glazingHead}=await import('./metropolitan');
  for(const [id,a] of [['tower',28],['tech',37]] as const){
    for(const face of [29,37,48,80]){
      const {mid,cy,radius}=crownBadge(13,face,-46);
      expect(mid-13).toBe(face/2);
      expect(mid-radius).toBeGreaterThan(13);
      expect(cy-radius).toBeGreaterThanOrEqual(-46+3);
      expect(cy+radius+1).toBeLessThan(glazingHead(id,a,-43,-46,71));
    }
  }
});

it('seats the curved hall drum on its nine wall facets and the market on a level sill',async()=>{
  const {drumEdge}=await import('../../art/town/roofForms');
  const {chamberFacet}=await import('./districtRoofs');
  for(let i=0;i<9;i++){
    const facet=chamberFacet(0,24,0,i);
    expect(drumEdge(i/9,24,4).x).toBeCloseTo(facet.x);
    expect(drumEdge((i+.5)/9,24,4).drop).toBeCloseTo(facet.y);
  }
  for(let i=0;i<=8;i++)expect(drumEdge(i/8,24,0)).toEqual({x:i*6-24,drop:0});
});
