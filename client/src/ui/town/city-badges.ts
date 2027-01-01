import {cityAmbient} from './weather';
import {skyLight} from '../../world/render/skyLight';
import {seasonalThemeFor, type WorldOptions} from '../../world/api';
import {districtStyle} from '../../world/layout/roomStyle';
import {vista} from '../../world/render/interiorArt';

export function districtView(id:string,prefs?:Pick<WorldOptions,'daylight'|'theme'>){
  // These are stills. Leaving a live canvas in each scroll row promotes
  // both the thumbnail and overlapping siblings into compositor layers.
  const view=document.createElement('canvas');
  view.width=72;view.height=20;

  const c=view.getContext('2d',{willReadFrequently:true});
  if(c){
    const light=cityAmbient(prefs?.daylight??'auto');
    vista(c,0,0,districtStyle(id),0,light.night,Array.from(id).reduce((n,ch)=>n+ch.charCodeAt(0),0),skyLight(light.solar),seasonalThemeFor(prefs?.theme,new Date()));
  }
  const image=document.createElement('img');
  image.className='crew-vista';
  image.alt='';
  image.draggable=false;
  image.width=view.width;
  image.height=view.height;
  image.src=view.toDataURL();
  return image;
}
import {hudIcon} from '../icons';
import {h} from '../dom';

const glyphs:Record<string,string[]> = {
  library:['.kkk.......','.kwkkkkkkk.','.kaakwkkwk.','.kaaktkkbk.','.kwaktkkbk.','.kaaktkkwk.','.kaakwkkbk.','.kwaktkkbk.','kkkkkkkkkkk','kooaaaaaook'],
  case:['....kkk....','...kaawk...','...kawak...','..kaakwak..','..kaakwak..','.kaakakwaak.','.kaaawaaak.','kaaaakwaaak','kaaaaaaaaak','kkkkkkkkkkk'],
  terminal:['kkkkkkkkkkk','kwwwwwwwwwk','kbbbbbbbbbk','kkwkkkkkkkk','kkkwkkkkkkk','kkkkwkkkkkk','kkkwkkkkkkk','kkwkkktttkk','kkkkkkkkkkk'],
  workspace:['....kkk....','.kk.ktk.kk.','kttkktkkttk','.ktwwwwwtk.','kkwwkkkwwkk','ktwwkakwwtk','kkwwkkkwwkk','.ktwwwwwtk.','kttkktkkttk','.kk.kkk.kk.'],
  route:['......kkkk.','.....kwwaak','.....kawaak','......kakk.','..kkk..k...','.ktttk.....','.ktkk......','..kttttttk.','....kkkkkk.'],
  buildings:['....kkk....','....kwk....','.kkkkakkkk.','.kwwakbbbk.','.kakakbwbbk.','.kawakbbbk.','.kakakbwbk.','.kaakkkbbk.','kkookwkbbkk','kkkkkkkkkkk'],
  people:['...kkkkk...','..kowwwok..','..kaaaaak..','..kwkwkwk..','..kwwwwwk..','...koook...','.kkbkwkbkk.','kbbbtwtbbbk','kbbbbtbbbbk','kkkkkkkkkkk'],
  inbox:['...........','kkkkkkkkkkk','kwwwwwwwwwk','kbtwwwwwtbk','kbbtkwktbbk','kbbbkakbbbk','kbtbbkbbtbk','ktbbbbbbbtk','kkkkkkkkkkk'],
  tasks:['...kkkkk...','.kkkwwwkkk.','.kbkaaakbk.','.kbkkkkkbk.','.kbwwwbbbk.','.kbbbbbtbk.','.kbwbbttbk.','.kbbbttbbk.','.kbbbbbbbk.','.kkkkkkkkk.'],
  runtime:['..kkkkkkk..','.ktwwwwwtk.','ktbbkkbbbtk','kbkkwwkkbbk','kbkwwbwkbbk','kbkkbwkkbbk','ktbbkkbbotk','.ktbbbbkok.','..kkkkkkoak','........kkk'],
  mansion:['.....k.....','....kak....','...kawak...','..kaawaak..','.koaaaaook.','kkkkkkkkkkk','.kwakkkawk.','.kwakbkawk.','.kwokbkowk.','.kkkkkkkkk.'],
  reports:['.......kkk.','.......ktk.','....kkkktk.','....kbkktk.','.kkkkbkktk.','.kakkbkktk.','.kakkbkktk.','.kakkbkktk.','kkkkkkkkkkk'],
  saas:['..kkkkkkk..','.kbbbbbbbk.','kbkkkkkkkbk','kbk.....kbk','ktk.....ktk','ktk.....ktk','kkk..kkkkbk','.....kaabk.','.....kkkk..'],
  store:['.kkkkkkkkk.','.kaawaawak.','kawwaawwaak','koowoowwook','kkkkkkkkkkk','.kwtttkawk.','.kwbbbkawk.','.kwwwwkook.','.kkkkkkkkk.'],
  paper:['.........k.','...k....ktk','..ktk.k.ktk','..ktkkakktk','.kktkkak.k.','kakkkkak...','kak..kkk...','.k....k....','kkkkkkkkkkk'],
  door:['.kkkkkkkk..','.kttttttk..','.ktkkkkbk..','.ktkbbkbk..','.ktkbbkbk..','.ktkakbbk..','.ktkbbkbk..','.ktkbbkbk..','kkkkkkkkkk.'],
  sunset:['....a......','.a..a..a...','...aaa.....','..awaaa....','.awaaaaa...','ooooooooooo','..bbwwbbb..','bbbbawbbbbb','.bbaaaabb..','bbbbbwwbbbb']
};
export function cityBadge(id:string){
  const node=h('span',{class:'city-glyph'});
  node.innerHTML=hudIcon(glyphs[id]??glyphs.door);
  return node;
}
