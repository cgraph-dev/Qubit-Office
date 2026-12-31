import { expect,it } from 'vitest';
import { currentLines,bridgeWakes } from './glacialFlow';
import { summitBridges } from './summitPlan';
import { valleyDecks } from './reservePlan';

it('keeps distinct currents inside the 48 unit stream through the eastward bend',()=>{
  const lines=currentLines(),axis=lines[2];
  expect(axis.some(p=>p.x>1900 && p.y> -340)).toBe(true);
  for(const [i,line] of lines.entries()){
    expect(line.every(({x,y},j)=>Math.abs(Math.hypot(x-axis[j].x,y-axis[j].y)-[15,7,0,7,15][i])<.001)).toBe(true);
    expect(line.every(({x,y},j)=>!j||Math.hypot(x-line[j-1].x,y-line[j-1].y)<6)).toBe(true);
  }
});
it('locates three downstream wakes on the actual river course',()=>{
  const spans=[...summitBridges,valleyDecks[0]];
  for(const [i,wake] of bridgeWakes().entries()){
    expect(wake).toHaveLength(25);
    expect(wake.every(p=>p.y>spans[i][1])).toBe(true);
  }
});

it('starts each current beyond the actual rail and follows the bend at equal intervals',async()=>{
  const {outletWakes,alpineDecks}=await import('./alpineCrossings');
  const {deckBounds}=await import('./deckProfile');
  for(const [i,wake] of [...bridgeWakes(),...outletWakes()].entries()){
    const span=alpineDecks[i],vertical=span[0]===span[2];
    const [x,y,w,h]=deckBounds(span);
    expect(wake).toHaveLength(25);
    for(const [k,p] of wake.entries()){
      expect(vertical?p.x-x-w:p.y-y-h).toBeGreaterThan(1.9);
      if(k){
        const d=Math.hypot(p.x-wake[k-1].x,p.y-wake[k-1].y);
        expect(d).toBeCloseTo(i<3?1:16/24,2);
      }
    }
  }
});

it('joins the meltwater sheets continuously at each lip and at the lake',async()=>{
  const {channelAt,ledges,plunge}=await import('./summitFalls');
  for(const lip of ledges)expect(channelAt(lip.y)).toEqual(lip);
  expect(channelAt(plunge.y+12)).toEqual(plunge);
  for(let y=ledges[0].y;y<plunge.y;y++){
    const a=channelAt(y),b=channelAt(y+1);
    expect(a.r).toBeGreaterThan(4);
    for(const side of [-1,1])expect(Math.abs(b.x-a.x+side*(b.r-a.r))).toBeLessThan(2.5);
  }
});
