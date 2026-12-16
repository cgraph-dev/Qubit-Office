import {expect, it} from 'vitest';
import {winterBar} from './winter';
import {CATEGORY_OF} from './scheduler';

it('plays a bounded 32-bar winter score through the music bus',()=>{
  expect(CATEGORY_OF.winterTheme).toBe('music');
  const phrases=new Set<string>();
  for(let i=0;i<32;i++){
    const notes:number[]=[];
    winterBar(i,(hz,time,gain,length)=>{
      expect(hz>0 && hz<3000 && time>=0 && time<2 && length>0 && gain<=.08).toBe(true);
      notes.push(hz);
    });
    phrases.add(notes.join());
  }
  expect(phrases.size).toBeGreaterThan(20);
});
