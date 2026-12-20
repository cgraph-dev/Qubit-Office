import type {exhibits} from '../layout/venue';

// Seven rows of seven pixels, read left to right. The same insignia is
// embroidered into each doorway runner in the building.
export const crests = {
  beach:[8,62,127,93,8,8,24], marina:[8,12,14,47,63,0,85],
  pool:[8,42,62,42,62,0,85], island:[65,99,119,93,127,0,62],
  port:[8,20,8,62,73,42,28], zoo:[34,85,85,8,28,62,54],
  garden:[8,42,28,42,8,73,62], farm:[8,44,26,44,26,12,8],
  fair:[28,42,73,127,42,28,54], park:[8,28,62,127,8,8,28],
  forest:[8,28,8,28,62,127,8], trailers:[0,124,84,86,127,34,0],
  square:[42,28,8,62,28,8,127], cinema:[42,127,0,127,73,77,127],
  theatre:[127,99,85,65,85,107,99], studio:[0,0,121,123,123,121,0],
  alley:[2,14,58,34,38,102,96], cabaret:[8,42,93,42,28,8,28],
  borough:[16,48,53,55,119,85,127], vice:[62,65,8,8,8,0,8],
  redstreet:[0,54,73,65,34,20,8], hospital:[28,28,127,127,127,28,28],
  prison:[127,85,85,93,85,85,127], police:[8,62,107,93,34,20,8],
  fire:[8,12,46,63,119,107,54], base:[8,8,127,62,28,54,34],
  depot:[120,72,78,75,127,34,34], airport:[8,8,28,127,8,28,8],
  station:[62,65,93,65,107,62,34], bank:[8,28,127,0,42,42,127],
  exchange:[7,3,21,40,65,0,127], brokerage:[1,1,5,21,85,85,127],
  hall:[8,28,42,127,42,42,62], school:[0,119,93,93,93,119,8],
  tech:[42,127,34,107,34,127,42], hotel:[28,34,34,28,8,12,8],
  homes:[8,28,54,99,42,42,54], suburb:[4,14,31,42,106,42,127],
  cafe:[20,40,0,126,69,62,127], restaurant:[81,83,115,35,33,33,33],
  market:[28,34,65,127,85,85,62], arcade:[34,20,62,107,127,85,34],
  pingpong:[28,62,63,62,28,34,65], court:[28,42,73,127,73,42,28],
  football:[28,34,93,93,73,54,28], cave:[62,85,85,42,28,8,0],
  castle:[85,119,127,34,42,42,119], dungeon:[28,34,34,127,119,119,127],
  cemetery:[8,8,62,8,8,8,62],
} satisfies Record<keyof typeof exhibits,number[]>;

export function embroider(c:CanvasRenderingContext2D,place:string|undefined,x:number,y:number,gold:string,shine:string){
  const rows=place && Object.hasOwn(crests,place)?crests[place as keyof typeof crests]:[28,34,65,65,73,38,29];
  for(let i=0;i<7;i++){
    c.fillStyle=i<2?shine:gold;
    for(let j=0;j<7;j++)if(rows[i]&(64>>j))c.fillRect(x+j-3,y+i,1,1);
  }
  for(const side of [-1,1]){
    c.fillStyle=gold;
    c.fillRect(x+side*12-4,y+3,9,1);
    c.fillRect(x+side*10-1,y+2,3,3);
    c.fillStyle=shine;
    c.fillRect(x+side*10,y+3,1,1);
    c.fillRect(x+side*18,y+3,1,1);
  }
}

// Upholstery dyes and flowering tips. These are paired by location, independent
// of the room theme, so two galleries can carry different local furnishings.
const dyes = {
  beach:'119ca4 fff0ab',marina:'18649e f9a483',pool:'269dd5 96fbff',island:'703d9a fdd378',port:'286678 ff9867',
  zoo:'517d36 ffff9a',garden:'278868 f994b1',farm:'a05431 ffe658',fair:'ba488d fff1be',park:'34774b edc9ff',forest:'185942 c7fd99',
  trailers:'ad5e3a ffd796',square:'576088 fcbde9',cinema:'a51a49 ffffcd',theatre:'831744 ffc566',studio:'246783 6fffea',
  alley:'904eac f5acea',cabaret:'ae2356 ff989a',borough:'3f4974 d5adfc',vice:'493991 63f4ff',redstreet:'932140 ffb299',
  hospital:'188785 e7ffff',prison:'5d6476 f4cf78',police:'203e86 96cafd',fire:'a93932 ffa769',base:'5a6e45 d9fa97',
  depot:'ac6f2c ffc984',airport:'28739f e2faff',station:'15636a f9eb83',bank:'11655d fadc81',exchange:'234871 71fbd1',
  brokerage:'503678 a4ebff',hall:'354583 fff2b0',school:'227770 f7b05b',tech:'374f93 6afaff',hotel:'854066 f6c1ae',
  homes:'876648 ffa6bb',suburb:'356253 ecb0fc',cafe:'9d4832 ffb8a9',restaurant:'8a2842 ffc686',market:'2e8463 ffc245',
  arcade:'782baf 69f6fe',pingpong:'197778 ffa37c',court:'b25b2c f9ed87',football:'276249 c7fbaf',cave:'485092 bfc4ff',
  castle:'522f86 ffde81',dungeon:'653655 ff856b',cemetery:'495275 e9deff',
} satisfies Record<keyof typeof exhibits,string>;

export function venueDye(place?:string){
  return place && Object.hasOwn(dyes,place)?dyes[place as keyof typeof dyes]:undefined;
}
