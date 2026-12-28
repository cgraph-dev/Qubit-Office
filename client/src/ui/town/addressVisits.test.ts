import { lakeHomes } from './stadiumPlan';
import { valleyHomes } from './valley';
import { summitHomes } from './summitPlan';
import { campusHomes } from './gardenStreets';
import { hillHomes } from './hillPlan';
import { expect, it } from 'vitest';
import { addressDoor, addressLots, addressPose, beginAddressVisit, localAddresses } from './addressVisits';
import { directions, lots } from './harbor';
import { dispatchResidents } from './residentTrips';
import { advanceWalker } from './yielding';

it('lets residents choose and traverse every secondary entrance without a forced goal',()=>{
  const stops={...lots,...addressLots};
  const residents=Object.entries(lots).map(([target,[x,y]],seed)=>({
    target, recent:[target],
    person:{x,y,seed,visits:0,entered:0,pause:0,route:[] as number[],outside:'',inside:''},
  }));
  expect(Object.keys(addressLots)).toHaveLength(29+hillHomes.length+campusHomes.length+summitHomes.length+valleyHomes.length+lakeHomes.length);
  expect(addressLots['home/3388/568']).toEqual([6776,1136]);
  expect(addressLots['home/3440/568']).toEqual([6880,1136]);
  // Non-classic city dispatch tracks vacant destinations across ticks.
  const vacantSince=new Map<string,number>();
  const seen=new Set<string>();
  const returned=new Set<string>();
  for(let clock=8;clock<=3600 && returned.size<localAddresses.length;clock+=.25){
    const ready=residents.filter(l=>!l.person.route.length && addressLots[l.target]);
    const old=ready.map(l=>l.target);
    dispatchResidents(residents,stops,directions,clock,new Set(),12,undefined,vacantSince);
    ready.forEach((l,i)=>{if(l.person.route.length)returned.add(old[i]);});
    if(new Set(residents.map(l=>l.target)).size!==residents.length)throw Error('Double booking');
    for(const {person:p,target} of residents){
      if(!p.route.length)continue;
      advanceWalker(p,.25);
      if(p.route.length)continue;
      if(!addressLots[target]){
        p.visits++;
        p.pause=clock+9;
        continue;
      }
      expect([p.x,p.y]).toEqual(addressLots[target]);
      seen.add(target);
      beginAddressVisit(p,clock);
      const frame=(now:number)=>{
        const doors=new Map<string,number>();
        addressDoor(doors,target,p,now);
        return {pose:addressPose(target,p,now),open:doors.get(target)??0};
      };
      expect(frame(clock+.2)).toMatchObject({pose:{inside:false,leaving:false},open:1});
      expect(frame(clock+2)).toMatchObject({pose:{inside:true,alpha:0},open:0});
      expect(frame(p.pause-.2)).toMatchObject({pose:{inside:false,leaving:true},open:1});
      expect(frame(p.pause+1).open).toBe(0);
    }
  }
  expect(seen).toEqual(new Set(Object.keys(addressLots)));
  expect(returned).toEqual(seen);
},20000);
