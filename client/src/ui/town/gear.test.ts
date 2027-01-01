import { expect,it } from 'vitest';
import { equipment,readGear } from './gear';
import { cityAppearance } from './cityAppearance';
import { renderCharacter } from '../../art/character/render';
import { editorOptions } from '../../art/character/appearance';
import { parseAppearanceParts } from '../../../../shared/appearance';

it('restores valid gear, isolates dyes and rejects invalid equipment',()=>{
  expect(equipment).toHaveLength(21);
  const state=readGear('{"index":2,"dyes":["bogus","#ac9876"]}');
  expect(state.index).toBe(2);
  expect(state.dyes[0]).toBe(equipment[0].color);
  expect(state.dyes[1]).toBe('#ac9876');
  expect(readGear('{"index":21}').index).toBe(0);
});

it('caches identical looks and tracks changed part values',()=>{
  const parts={hair:'#ffffff'};
  const a=cityAppearance(4,{parts});
  expect(cityAppearance(4,{parts:{...parts}})).toBe(a);
  parts.hair='#000000';
  expect(cityAppearance(4,{parts})).not.toBe(a);
});

for (const key of ['skinDetail','shoeStyle','eyeStyle','hairStyle','facialHair','topStyle','bottomStyle','accessory'] as const) {
  it('renders 20 distinct additions for '+key,()=>{
    const base=cityAppearance(42,{parts:{accessory:'none',hairStyle:'short',facialHair:'none',topAccent:'#cc6331'}});
    const seen=new Map<string,string>();
    for(const value of editorOptions(base)[key].slice(-20)){
      const parts={[key]:value};
      expect(parseAppearanceParts(parts)).toEqual(parts);
      const signature=(['down','left','up','right'] as const).map(dir=>{
        const {buf}=renderCharacter({appearance:{...base,...parts},dir,pose:'stand',frame:0});
        return buf.data.join(',');
      }).join('|');
      expect(seen.get(signature),value).toBeUndefined();
      seen.set(signature,value);
    }
    expect(seen.size).toBe(20);
  });
}
