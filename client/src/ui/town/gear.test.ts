import { expect,it } from 'vitest';
import { equipment,readGear,recallGear } from './gear';
import { cityAppearance } from './cityAppearance';
import { renderCharacter,studioSample } from '../../art/character/render';
import { editorOptions } from '../../art/character/appearance';
import { ACCESSORIES, eyeStyles, parseAppearanceParts } from '../../../../shared/appearance';

it('restores valid gear, isolates dyes and rejects invalid equipment',()=>{
  expect(equipment).toHaveLength(25);
  const state=readGear('{"index":2,"dyes":["bogus","#ac9876"]}');
  expect(readGear('{"index":24,"pet":6}').pet).toBe(6);
  expect(readGear('{"index":0,"pet":17}').pet).toBe(0);
  expect(state.index).toBe(2);
  for(let pet=11;pet<=16;pet++)expect(readGear(JSON.stringify({index:1,pet})).pet).toBe(pet);
  expect(state.dyes[0]).toBe(equipment[0].color);
  expect(state.dyes[1]).toBe('#ac9876');
  expect(readGear('{"index":999}').index).toBe(0);
});

it('caches identical looks and tracks changed part values',()=>{
  const parts={hair:'#ffffff'};
  const a=cityAppearance(4,{parts});
  expect(cityAppearance(4,{parts:{...parts}})).toBe(a);
  parts.hair='#000000';
  expect(cityAppearance(4,{parts})).not.toBe(a);
});

for (const key of ['skinDetail','shoeStyle','eyeStyle','hairStyle','facialHair','topStyle','bottomStyle','accessory'] as const) {
  const count=key==='accessory'?50:40;
  it('renders '+count+' distinct additions for '+key,()=>{
    const base=cityAppearance(42,{parts:{accessory:'none',hairStyle:'short',facialHair:'none',topAccent:'#cc6331'}});
    const seen=new Map<string,string>();
    const samples=new Map<string,string>();
    for(const value of editorOptions(base)[key].slice(-count)){
      const parts={[key]:value};
      const sample=studioSample({...base,...parts},key);
      const signature2=sample.data.join(',');
      expect(samples.get(signature2),value).toBeUndefined();
      samples.set(signature2,value);
      expect(parseAppearanceParts(parts)).toEqual(parts);
      const signature=(['down','left','up','right'] as const).map(dir=>{
        const {buf}=renderCharacter({appearance:{...base,...parts},dir,pose:'stand',frame:0});
        return buf.data.join(',');
      }).join('|');
      expect(seen.get(signature),value).toBeUndefined();
      seen.set(signature,value);
    }
    expect(seen.size).toBe(count);
  });
}

import frames from '../../assets/spells/frames.json';
import {spellCue, spellVoices} from '../../audio/spells';
import {SoundScheduler, DEFAULT_SOUND_SETTINGS} from '../../audio/scheduler';

it('pairs each magic item with its own sheet and sound under social volume controls',()=>{
  expect(spellCue(0)).toBe('snap');
  expect(frames.length).toBe(equipment.length-1);
  expect(new Set(frames.map(f=>f.name)).size).toBe(24);
  expect(new Set(spellVoices.map(v=>v.join(','))).size).toBe(24);
  const scheduler=new SoundScheduler();
  frames.forEach(({x,y,w,h},i)=>{
    expect(x>=0&&x<w&&y>=0&&y<h).toBe(true);
    const cue=spellCue(i+1);
    expect(cue).not.toBe('snap');
    scheduler.configure(true,{...DEFAULT_SOUND_SETTINGS,social:false});
    expect(scheduler.decide(cue,i*2000)).toBeNull();
    scheduler.configure(true,DEFAULT_SOUND_SETTINGS);
    expect(scheduler.decide(cue,i*2000+1000)).not.toBeNull();
  });
});

it('restores a complete quick set independently of current dyes and drops invalid slots',()=>{
  const saved={index:10,pet:10,color:'#ace123'};
  const state=readGear(JSON.stringify({index:2,slots:[saved,{...saved,pet:-1},{...saved,color:'blue'},{...saved,index:25},saved]}));
  expect(state.slots).toEqual([saved,null,null,null]);
  expect(recallGear(state,1)).toBe(false);
  expect(state.index).toBe(2);
  expect(recallGear(state,0)).toBe(true);
  expect(state).toMatchObject({index:10,pet:10});
  expect(state.dyes[10]).toBe(saved.color);
  state.dyes[10]='#5599ff';
  expect(state.slots[0]).toEqual(saved);
  expect(readGear(JSON.stringify(state)).slots[0]).toEqual(saved);
  expect(readGear('{"index":2}').slots).toEqual([null,null,null,null]);
});

it('retains the selected footwear, waist trim and sleeves when seated',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'short',accessory:'none',topStyle:'jacket_1',bottomStyle:'pants_1',shoeStyle:'boot_1'}});
  for(const dir of ['down','left','right'] as const)for(const frame of [0,3]){
    const sample=(appearance:typeof base)=>renderCharacter({appearance,dir,pose:'sit',frame}).buf.data.join(',');
    const dressed=sample(base);
    expect(sample({...base,shoeStyle:'runner_4'})).not.toBe(dressed);
    expect(sample({...base,bottomStyle:'pants_3'})).not.toBe(dressed);
    expect(sample({...base,topStyle:'jacket_3'})).not.toBe(dressed);
  }
});

it('keeps pupils visible through clear frames and closes both lids during blinks',()=>{
  for(const skin of ['#ffe2cc','#7a4a31','#5a3623']){
    const base=cityAppearance(42,{parts:{skin,hairStyle:'buzz',facialHair:'beard',accessory:'none'}});
    const render=(appearance:typeof base,blink=false)=>renderCharacter({appearance,dir:'down',pose:'stand',blink,frame:0}).buf;
    const pixel=(buf:ReturnType<typeof render>,x:number,y:number)=>buf.data.slice(4*(y*buf.w+x),4*(y*buf.w+x+1));
    for(const eyeStyle of ['none','round_3','soft_1','bold_6','sharp_2','sleepy_4'] as const){
      const open=render({...base,eyeStyle});
      for(const accessory of ['glasses','glasses_1','glasses_5','glasses_8'] as const){
        const dressed=render({...base,eyeStyle,accessory});
        const closed=render({...base,eyeStyle,accessory},true);
        for(const x of [9,14]){
          expect(pixel(dressed,x,11)).toEqual(pixel(open,x,11));
          expect(pixel(dressed,x,12)).toEqual(pixel(open,x,12));
          expect(pixel(closed,x,11)).not.toEqual(pixel(open,x,11));
        }
      }
    }
  }
});

it('preserves the chosen brown iris through every open-eye tint and clear lens',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',eyes:'#4a2f22',accessory:'glasses_5'}});
  for(const eyeStyle of eyeStyles){
    const {buf}=renderCharacter({appearance:{...base,eyeStyle},dir:'down',pose:'stand',frame:0});
    for(const x of [9,14]){
      const offset=4*(12*buf.w+x);
      expect(Array.from(buf.data.slice(offset,offset+3)),eyeStyle).toEqual([74,47,34]);
    }
  }
});

it('holds the brow line through blinks and leaves the full lens clear in profile and front view',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',accessory:'none'}});
  for(const eyeStyle of eyeStyles)for(const dir of ['down','left','right'] as const){
    const draw=(accessory:'none'|'glasses_5'|'glasses_6',blink=false)=>
      renderCharacter({appearance:{...base,eyeStyle,accessory},dir,pose:'stand',frame:0,blink}).buf;
    const bare=draw('none');
    const strip=(b:typeof bare,x:number,y:number,w:number)=>b.data.slice(4*(y*b.w+x),4*(y*b.w+x+w));
    expect(strip(draw('none',true),0,9,bare.w)).toEqual(strip(bare,0,9,bare.w));
    for(const style of ['glasses_5','glasses_6'] as const){
      const framed=draw(style);
      for(const x of dir==='down'?[9,14]:[dir==='left'?8:15]){
        for(const y of [11,12])expect(strip(framed,x-1,y,3)).toEqual(strip(bare,x-1,y,3));
      }
    }
  }
});

it('retains the chosen locks under headwear and clears the eyes through every stride',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',accessory:'none',eyes:'#247ab2',facialHair:'none'}});
  for(const accessory of ['cap','beanie','none'] as const){
    const cuts=new Set<string>();
    for(const hairStyle of ['long_1','long_2','long_3','long_4','bob_1','bob_2','bob_3','bob_4','ponytail_1','ponytail_2','ponytail_3','ponytail_4'] as const){
      const appearance={...base,hairStyle,accessory};
      const rear=renderCharacter({appearance,dir:'up',pose:'stand',frame:0}).buf;
      cuts.add(rear.data.slice(4*rear.w*10,4*rear.w*25).join(','));
      for(let frame=0;frame<8;frame++){
        const {buf}=renderCharacter({appearance,dir:'down',pose:'run',frame});
        const y=13-Number(frame%4>=2)+Number(frame%4===1);
        for(const x of [9,14]){
          const start=(buf.w*y+x)*4;
          expect(Array.from(buf.data.slice(start,start+3)),hairStyle).toEqual([36,122,178]);
        }
      }
    }
    expect(cuts.size).toBe(12);
  }
});

it('keeps the raised toe in front of the seated garment',()=>{
  const base=cityAppearance(42,{parts:{shoeStyle:'boot_2',shoes:'#882431'}});
  const toe=(bottomStyle:'pants_3'|'skirt_4'|'shorts_2')=>{
    const {buf}=renderCharacter({appearance:{...base,bottomStyle},dir:'down',pose:'sit',frame:3});
    const i=4*(29*buf.w+13);
    return buf.data.slice(i,i+12);
  };
  expect(toe('pants_3')).toEqual(toe('skirt_4'));
  expect(toe('pants_3')).toEqual(toe('shorts_2'));
});

it('keeps front and rear construction separate for each studio garment and shoe',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',accessory:'none',facialHair:'none',topAccent:'#cc6331'}});
  for(const key of ['topStyle','shoeStyle'] as const){
    for(const value of editorOptions(base)[key].slice(-40)){
      const sample=(dir:'down'|'up')=>{
        const {buf}=renderCharacter({appearance:{...base,[key]:value,lanyard:null},dir,pose:'stand',frame:0});
        const [start,end]=key==='shoeStyle'?[26,31]:[16,22];
        return buf.data.slice(4*start*buf.w,4*end*buf.w);
      };
      expect(sample('up'),value).not.toEqual(sample('down'));
    }
  }
});

it('reserves the pupil and speaking lip anchors through face and accessory changes',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',accessory:'none',facialHair:'none',eyeStyle:'round_2',skinDetail:'none'}});
  for(const dir of ['down','left','right'] as const){
    const sample=(appearance:typeof base,shift=0)=>{
      const {buf}=renderCharacter({appearance,dir,pose:'talk',frame:0});
      const anchors=dir==='down'?[[9,11],[14,11],[11,14],[12,14]]:dir==='left'?[[8,11],[7,14]]:[[15,11],[16,14]];
      return anchors.flatMap(([x,y])=>Array.from(buf.data.slice(4*((y+shift)*buf.w+x),4*((y+shift)*buf.w+x+1))));
    };
    const baseline=sample(base);
    for(const key of ['skinDetail','facialHair','accessory'] as const){
      for(const value of editorOptions(base)[key]){
        if(value==='sunglasses')continue;
        // Novelty hats lift the whole rig by one pixel to keep the crown in frame.
        const shift=key==='accessory'&&/^cap_(9|1\d)$/.test(value)?1:0;
        expect(sample({...base,[key]:value},shift),dir+' '+value).toEqual(baseline);
      }
    }
  }
});

it('retains the cut below a cap from behind',()=>{
  const base=cityAppearance(42,{parts:{accessory:'cap'}});
  for(const n of [1,2,3,4] as const){
    const cuts=new Set<string>();
    for(const style of ['short','spiky','side_part','bun'] as const){
      const appearance={...base,hairStyle:`${style}_${n}` as const};
      const {buf}=renderCharacter({appearance,dir:'up',pose:'stand',frame:0});
      cuts.add(buf.crop(5,11,14,7).data.join(','));
    }
    expect(cuts.size).toBe(4);
  }
});

it('keeps a dark connected pupil for every style even with white iris dye',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',accessory:'glasses_5',eyes:'#ffffff',skin:'#ffe2cc'}});
  for(const eyeStyle of eyeStyles)for(const dir of ['down','left','right'] as const){
    const {buf}=renderCharacter({appearance:{...base,eyeStyle},dir,pose:'stand',frame:0});
    const dark=(x:number,y:number)=>{
      const i=4*(y*buf.w+x);
      return buf.data[i]+buf.data[i+1]+buf.data[i+2]<270 && buf.data[i+3]===255;
    };
    for(const x of dir==='down'?[9,14]:[dir==='left'?8:15]){
      expect(dark(x,11),eyeStyle).toBe(true);
      expect(dark(x,10)||dark(x-1,11)||dark(x+1,11),eyeStyle).toBe(true);
    }
  }
});

it('keeps the nose bridge clear below every optical frame and fringe',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'curly_4',skin:'#784731',eyeStyle:'bold_4',facialHair:'none'}});
  for(const accessory of ACCESSORIES.filter(value=>value.startsWith('glasses'))){
    const {buf}=renderCharacter({appearance:{...base,accessory},dir:'down',pose:'stand',frame:0});
    for(const x of [11,12])for(const y of [11,12]){
      expect(Array.from(buf.crop(x,y,1,1).data),accessory).toEqual([120,71,49,255]);
    }
  }
});

it('keeps earring drops outside both cheeks as the character walks',()=>{
  const base=cityAppearance(42,{parts:{hairStyle:'buzz',accessory:'none',skinDetail:'star_8'}});
  for(const frame of [0,1,2,3,4,5,6,7]){
    const face=(appearance:typeof base)=>renderCharacter({appearance,dir:'down',pose:'walk',frame}).buf.crop(7,10,10,8).data;
    const bare=face(base);
    for(const accessory of ACCESSORIES.filter(value=>value.startsWith('earrings'))){
      expect(face({...base,accessory}),accessory).toEqual(bare);
    }
  }
});
