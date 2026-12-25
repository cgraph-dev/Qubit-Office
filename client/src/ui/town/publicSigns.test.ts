import {expect, it} from 'vitest';
import {groundPitch} from '../../art/town/projection';
import {platforms, publicSigns} from './publicSigns';
import {railCalls, railLines, trainAt} from './railSchedule';

it('protects the fair marquee and every platform badge in projected coordinates',()=>{
  expect(publicSigns).toHaveLength(5);
  expect(publicSigns[0]).toMatchObject({x:640,y:-140*groundPitch,width:64});
  platforms.flat().forEach(({x,top,depth,sign},i)=>{
    expect(sign.y).toBeGreaterThanOrEqual(top);
    expect(sign.y+sign.height).toBeLessThanOrEqual(top+depth);
    expect(sign.x+sign.width).toBeLessThan(x);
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
