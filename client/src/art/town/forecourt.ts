import { commercialSites } from './cityScale';
import { wovenRunner } from '../../world/render/architectureDetails';
import { tools } from '../../world/render/drawingTools';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { embroider } from '../../world/render/venueCrests';
import { bed } from './horticulture';
import { exteriorArtworkVariant } from './exteriorArtwork';

// Depth in harbor units. The two vehicle bays and bespoke plots have their
// own drives. The public gate stays on the sidewalk when the facade moves.
const depths: Record<string, number> = {
  tower: 16,
  market: 12,
  hall: 20,
  hotel: 20,
  police: 12,
  hospital: 12,
  theatre: 10,
  station: 10,
  cafe: 12,
  school: 11,
  cinema: 18,
  cabaret: 18,
  arcade: 12,
  alley: 18,
  exchange: 11,
  brokerage: 11,
  bank: 12,
  tech: 14,
  studio: 18,
  restaurant: 6,
  suburb: 12,
  homes: 10,
  prison: 12,
};
export function setback(id: string) {
  return depths[id] ?? 0;
}
export function forecourt(c: CanvasRenderingContext2D, id: string, x: number, y: number, w: number) {
  const d = setback(id);
  if (!d) return;
  c.save();
  c.translate(x, y);
  const half = id==='hall' ? 13 : Math.floor(w * 0.46);
  const {box:tile}=tools(c);
  const style = districtStyle(id);
  const [ink, enamel, brass, light] = finishes[style];
  const plantVariant = exteriorArtworkVariant(id, 'plant');
  c.beginPath();
  c.rect(-half, -d, half * 2, d + 2);
  c.clip();
  // The door steps cover the first five units. Keep the centre passable.
  const inlaid=commercialSites.some(site=>site===id);
  if(inlaid){
    // Brass and limestone threshold with the interior's venue crest.
    for(const side of [-1,1]){
      tile(side*11-1,-d,2,d,ink);
      tile(side*11-.5,-d,1,d,brass);
    }
    tile(-10,-d,20,d,'#d7c09d');
    for(let i=-2;i<2;i++){
      tile(i*5,-d,4.7,d-1,'#f1dfbf');
      tile(i*5,-1,4.7,1,brass);
    }
    tile(-5,-10,10,10,ink);
    tile(-4.5,-9.5,9,9,brass);
    tile(-4,-9,8,8,enamel);
  }else{
    c.save();
    c.translate(-11,-d);
    c.scale(22/88,(d+2)/48);
    wovenRunner(c,style,2,2,84,43);
    c.restore();
  }
  // City Hall has freestanding gardens on either side of the runner.
  if (id !== "hall") for (const sign of [-1, 1]) {
    // Slotted drain and tactile approach tiles sit flush with each entrance.
    if(half>19){
      const start=sign>0 ? 12 : -half+1;
      tile(start,-1.5,half-13,1.8,ink);
      for(let i=1;i<half-14;i+=2)tile(start+i,-1.3,.65,1.3,brass);
      for(let i=0;i<4;i++)tile(sign*(4+i)-.3,-1.5,.65,.7,light);
    }
    const x = sign * (half - 6);
    if (style === 'studio' || style === 'transit') {
      // Paired recessed guide lights and protective bollards.
      for (const u of [x - 3, x + 3]) {
        tile(u - 2, -6, 4, 5, ink);
        tile(u - 1, -6, 2, 4, enamel);
        tile(u - 2, -6, 4, 1, light);
        tile(u - 2, -4, 4, .75, brass);
      }
    } else {
      c.save();
      c.translate(x, 0);
      c.scale(.5, Math.min(.5, d / 18));
      const styleKind = { civic: 3, theatre: 2, hearth: 1, grove: 0, coast: 3, crystal: 2 }[style];
      const variantKind = plantVariant === 'coast-palm' ? 3 : plantVariant === 'crystal-pine' ? 2 : plantVariant === 'hearth-orchard' ? 1 : 0;
      bed(c, -11, 0, 22, styleKind === undefined ? variantKind : (styleKind + variantKind) % 4);
      c.restore();
    }
  }
  if (d >= 10) {
    c.translate(0, id === "hall" ? -d/2 : inlaid ? -7 : -5);
    c.scale(.48, .6);
    embroider(c, id, 0, 0, brass, light);
  }
  c.restore();
}

// Cached into the facade, in its own local art units. The bottom tread
// reaches the door anchor without extending the hit area onto the sidewalk.
export function entranceSteps(c:CanvasRenderingContext2D,id:string,x:number,base:number,half:number,rise=1) {
  const [ink,enamel,brass,shine]=finishes[districtStyle(id)];
  const {box}=tools(c);
  c.save();
  c.translate(x,base);
  c.scale(1,rise);
  for(let i=0;i<3;i++){
    const r=half+i*rise;
    const y=i-3;
    box(-r,y,r*2,1,ink);
    box(-r+.4,y,2*r-.8,.68,i===1?'#c9b396':'#f6dfb6');
    box(-half*.5,y,half,1,enamel);
    for(const d of [-1,1]){
      box(d*half*.44-.35,y,.7,1,brass);
      box(d*(r-1),y,.55,.55,shine);
    }
  }
  c.restore();
}
