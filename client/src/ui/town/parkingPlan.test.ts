import { lightSites } from './nightNetwork';
import { expect,it } from 'vitest';
import { carParks,nearParking } from './parkingPlan';
import { directions,walking } from './harbor';

it('connects each parking walk to the fairground and keeps cars off the walk grid',()=>{
  expect(carParks).toHaveLength(10);
  for(const {left,right,road,side,back,route} of carParks){
    const end=route.slice(-2).map(p=>p*2);
    expect(directions(520,-208,end[0],end[1]).slice(-2)).toEqual(end);
    for(let x=left+8;x<right;x+=20){
      expect(walking.walkable(x/4,back/4)).toBe(true);
      for(let d=12;d<=36;d+=4){
        const y=back-side*d;
        expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(false);
        expect(nearParking(x,y,10,20)).toBe(true);
      }
    }
  }
});

it('keeps light poles and their lanterns clear of parking bays and entrances',()=>{
  const conflicts=lightSites().filter(({x,y,path})=>nearParking(x,y,8,path?11:17));
  expect(conflicts).toEqual([]);
});
