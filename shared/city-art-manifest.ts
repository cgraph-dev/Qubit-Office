export type CityArtStyle='coast'|'grove'|'theatre'|'studio'|'crystal'|'transit'|'civic'|'hearth';
export type CityArtPack={
  palette:[string,string,string,string];
  furniture:string[];
  materials:string[];
  particles:string[];
  sounds:string[];
  roomFx:string[];
};

// Every room receives a deterministic pack. IDs are stable so a saved scene can
// be reopened without changing its visual language.
export const CITY_ART_MANIFEST:Record<CityArtStyle,CityArtPack>={
  coast:{palette:['#124752','#36a6a4','#ffcb87','#84fff2'],furniture:['blue-sofa','marina-bench','glass-table','potted-palm'],materials:['tile','glass','brass'],particles:['water-glint','salt-mote'],sounds:['water','soft-wind'],roomFx:['window-reflection','tide-glow']},
  grove:{palette:['#203c36','#559565','#ffd488','#c5f988'],furniture:['wood-desk','leaf-chair','planter','canopy-lamp'],materials:['wood','leaf','linen'],particles:['firefly','leaf-drift'],sounds:['birds','leaves'],roomFx:['canopy-shadow','pollen-glow']},
  theatre:{palette:['#471d45','#b93466','#ffcd72','#ff8ec0'],furniture:['velvet-seat','stage-desk','spotlight','poster-frame'],materials:['velvet','paint','gold'],particles:['dust-mote','spotlight-dust'],sounds:['room-tone','soft-applause'],roomFx:['stage-beam','curtain-sweep']},
  studio:{palette:['#192956','#365ca5','#9ce9fd','#5cffe3'],furniture:['console-desk','monitor-wall','rolling-chair','cable-tray'],materials:['steel','glass','led'],particles:['screen-flicker','data-glint'],sounds:['server-hum','key-taps'],roomFx:['screen-bloom','signal-pulse']},
  crystal:{palette:['#30204c','#614a9d','#ffc7fe','#a592ff'],furniture:['stone-table','archive-shelf','lantern','crystal-seat'],materials:['stone','crystal','iron'],particles:['spark','cold-mote'],sounds:['cavern-air','bell-tone'],roomFx:['crystal-refraction','lantern-pool']},
  transit:{palette:['#243446','#44646d','#ffcd5b','#ff965c'],furniture:['ticket-counter','metal-bench','route-board','signal-lamp'],materials:['metal','rubber','paint'],particles:['steam','signal-blink'],sounds:['rail-hum','announcement'],roomFx:['headlight-sweep','arrival-pulse']},
  civic:{palette:['#233750','#34638c','#ffd58a','#82d6ff'],furniture:['briefing-table','filing-cabinet','blue-chair','wall-map'],materials:['tile','paper','oak'],particles:['paper-drift','dust-mote'],sounds:['clock','room-tone'],roomFx:['window-cast','briefing-pulse']},
  hearth:{palette:['#522739','#b05c3a','#ffe091','#ff995e'],furniture:['cafe-table','booth','counter','warm-lamp'],materials:['brick','wood','ceramic'],particles:['steam','ember'],sounds:['cups','warm-room'],roomFx:['sunset-wash','lamp-flicker']},
};

export const CITY_ART_MANIFEST_VERSION='2026.12.19.1';
