import {hudIcon} from '../icons';
import {h} from '../dom';

const glyphs:Record<string,string[]> = {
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
