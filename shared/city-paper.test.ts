import {expect,it} from 'vitest';
import {comparePaper} from './city-paper';
it('uses next-mark entry and exit, including an exact stop and both costs',()=>{
  const rows=['1.0919','1.0953','1.0921','1.0882','1.0877','1.0887'].map((mark,day)=>({day,mark}));
  expect(comparePaper(rows,-48)).toEqual({entry:2,exit:4,end:5,stopped:-48,held:-38,difference:-10});
  expect(comparePaper(rows,0)).toBeUndefined();
  expect(comparePaper(rows.slice(0,3),0)).toBeUndefined();
  expect(comparePaper([...rows,{day:6,mark:'missing'}],-48)).toBeUndefined();
});
