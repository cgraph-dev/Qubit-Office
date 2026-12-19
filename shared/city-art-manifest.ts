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
  coast:{palette:['#102d4f','#167d91','#f7c96b','#78e6e2'],furniture:['sapphire-sofa','marina-bench','gold-glass-table','potted-palm'],materials:['tile','glass','gold'],particles:['water-glint','salt-mote'],sounds:['water','soft-wind'],roomFx:['window-reflection','tide-glow']},
  grove:{palette:['#173c35','#2d8a61','#f4c96b','#a9e681'],furniture:['walnut-desk','leaf-chair','jeweled-planter','canopy-lamp'],materials:['wood','leaf','linen'],particles:['firefly','leaf-drift'],sounds:['birds','leaves'],roomFx:['canopy-shadow','pollen-glow']},
  theatre:{palette:['#35183f','#8c285c','#f6c45f','#ff86b4'],furniture:['royal-velvet-seat','stage-desk','spotlight','ornate-frame'],materials:['velvet','lacquer','gold'],particles:['dust-mote','spotlight-dust'],sounds:['room-tone','soft-applause'],roomFx:['stage-beam','curtain-sweep']},
  studio:{palette:['#111b45','#304ea0','#f0c86c','#66e8e4'],furniture:['regal-console','monitor-wall','sapphire-chair','gold-cable-tray'],materials:['steel','glass','gold'],particles:['screen-flicker','data-glint'],sounds:['server-hum','key-taps'],roomFx:['screen-bloom','signal-pulse']},
  crystal:{palette:['#24163f','#5b3aa1','#f5c5ff','#b89cff'],furniture:['stone-table','archive-shelf','royal-lantern','crystal-seat'],materials:['stone','crystal','gold'],particles:['spark','cold-mote'],sounds:['cavern-air','bell-tone'],roomFx:['crystal-refraction','lantern-pool']},
  transit:{palette:['#172a46','#315d76','#f3c45f','#ff9d67'],furniture:['ticket-counter','metal-bench','route-board','signal-lamp'],materials:['metal','rubber','gold'],particles:['steam','signal-blink'],sounds:['rail-hum','announcement'],roomFx:['headlight-sweep','arrival-pulse']},
  civic:{palette:['#182b4b','#2d5f9a','#f6ce73','#82d8ff'],furniture:['briefing-table','filing-cabinet','sapphire-chair','wall-map'],materials:['tile','paper','oak'],particles:['paper-drift','dust-mote'],sounds:['clock','room-tone'],roomFx:['window-cast','briefing-pulse']},
  hearth:{palette:['#401b35','#963f45','#ffd875','#ff9b63'],furniture:['cafe-table','royal-booth','counter','warm-lamp'],materials:['brick','wood','ceramic'],particles:['steam','ember'],sounds:['cups','warm-room'],roomFx:['sunset-wash','lamp-flicker']},
};

export const CITY_ART_MANIFEST_VERSION='2026.12.19.2';

const hash=(value:string)=>{let n=2166136261;for(const c of value){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;};
export function roomArtVariant(roomId:string,style:CityArtStyle){
  const pack=CITY_ART_MANIFEST[style],seed=hash(roomId+'|'+style);
  return {
    seed,
    furniture:pack.furniture[seed%pack.furniture.length],
    material:pack.materials[(seed>>>3)%pack.materials.length],
    particle:pack.particles[(seed>>>7)%pack.particles.length],
    sound:pack.sounds[(seed>>>11)%pack.sounds.length],
    fx:pack.roomFx[(seed>>>15)%pack.roomFx.length],
    accent:pack.palette[(seed>>>19)%pack.palette.length],
    flip:(seed&1)===1,
    density:2+(seed%4),
  } as const;
}
