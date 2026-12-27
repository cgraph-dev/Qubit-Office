import {expect, it} from 'vitest';
import {groundPitch} from '../../art/town/projection';
import {platforms, publicSigns} from './publicSigns';
import {railCalls, railLines, trainAt} from './railSchedule';

it('protects the fair marquee and every platform badge in projected coordinates',()=>{
  expect(publicSigns).toHaveLength(5);
  expect(publicSigns[0]).toMatchObject({x:640,y:-140*groundPitch,width:64});
  platforms.flat().forEach(({x,edge,side,sign},i)=>{
    const railY=edge-side*7;
    // Allow 16 units north of the track centre for the raised carriage roof.
    if(side<0)expect(sign.y+sign.height).toBeLessThanOrEqual(railY-16);
    else expect(sign.y).toBeGreaterThan(railY+7);
    expect(sign.x+sign.width<=x || sign.x>=x+21).toBe(true);
    expect(publicSigns[i+1].x).toBe(2*sign.x);
    expect(publicSigns[i+1].y).toBe(2*sign.y*groundPitch);
  });
});

it('matches only the boarding platform in either direction',()=>{
  railCalls.forEach((calls,line)=>calls.forEach((call,i)=>{
    const train=trainAt(line,call.departure-.1);
    expect(train.stopped).toBe(true);
    expect(train.index+railLines[line].origin).toBe(platforms[line][i].x);
  }));
});

it('seats both sign supports and end bays on the platform clear of the track',()=>{
  for(const {sign,foot,deck,top,depth,edge,side} of platforms.flat()){
    expect(sign.x).toBeGreaterThan(deck.left);
    expect(sign.x+sign.width).toBeLessThan(deck.right);
    expect(foot.x).toBe(sign.x+sign.width/2);
    expect(foot.y).toBeGreaterThan(top);
    expect(foot.y).toBeLessThan(top+depth);
    expect((foot.y-edge)*side).toBeGreaterThan(2);
  }
});
