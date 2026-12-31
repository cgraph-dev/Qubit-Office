// Local scenery like the park runners. Each visitor keeps their appearance
// through a full circuit. Clock-based motion also survives camera culling.
const visitors = [814, 293, 507, 926, 638, 355];
const horses=[1901,1903,1905];
export const contestants=[2981,2982];
export const fairSlots=[...visitors,...horses,...contestants];
export const carouselBase={x:208,y:-72};
// All outdoor poles slide into the same eave. The horse rises below it.
export const carouselEave=-32;
export function poleSpan(y:number){
  const top=carouselEave-(y-1);
  return {top,length:4-top};
}
export const tossBase={x:418,y:-73};
export const tossFeet=[{x:-10,y:18},{x:10,y:18}];
export const cabinSeat=8;
export function saddle(x:number,y:number){
  return {x:Math.round(x),y:Math.round(y)-4};
}
const ease = (u: number) => u * u * (3 - 2 * u);

// The public promenade, transfer deck and its lights all use these
// landscape coordinates. The return lane runs behind the marquee.
export const midway={west:288,east:392,walk:-16,boarding:-38,returning:-58} as const;
export const swingDeck={rest:-60,rear:-92,west:365,east:375} as const;
export function swingPose(x:number,a:number){
  return {x:x+Math.sin(a)*2,y:swingDeck.rest+(Math.cos(a)-1)*25+Math.sin(a)*10};
}
export const transferLights=[296,308,320,332,344,356,376] as const;
export const deckLeft=282,deckRight=swingDeck.east;
export function returnLane(x:number){
  // Round the west end behind the wheel and board from the left.
  const blend=ease(Math.max(0,Math.min(1,(x-deckLeft)/22)));
  const turn=ease(Math.max(0,Math.min(1,(x-330)/24)));
  return midway.boarding+(midway.returning-midway.boarding)*blend+(swingDeck.rear-midway.returning)*turn;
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
  const swings = [swingDeck.west,swingDeck.east].map(x => ({ x, angle: 0, seed: undefined as number | undefined }));
  const walkers: { x: number; y: number; seed: number; dir: 'left' | 'right' | 'up' | 'down' }[] = [];
  visitors.forEach((seed, i) => {
    const age = ((t + i * 8) % 48 + 48) % 48;
    const swing = swings[i % 2];
    if (age < 15) {
      cabins[i % 2 * 4].seed = seed;
    } else if (age < 24) {
      if(age<16){
        const u=age-15;
        walkers.push({seed,x:281+10*u,y:-36-2*u,dir:'right'});
      }else if(age<23){
        const x=291+(swing.x-291)*(age-16)/7;
        walkers.push({seed,x,y:midway.boarding,dir:'right'});
      }else walkers.push({seed,x:swing.x,y:midway.boarding+(swingDeck.rest-midway.boarding)*(age-23),dir:'up'});
    } else if (age < 38) {
      swing.seed = seed;
      const elapsed = age - 24;
      swing.angle = Math.sin(elapsed * 2.4) * 0.7 * ease(Math.min(1, elapsed / 2, (14 - elapsed) / 2));
    } else if (age < 39) {
      walkers.push({seed,x:swing.x,y:swingDeck.rest+(swingDeck.rear-swingDeck.rest)*(age-38),dir:'up'});
    } else if(age<47){
      const u=(age-39)/8;
      const x=swing.x+(271-swing.x)*u;
      walkers.push({seed,x,y:returnLane(x),dir:'left'});
    } else {
      const u=age-47;
      walkers.push({seed,x:271+10*u,y:midway.boarding+2*u,dir:'right'});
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
      seed: i % 2 === 0 ? horses[i/2] : undefined, reverse: z > 0 };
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

// Eight alternating attempts per outdoor match. Compute the current score
// from completed throws so offscreen games never depend on frame rate.
export function midwayGame(t:number){
  const turn=Math.floor(t/3),elapsed=t-turn*3;
  const start=Math.floor(turn/8)*8;
  const lands=(n:number)=>((n*17+Math.floor(n/8)*3)%13+13)%13<8;
  const shot=tossAt(t);
  const score=[0,0];
  for(let n=start;n<turn+Number(shot.hit);n++)if(lands(n))score[n%2]++;
  const miss=!lands(turn);
  const drop=miss?ease(Math.max(0,Math.min(1,(elapsed-1.35)/.48))):0;
  const drift=miss?(shot.x>0?-5:5)*ease(Math.min(1,elapsed/1.35)):0;
  // Release from the raised hand and clear the head before crossing the pegs.
  const hand=1-ease(Math.min(1,elapsed/.38));
  return {...shot,score,settled:shot.hit,hit:shot.hit&&!miss,x:shot.x+drift+5*hand,y:shot.y+drop*7-4*hand};
}

// Fade from the winning peg only after a throw has settled.
export function prizePulse(t:number,game:ReturnType<typeof midwayGame>){
  if(!game.hit)return 0;
  const age=t-Math.floor(t/3)*3-1.35;
  return Math.sin(Math.PI*Math.min(1,age/1.65))**2;
}

export function fairPositions(t:number){
  const {cabins,swings,walkers}=fairgroundAt(t);
  const points=walkers.map(({seed,x,y})=>({seed,x:Math.round(x),y:Math.round(y)}));
  for(const car of wheelCars(cabins))if(car.seed!==undefined)
    points.push({seed:car.seed,x:wheelCentre.x+car.x,y:wheelCentre.y+car.y+cabinSeat});
  for(const seat of swings)if(seat.seed!==undefined){
    const p=swingPose(seat.x,seat.angle);
    points.push({seed:seat.seed,x:Math.round(p.x),y:Math.round(p.y)});
  }
  for(const seat of carouselAt(t))if(seat.seed!==undefined){
    const p=saddle(seat.x,seat.y);
    points.push({seed:seat.seed,x:carouselBase.x+p.x,y:carouselBase.y+p.y});
  }
  tossFeet.forEach(({x,y},i)=>points.push({seed:contestants[i],x:tossBase.x+x,y:tossBase.y+y}));
  return points;
}
