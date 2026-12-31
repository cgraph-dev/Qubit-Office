// Local scenery like the park runners. Each visitor keeps their appearance
// through a full circuit. Clock-based motion also survives camera culling.
const visitors = [814, 293, 507, 926, 638, 355];
const ease = (u: number) => u * u * (3 - 2 * u);

// The public walk bends from (276,-24) to (324,-32), then runs east.
// Ride transfers use the two edges of the same promenade. Only the short
// boarding movements at either end cross its centre.
export function midwayLane(x:number){
  return -24-8*Math.max(0,Math.min(1,(x-276)/48));
}

export function fairgroundAt(t: number) {
  // Opposite cars trade passengers every eight seconds. Leave time to
  // disembark before the next walker steps aboard at the bottom.
  const turn = Math.floor(t / 8);
  const phase = t - turn * 8;
  const angle = Math.PI / 2 + Math.PI * (turn % 2 + ease(Math.min(1, phase / 6.8)));
  const cabins = Array.from({ length: 8 }, (_, i) => {
    const a = angle + i * Math.PI / 4;
    return { x: Math.cos(a) * 32, y: Math.sin(a) * 32, seed: undefined as number | undefined };
  });
  const swings = [365, 375].map(x => ({ x, angle: 0, seed: undefined as number | undefined }));
  const walkers: { x: number; y: number; seed: number; dir: 'left' | 'right' | 'up' | 'down' }[] = [];
  visitors.forEach((seed, i) => {
    const age = ((t + i * 8) % 48 + 48) % 48;
    const swing = swings[i % 2];
    if (age < 15) {
      cabins[i % 2 * 4].seed = seed;
    } else if (age < 24) {
      if(age<16){
        const u=age-15,x=281+8*u;
        walkers.push({seed,x,y:-36+(midwayLane(289)-6+36)*u,dir:'right'});
      }else if(age<23){
        const x=289+(swing.x-289)*(age-16)/7;
        walkers.push({seed,x,y:midwayLane(x)-6,dir:'right'});
      }else walkers.push({seed,x:swing.x,y:-38-(age-23)*3,dir:'up'});
    } else if (age < 38) {
      swing.seed = seed;
      const elapsed = age - 24;
      swing.angle = Math.sin(elapsed * 2.4) * 0.7 * ease(Math.min(1, elapsed / 2, (14 - elapsed) / 2));
    } else if (age < 39) {
      walkers.push({ seed, x: swing.x, y: -41 + (age - 38) * 15, dir: 'down' });
    } else if (age < 47) {
      const u = (age - 39) / 8;
      const x=swing.x+(273-swing.x)*u;
      const approach=ease(Math.max(0,(u-.82)/.18));
      const edge=midwayLane(x)+6;
      walkers.push({seed,x,y:edge+(-33-edge)*approach,dir:'left'});
    } else {
      walkers.push({ seed, x: 273 + 8 * (age - 47), y: -33 - 3 * (age - 47), dir: 'right' });
    }
  });
  return { cabins, swings, walkers };
}

// Ten seconds of motion, then a two-second platform stop. Horses on the
// rear arc pass behind the centre spindle. The outside seats board first.
export function carouselAt(t: number) {
  const phase = ((t % 24) + 24) % 24;
  const spin = ease(Math.min(1, (phase % 12) / 10));
  return Array.from({length: 6}, (_, i) => {
    const a = i * Math.PI / 3 + Math.PI / 2 + spin * Math.PI * 2;
    const z = Math.sin(a);
    return { x: 19*Math.cos(a), z, y: 7*z - 2*Math.sin(3*a)*Math.sin(Math.PI*spin),
      seed: i % 2 === 0 ? 1901 + i : undefined, reverse: z > 0 };
  }).sort((a,b) => a.z-b.z);
}

// Alternating contestants aim at three pegs. The ring settles on the peg
// before the concession resets for the next throw.
export function tossAt(t: number) {
  const age = ((t % 18)+18)%18;
  const turn = Math.floor(age/3);
  const u = Math.min(1,(age%3)/1.35);
  const start = turn%2 ? 10 : -10, end = ((turn+1)%3 - 1)*10;
  return {x:start+(end-start)*u, y:8-12*u-60*u*(1-u), hit:u===1, player:turn%2};
}

// All coordinates are relative to the axle. Use the same snapped hinge
// for the car, its roof lamp and the gap in the rim's emissive pass.
export const wheelCentre={x:281,y:-76};
export const wheelLights=Array.from({length:48},(_,i)=>({
  x:30*Math.cos(i*Math.PI/24),y:30*Math.sin(i*Math.PI/24),i,
}));
export function wheelCars(cabins:ReturnType<typeof fairgroundAt>['cabins']){
  return cabins.map(({x,y,seed})=>({x:Math.round(x),y:Math.round(y),seed}));
}
export function exposedBulbs(cars:readonly {x:number;y:number}[]){
  return wheelLights.filter(light=>!cars.some(car=>
    Math.abs(light.x-car.x)<8 && light.y>car.y-6 && light.y<car.y+9));
}
