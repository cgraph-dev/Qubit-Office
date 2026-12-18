import type {AreaLayout} from './types';
import type {Department} from './departments';

export const finishes={
  coast:['#124752','#36a6a4','#ffcb87','#84fff2'],
  grove:['#203c36','#559565','#ffd488','#c5f988'],
  theatre:['#471d45','#b93466','#ffcd72','#ff8ec0'],
  studio:['#192956','#365ca5','#9ce9fd','#5cffe3'],
  hearth:['#522739','#b05c3a','#ffe091','#ff995e'],
  civic:['#233750','#34638c','#ffd58a','#82d6ff'],
  crystal:['#30204c','#614a9d','#ffc7fe','#a592ff'],
  transit:['#243446','#44646d','#ffcd5b','#ff965c'],
} as const;
export type Finish=keyof typeof finishes;
const departments:Record<Department,Finish>={
  pavilion:'theatre',picnic:'grove',orchard:'grove',rescue:'coast',pasture:'grove',aviary:'grove',
  bleachers:'transit',kiln:'hearth',lanterns:'hearth',gate:'transit',bags:'transit',checkin:'civic',
  flight:'transit',guard:'civic',bunks:'hearth',supply:'transit',brief:'studio',velvet:'theatre',
  vanity:'theatre',booth:'theatre',bar:'hearth',stage:'theatre',sound:'studio',screen:'theatre',
  tickets:'transit',garden:'grove',camp:'hearth',water:'coast',surf:'coast',boats:'coast',
  produce:'grove',dining:'hearth',bakery:'hearth',beds:'civic',clinic:'studio',vault:'civic',
  archive:'civic',library:'hearth',gems:'crystal',shrine:'crystal',platform:'transit',tools:'transit',
  sport:'transit',play:'theatre',office:'civic',data:'studio',suite:'hearth',gallery:'crystal',trade:'studio',
};
const groups:Record<Finish,string>={
  coast:'island beach marina port pool',grove:'forest park garden farm zoo suburb',theatre:'cinema studio alley cabaret redstreet theatre fair arcade',
  studio:'tech lab exchange hospital',crystal:'cave dungeon castle cemetery',transit:'depot base airport station fire football court pingpong borough',
  civic:'prison police bank hall brokerage school',hearth:'cafe restaurant hotel market homes trailers square vice',
};
const places=new Map(Object.entries(groups).flatMap(([key,ids])=>ids.split(' ').map(id=>[id,key as Finish] as const)));
export const districtStyle=(id:string):Finish=>places.get(id)??"civic";
export function roomStyle(room:AreaLayout,place?:string):Finish{
  if(room.ground==='rock')return 'crystal';
  if(room.department)return departments[room.department];
  const district=places.get(place??'');
  if(room.kind==='corridor'||room.feature||room.id.endsWith('/scene'))return district??'civic';
  if(room.kind==='cafe')return 'hearth';
  if(room.kind==='restroom')return 'coast';
  if(room.kind==='lounge')return 'grove';
  if(room.kind==='reception')return 'civic';
  return district??'studio';
}
