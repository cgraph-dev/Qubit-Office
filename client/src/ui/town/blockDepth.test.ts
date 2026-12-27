import { expect, it } from 'vitest';
import { roofJoin } from './blockDepth';
import { bankBay, bankPier, districtBand, districts } from './districtRoofs';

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
