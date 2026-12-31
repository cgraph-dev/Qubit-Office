import {expect,it} from 'vitest';
import {localVisits} from './localVisits';
import {marinaNames} from '../../../../shared/residents';
import {marinaSeats,marinaIds,registerMarinaResidents} from './marinaResidents';
import {launchPeriod} from './marinaPlan';
import {clubPose} from './marinaTraffic';

it('keeps every seat on its hull through departure, rotation, and return',()=>{
  expect(marinaSeats.length).toBe(20);
  expect(marinaIds.size).toBe(20);
  const feet=new Map<string,{x:number;y:number}>();
  let longest=0,furthest=0;
  for(const seat of marinaSeats){
    const {craft,person}=seat;
    const start=craft.j*launchPeriod+(craft.club===2620?12:craft.club===2912?23:46);
    const active=new Set([person.id]);
    let previous;
    for(let n=-1;n<=541;n++){
      const t=start+n/30;
      feet.clear();
      registerMarinaResidents(t,active,feet);
      const p=feet.get(person.id)!;
      const boat=clubPose(craft,t);
      furthest=Math.max(furthest,Math.hypot(p.x/2-boat.x,p.y/2-boat.y));
      if(previous)longest=Math.max(longest,Math.hypot(previous.x-p.x,previous.y-p.y));
      previous=p;
    }
  }
  expect(furthest).toBeLessThan(10.1);
  expect(longest).toBeLessThan(5);
});

it('removes hired and replay identities without removing the other paddler',()=>{
  const local=localVisits();
  const feet=new Map<string,{x:number;y:number}>();
  local.sync(new Set([marinaNames.rental[0]]),false);
  registerMarinaResidents(19,local.outdoor,feet);
  expect(feet.size).toBe(19);
  expect(feet.has('resident/Ciro')).toBe(false);
  expect(feet.has('resident/Fia')).toBe(true);
  feet.clear();
  local.sync(new Set(),true);
  registerMarinaResidents(19,local.outdoor,feet);
  expect(feet.size).toBe(0);
});
