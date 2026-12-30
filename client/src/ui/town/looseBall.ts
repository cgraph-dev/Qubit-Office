// Canonical play coordinates, independent of camera zoom and sprite height.
type Point = {x:number;y:number};
export type Chase = {
  slot:number;
  delay:number;
  arrival:number;
  from:Point;
  feet:Point;
};
export type Recovery = {
  seconds:number;
  pickup:Chase;
  runners:Chase[];
  bend:number;
};

const clamp=(f:number)=>Math.min(1,Math.max(0,f));

// Short sprint from rest. Defenders already facing the rebound have a
// reaction advantage over attackers who must turn after their pass.
function pursue(slot:number,from:Point,target:Point,delay:number):Chase{
  const feet={x:target.x+(slot%2 ? 8 : -8),y:target.y};
  const distance=Math.hypot(feet.x-from.x,feet.y-from.y);
  const sprint=145, acceleration=670;
  const ramp=sprint/acceleration;
  const arrival=delay+(distance<sprint*ramp/2?
    Math.sqrt(2*distance/acceleration):distance/sprint+ramp/2);
  return {slot,from,feet,delay,arrival};
}

export function looseBall(football:boolean,team:number,players:Point[],rimX:number,
  range:number,energy:number,secondChance:boolean):Recovery{
  // Resolve a deflection in the plane of the playing surface. Stronger
  // rebounds run farther into the court and take longer to come down.
  const depth=football?range*.46+energy*65:range*.5+energy*34;
  // The side of the rim or glove hit sets the lateral deflection.
  const target={x:192+(rimX-192)*(football ? 1.15 : 2.45),y:team?273-depth:31+depth};
  const runners=players.map((from,slot)=>{
    const attacking=(slot>>1)===team;
    const turn=attacking ? secondChance ? .19 : .115 : .075;
    return pursue(slot,from,target,turn+(slot%2)*.035);
  });
  const pickup=runners.reduce((first,next)=>next.arrival<first.arrival?next:first);
  const flight=football ? .48+.18*energy:.61+.10*energy;
  const seconds=Math.max(flight,pickup.arrival);
  // Close in from each player's original quadrant. Keep the opposite
  // flank open for the outlet pass and stop short of the collector.
  for(const runner of runners){
    if(runner===pickup)continue;
    const {slot,from}=runner;
    const otherWing=(slot%2)!==(pickup.slot%2);
    const opponent=(slot>>1)!==(pickup.slot>>1);
    const dx=otherWing ? (slot%2 ? 35 : -35) : 0;
    const dy=opponent ? (slot<2 ? 30 : -30) : 0;
    const x=pickup.feet.x+dx,y=pickup.feet.y+dy;
    const approach=Math.min(.78,105*(seconds-runner.delay)/Math.max(1,Math.hypot(x-from.x,y-from.y)));
    runner.feet={x:from.x+(x-from.x)*approach,y:from.y+(y-from.y)*approach};
    if(otherWing) runner.feet.x=pickup.feet.x+Math.sign(dx)*Math.max(26,(runner.feet.x-pickup.feet.x)*Math.sign(dx));
    if(opponent) runner.feet.y=pickup.feet.y+Math.sign(dy)*Math.max(26,(runner.feet.y-pickup.feet.y)*Math.sign(dy));
  }
  return {seconds,pickup,runners,bend:(rimX-192)*(football ? .22 : .5)};
}

export function chasePosition(chase:Chase,seconds:number,elapsed:number,rest:number,home:Point){
  const retreat=clamp((elapsed-seconds)/(rest-seconds));
  const f=clamp((elapsed-chase.delay)/(seconds-chase.delay));
  const q=f*f*(3-2*f);
  const settle=retreat*retreat*(3-2*retreat);
  return {
    x:chase.from.x+(chase.feet.x-chase.from.x)*q+(home.x-chase.feet.x)*settle,
    y:chase.from.y+(chase.feet.y-chase.from.y)*q+(home.y-chase.feet.y)*settle,
  };
}
