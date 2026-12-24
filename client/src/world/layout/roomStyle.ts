import type {AreaLayout} from './types';
import type {Department} from './departments';
import {CITY_ART_MANIFEST,type CityArtStyle} from '../../../../shared/city-art-manifest';

export const finishes=Object.fromEntries(Object.entries(CITY_ART_MANIFEST).map(([key,value])=>[key,value.palette])) as Record<CityArtStyle,[string,string,string,string]>;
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
  coast:'island beach marina port pool',grove:'forest park garden farm zoo suburb palms orchids ferns nursery',theatre:'cinema studio alley cabaret redstreet theatre fair arcade',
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
