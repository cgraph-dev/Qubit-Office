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
