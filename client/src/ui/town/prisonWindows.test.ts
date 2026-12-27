import { it, expect } from 'vitest';
import { windowCall } from './prisonWindows';

it('alternates speakers between actual barred windows, with a pause after each reply', () => {
  expect(windowCall(1)).toMatchObject({ x:12, turn:0 });
  expect(windowCall(3.75)).toBeUndefined();
  expect(windowCall(4)).toMatchObject({ x:88, turn:1 });
  expect(windowCall(8)).toBeUndefined();
  expect(windowCall(32)?.x).toBe(88);
  expect(windowCall(64)?.second).toBe(true);
});

it('leaves one continuous sightline behind the fixed grille on every floor',async()=>{
  const {cellSpan,cellBars,cellRows,towerCentres}=await import('./prisonWindows');
  const {paintedLights}=await import('./windowFrame');
  const panes=paintedLights('barredCell',cellSpan,cellSpan);
  expect(panes).toHaveLength(1);
  for(const bar of cellBars){
    expect(Math.abs(bar)+.45).toBeLessThan(panes[0].w/2);
    expect(Math.abs(bar)-.45).toBeGreaterThan(2);
  }
  for(const x of towerCentres){
    expect(x-cellSpan/2).toBeGreaterThan(0);
    expect(x+cellSpan/2).toBeLessThan(100);
  }
  for(const [i,y] of cellRows.entries()){
    if(i)expect(y).toBeGreaterThan(cellRows[i-1]+cellSpan+3);
    expect(y+cellSpan+3).toBeLessThan(95);
  }
});

it('fits the observation walk between the two projecting watchtowers',async()=>{
  const {watchGallery:{left,right,bays},towerCentres,towerHalf}=await import('./prisonWindows');
  expect(left).toBeGreaterThanOrEqual(towerCentres[0]+towerHalf+2);
  expect(right).toBeLessThan(towerCentres[1]-towerHalf);
  expect((left+right)/2).toBe(50);
  expect((right-left)/bays).toBeGreaterThan(6);
});
