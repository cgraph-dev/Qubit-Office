import {expect,it} from 'vitest';
import {wetFrame,type Effect} from './wetPixels';
import {clips} from '../../assets/wet.json';

it('never crosses a clip boundary, including the last frame and loop seam',()=>{
  let end=0;
  for(const name of Object.keys(clips) as Effect[]){
    const {start,count,ms,loop}=clips[name];
    expect(start).toBe(end);
    expect(wetFrame(name,-.001)).toBe(-1);
    expect(wetFrame(name,0)).toBe(start);
    expect(wetFrame(name,(ms-1)/1000)).toBe(start+count-1);
    expect(wetFrame(name,ms/1000)).toBe(loop?start:-1);
    end+=count;
  }
});
