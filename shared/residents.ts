// Names are the stable recruitment keys accepted by the private Office bridge.
export const residents = [
  ['Mika', 'square', 'market'], ['Theo', 'station', 'theatre'],
  ['Nadia', 'hospital', 'hotel'], ['Ravi', 'court', 'zoo'],
  ['Iris', 'garden', 'farm'], ['Mateo', 'marina', 'beach'],
  ['Yuna', 'cinema', 'studio'], ['Felix', 'airport', 'trailers'],
  ['Amara', 'cafe', 'bank'], ['Luca', 'tower', 'restaurant'],
  ['Noor', 'park', 'forest'], ['Emil', 'school', 'hall'],
  ['Ada', 'market', 'cafe'],
  ['Ken', 'hall', 'bank'],
  ['Ruby', 'hotel', 'theatre'],
  ['Omar', 'police', 'hall'],
  ['Nina', 'theatre', 'park'],
  ['Uma', 'football', 'court'],
  ['Jade', 'vice', 'borough'],
  ['Otis', 'island', 'port'],
  ['Sana', 'base', 'airport'],
  ['Remy', 'trailers', 'homes'],
  ['Cleo', 'borough', 'cinema'],
  ['Ida', 'redstreet', 'alley'],
  ['Ben', 'cabaret', 'restaurant'],
  ['Maya', 'arcade', 'pingpong'],
  ['Hugo', 'alley', 'studio'],
  ['Lina', 'exchange', 'tech'],
  ['Ivan', 'brokerage', 'bank'],
  ['Eden', 'bank', 'square'],
  ['Zane', 'tech', 'arcade'],
  ['Aya', 'studio', 'market'],
  ['June', 'restaurant', 'hotel'],
  ['Nico', 'pingpong', 'cafe'],
  ['Lea', 'suburb', 'school'],
  ['Ren', 'homes', 'farm'],
  ['Ola', 'pool', 'zoo'],
  ['Milo', 'zoo', 'forest'],
  ['Esme', 'forest', 'station'],
  ['Arlo', 'farm', 'garden'],
  ['Dara', 'castle', 'cemetery'],
  ['Kira', 'cemetery', 'dungeon'],
  ['Rosa', 'dungeon', 'castle'],
  ['Finn', 'cave', 'suburb'],
  ['Mina', 'beach', 'restaurant'],
  ['Elio', 'port', 'depot'],
  ['Alma', 'depot', 'tower'],
  ['Gus', 'prison', 'fire'],
  ['Vera', 'fire', 'hospital'],
] as const;

export function residentLook(index: number) {
  return { seed: 8713 + index * 257, look: index % 2 ? 'm' as const : 'f' as const };
}

// Regulars belong to the local scene only. Keep the names stable for recruitment.
export const trackNames = ['Liora','Nils','Petra','Dax'] as const;
const streetNames = ['Ayla','Tomas','Sol','Yuri','Mae','Jonas','Tess','Bruno'] as const;
// Striker, four defenders, three midfielders, two wingers and goalkeeper.
// Append after the track roster to preserve existing recruitment seeds.
export const footballNames = [
  ['Lara','Timo','Ines','Enzo','Faye','Bram','Zara','Ivo','Nora','Rafa','Mira'],
  ['Kian','Cora','Haris','Yara','Dion','Fern','Otto','Yuki','Malik','Suri','Glen'],
] as const;
// Four doubles matches. The fifth visitor watches from the sideline.
export const volleyNames = [
  ['Isla','Tariq','Noemi','Pablo','Cass'],
  ['Andre','Asha','Oscar','Inez','Ruben'],
  ['Sofia','Hector','Yasmin','Jasper','Mabel'],
  ['Dario','Freya','Joel','Keiko','Soren'],
] as const;
export const tennisNames = [['Demi','Rui'],['Kaia','Hank'],['Nell','Ezio']] as const;
export const fairNames = ['Suki','Jude','Kofi','Alix','Hiro','Yumi','Zeno','Lumi','Raul','Oona','Zia'] as const;
// Two paddlers per rental slip, one skipper per sailing and rescue berth.
export const marinaNames = {
  rental:['Ciro','Fia','Teo','Lila','Paz','Yves','Mikael','Anita'],
  sailing:['Adele','Basil','Gina','Mads','Hana','Elias','Romy','Sasha'],
  rescue:['Mara','Alain','Tilda','Gino'],
} as const;
export const marinaRoster=[...marinaNames.rental,...marinaNames.sailing,...marinaNames.rescue] as const;
export const soundNames=['Iona','Remi','Talia','Aris','Lyra','Silas','Veda','Luan'] as const;
export const yachtNames=['Nela','Boris'] as const;
export const fleetNames=['Ludo','Aline','Zora','Vito','Avi','Reina','Faris','Clem'] as const;
export const outdoorNames = [...streetNames,...trackNames,...footballNames.flat(),...volleyNames.flat(),...tennisNames.flat(),...fairNames,...marinaRoster,...soundNames,...yachtNames,...fleetNames] as const;
// Two opposing outfield players, then the north and south keepers.
// Keep these after the existing cast so recruitment seeds stay stable.
export const schoolNames = {
  court:['Aiko','Dean'],
  football:['Rina','Erik','Lars','Esra'],
} as const;
// Resort doubles partners and sideline spectator.
export const resortNames=['Orla','Cruz','Nami'] as const;
export const regulars = [
  ['Pia', 'court'], ['Kai', 'court'], ['Jo', 'football'], ['Luis', 'football'],
  ['Bea', 'pingpong'], ['Sam', 'pingpong'], ['Nia', 'pool'], ['Tara', 'beach'],
  ['Marc', 'beach'], ['Owen', 'marina'], ['Zoe', 'park'], ['Andrei', 'park'],
  ['Liv', 'garden'], ['Gabi', 'farm'], ['Anya', 'zoo'], ['Drew', 'port'],
  ['Lily', 'vice'], ['Dina', 'redstreet'], ['Ari', 'cemetery'], ['Eva', 'forest'],
  ['Ezra', 'square'],
  ['Levi', 'port'], ['Mai', 'port'], ['Jules', 'vice'], ['Eli', 'redstreet'],
  ['Rhea', 'beach'], ['Alba', 'beach'], ['Max', 'beach'], ['Luna', 'pool'],
  ['Nova', 'pool'], ['Rio', 'pool'], ['Leo', 'pool'], ['Skye', 'pool'],
  ['Belle', 'court'], ['Alexis', 'football'],
  ...streetNames.map((name,i)=>[name,i<6?'park':i===6?'marina':'port'] as const),
  ...[...trackNames,...footballNames.flat()].map(name=>[name,'stadium'] as const),
  ...volleyNames.flat().map(name=>[name,'beach'] as const),
  ...tennisNames.flat().map(name=>[name,'stadium'] as const),
  ['Selma','pool'],
  ...schoolNames.court.map(name=>[name,'court'] as const),
  ...schoolNames.football.map(name=>[name,'football'] as const),
  ...resortNames.map(name=>[name,'beach'] as const),
  ...fairNames.map(name=>[name,'fair'] as const),
  ...marinaRoster.map(name=>[name,'marina'] as const),
  ...soundNames.map(name=>[name,'marina'] as const),
  ...yachtNames.map(name=>[name,'marina'] as const),
  ...fleetNames.map(name=>[name,'port'] as const),
] as const;
export const recruits = [...residents, ...regulars];
