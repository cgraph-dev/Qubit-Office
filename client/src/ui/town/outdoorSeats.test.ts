import {expect,it} from 'vitest';
import {activitySeats,directions,walking} from './harbor';
import {benchAsset,breakPlaces,breakSeat,furnitureSeats,tableChairs} from './outdoorSeats';
import {gardenVisit,seatDetour,visitLength} from './excursions';
import {chooseBench} from './map';

it('keeps individual chairs facing their own table and gives benches two places',()=>{
  const [west,east]=tableChairs(100,50);
  expect([west.bench,west.facing,east.bench,east.facing]).toEqual([[180,100],'right',[220,100],'left']);
  const singles=new Set([west.bench,east.bench]);
  const spot=chooseBench([west.bench],[],undefined,0,singles)!;
  expect(spot.side).toBe(0);
  expect(chooseBench([west.bench],[spot],undefined,0,singles)).toBeUndefined();
  expect(chooseBench([west.bench,east.bench],[],spot,0,singles)?.bench).toBe(east.bench);
  const {bench}=benchAsset(88,80,30,34);
  const first=chooseBench([bench],[],undefined,0,singles)!;
  const second=chooseBench([bench],[],first,0,singles)!;
  expect(second.side).toBe(-first.side);
  expect(chooseBench([bench],[second],first,0,singles)).toBeUndefined();
});

it('does not duplicate controls on existing benches or repeated paint layers',()=>{
  const seating=tableChairs(100,50);
  const found=furnitureSeats([{seating},{seating:tableChairs(100,50)}],[[180,100]]);
  expect([...found.values()]).toEqual([seating[1]]);
  expect(found.has(seating[1].bench)).toBe(true);
});

it('keeps both athletes clear of the visitor for every break rotation',()=>{
  for(const name of ['court','football']){
    const section=activitySeats.sections.get(name)!;
    expect(section[0].facing).toBe('left');
    for(let i=0;i<12;i++){
      const places=breakPlaces(section,i);
      expect(places[0][0]).toBe(places[1][0]);
      for(const occupied of places)
        expect(breakPlaces(section,breakSeat(section,i,occupied))).not.toContain(occupied);
    }
  }
});

it('connects each park and court bay to the city pedestrian network',()=>{
  expect(activitySeats.seating).toHaveLength(36);
  for(const {bench:[x,y]} of activitySeats.seating){
    const end=walking.nearestWalkable(Math.round(x/8),Math.round(y/8),1)!;
    expect(directions(4960,2080,end.x*8,end.y*8).slice(-2)).toEqual([end.x*8,end.y*8]);
  }
});

it('faces the swimming lanes from two distinct sets of six selectable seats',()=>{
  const seats=activitySeats.sections.get('pool')!;
  expect(seats).toHaveLength(12);
  for(const [i,s] of seats.entries()){
    expect(s.facing).toBe('up');
    if(i)expect(s.bench[0]-seats[i-1].bench[0]).toBeGreaterThan(s.half*2);
  }
});

it('stays at the errand when a visitor holds the seat and rejoins at the same time',()=>{
  for(const site of ['forest','cafe','station']){
    let sits=false;
    for(let t=0;t<visitLength(site);t+=.1){
      const step=gardenVisit(site,t), busy=gardenVisit(site,t,true);
      if(seatDetour(site,t)){
        if(step && 'seated' in step && step.seated)sits=true;
        expect(busy?.pose).not.toBe('sit');
      }else expect(busy).toEqual(step);
    }
    expect(sits,site).toBe(true);
  }
});
