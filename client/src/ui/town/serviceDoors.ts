import { bays } from '../../art/town/cityScale';
import { tools } from '../../world/render/drawingTools';
import { groundPitch } from '../../art/town/projection';
import { streetRoom } from './streetRooms';
import { roadVehicle } from './vehicles';

type C = CanvasRenderingContext2D;
export type ServiceSite = 'depot' | 'fire';

// Harbor units, independent of the facade's normalized 100 × 100 drawing.
// Both vehicles are 8.5 wide and 24 long. Allow for the visible roof behind
// the cab when parked nose to sill, including the fire engine's ladder.
export const serviceLots: Record<ServiceSite, [number, number, number, number]> = {
  depot: [148, 620, 222, 102],
  fire: [1216, 712, 136, 86],
};
export { bays };
export const parkedDepth = 12;

// A short inspection cycle in the maintenance stall, independent of dispatch.
// Ease to a complete stop at the sill and under the lintel.
export function maintenanceLift(t: number) {
  const u = Math.min(1, Math.max(0, 1.5 * Math.cos(t * .63) + .35));
  return u * u * (3 - 2 * u);
}

function workshop(c: C, id: ServiceSite) {
  const { width: w, height: h } = bays[id];
  const { box } = tools(c);
  const rear = h * .53;
  // Keep the furnished back wall above the tire guides and behind the truck.
  c.imageSmoothingEnabled = false;
  box(0, 0, w, h, '#24233a');
  c.drawImage(streetRoom(id, 'door'), 0, 1, w, rear);
  box(0, rear, w, h - rear, '#53596a');
  for (const f of [.15, .37, .65, .96]) {
    const y = rear + f * (h - rear);
    box(0, y, w, .4, '#323549');
    box(0, y + .4, w, .25, '#84939d');
  }
  for (const side of [-1, 1]) {
    const x = w / 2;
    c.beginPath();
    c.moveTo(x + side * 3, rear);
    c.lineTo(x + side * (w / 2 - 1), h);
    c.strokeStyle = '#ffd57a';
    c.lineWidth = .65;
    c.stroke();
    box(side < 0 ? 0 : w - 1, 0, 1, h, '#17182d88');
  }
  box(0, 0, w, 2, '#1a1e32');
  box(2, 1, w - 4, .75, '#fff0bd');
}

// Draw in local harbor coordinates, with the origin on the building's step.
export function serviceDoors(c: C, id: ServiceSite, t: number, lift: number) {
  const { offset, width, height, vehicle } = bays[id];
  const ink = '#292739',
    trim = id === 'fire' ? '#ba3e38' : '#327886';
  const { box: fill } = tools(c);
  c.save();
  c.scale(2, 2);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(offset * side - width / 2, -height);
    // Opposite the driveway is a maintenance stall, never a second exit.
    const open = side === 1 ? lift : maintenanceLift(t);
    fill(-2, -3, width + 4, height + 3, ink);
    fill(-2, -3, width + 4, 1, '#ffe2ab');
    fill(-1.5, -2, width + 3, 1, trim);
    for (const x of [-1.5, width + 0.5]) {
      fill(x, 0, 1, height, '#bead99');
      for (let j = 0; j < 4; j++) fill(x, height - 8 + j * 2, 1, 1.2, j % 2 ? ink : '#ffc25e');
    }
    if (open > 0) workshop(c, id);
    if (side === 1) {
      fill(width / 2 - 2, -2.6, 4, 1.6, ink);
      fill(
        width / 2 - 1.5,
        -2.4,
        3,
        1.1,
        open === 1 ? '#83f8bc' : open && Math.sin(t * 14) > 0 ? '#ffca50' : '#ed5347',
      );
    }
    c.beginPath();
    c.rect(0, 0, width, height);
    c.clip();
    if (side === -1 && open > 0) {
      c.save();
      c.translate(width / 2, height - parkedDepth * groundPitch);
      c.scale(1, groundPitch);
      roadVehicle(c, vehicle, Math.PI / 2, 0, false);
      c.restore();
    }
    // Move the entire slatted curtain past the lintel without squashing it.
    c.translate(0, -height * open);
    // Match the airport's recessed sectional shutters. The highlights and
    // jamb shadows travel with the slats, clipped to the opening above.
    fill(0, 0, width, height, '#27324b');
    const steel = c.createLinearGradient(0, 0, width, 0);
    steel.addColorStop(0, '#394960');
    steel.addColorStop(.14, '#7993a5');
    steel.addColorStop(.42, '#b7cbd0');
    steel.addColorStop(.84, '#8295a8');
    steel.addColorStop(1, '#3f536e');
    c.fillStyle = steel;
    c.fillRect(.4, 0, width-.8, height);
    for (let j = 0; j < 7; j++) {
      const y = (j * height) / 7;
      fill(0.5, y + height / 7 - .65, width - 1, .65, '#303952');
      fill(0.5, y, width - 1, 0.5, '#ebe3d5');
    }
    // Two recessed courses travel with the door. The rescue bays have
    // red insulated lower panels, the garage keeps its steel kick plate.
    const span=(width-2)/3;
    for(let row=1;row<=2;row++){
      const y=height*row/7+.3, h=height/7-.8;
      for(let i=0;i<3;i++){
        const x=1+i*span;
        fill(x,y,span-.3,h,ink);
        fill(x+.4,y+.4,span-1.1,h-.8,'#2d6d94');
        fill(x+.4,y+.4,span-1.1,.55,'#b1ebfa');
        fill(x+.8,y+1,.65,h-1.4,'#84d8ed');
      }
    }
    for(let row=3;row<6;row++){
      const y=height*row/7+.5;
      for(const x of [1,width/2+.5]){
        fill(x,y,width/2-1.5,height/7-1.3,id==='fire'?'#ad2736':'#516d89');
        fill(x,y,width/2-1.5,.4,id==='fire'?'#ff7b5d':'#94bdd6');
      }
    }
    fill(0, height - 4, width, 3, trim);
    for (const x of [.8, width - 4.8]) {
      for (let i=0;i<3;i++) fill(x+i*.55, height-3.8+i*.8, 2.5, .8, '#ffd689');
    }
    fill(0, height - 1, width, 1, ink);
    fill(width / 2 - 1.5, height - 3, 3, 0.8, '#ffe6ad');
    c.restore();
  }
  c.restore();
}
