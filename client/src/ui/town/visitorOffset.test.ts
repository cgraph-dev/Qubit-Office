import { expect, it, vi } from 'vitest';
import { readVisitor, visitorOffset } from './visitor';

it('keeps the normal overview position when the entrance is clear', () => {
  expect(visitorOffset(19, 23, 1, () => true)).toEqual({ dx: 0, below: true });
});

it('flips above the player when the marina lies below the marker', () => {
  expect(visitorOffset(19, 23, 1, (_, top, _w, h) => top + h < 6))
    .toEqual({ dx: 0, below: false });
});

it('tries a small lateral shift when destinations flank the player', () => {
  expect(visitorOffset(19, 23, 1, dx => dx >= 10)).toEqual({ dx: 10, below: true });
});

it('uses the saved visitor in both street views and falls back on invalid storage',async()=>{
  const {appearanceFromSeed}=await import('../../art');
  const base=appearanceFromSeed(224);
  const parts={accessory:'glasses_3',hairStyle:'bun',eyeStyle:'round_2',top:'#28d594'};
  const getItem=vi.fn().mockReturnValueOnce(JSON.stringify({name:'Rin',look:'f',parts})).mockReturnValue('bad');
  vi.stubGlobal('localStorage',{getItem});
  try {
    expect(readVisitor(base)).toMatchObject({name:'Rin',look:{look:'f',...parts}});
    expect(readVisitor(base)).toEqual({name:'',look:base});
  }finally{vi.unstubAllGlobals()}
});
