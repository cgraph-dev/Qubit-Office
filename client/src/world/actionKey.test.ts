import {expect,it,vi} from 'vitest';
import {gearKey} from './actionKey';

function key(key:string,code:string,extra:Partial<KeyboardEvent>={}){
  return {key,code,preventDefault:vi.fn(),stopPropagation:vi.fn(),...extra} as unknown as KeyboardEvent;
}

it('leaves both Ctrl keys and modified shortcuts untouched',()=>{
  const select=vi.fn(()=>true);
  for(const code of ['ControlRight','ControlLeft']){
    const press=key('Control',code,{ctrlKey:true});
    expect(gearKey(press,select)).toBe(false);
    expect(press.preventDefault).not.toHaveBeenCalled();
  }
  expect(gearKey(key('b','KeyB',{ctrlKey:true}),select)).toBe(false);
  expect(select).not.toHaveBeenCalled();
});

it('recalls physical number slots on AZERTY while leaving unavailable slots alone',()=>{
  const select=vi.fn((slot:number)=>slot===1);
  expect(gearKey(key('é','Digit2'),select)).toBe(true);
  expect(gearKey(key('2','Numpad2'),select)).toBe(true);
  expect(gearKey(key('&','Digit1'),select)).toBe(false);
  expect(gearKey(key('2','Digit2',{ctrlKey:true}),select)).toBe(false);
  expect(select.mock.calls).toEqual([[1],[1],[0]]);
});
