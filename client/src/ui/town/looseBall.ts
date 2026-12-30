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
  challenger:Chase;
  bend:number;
};

const clamp=(f:number)=>Math.min(1,Math.max(0,f));

// Short sprint from rest. Defenders already facing the rebound have a
// reaction advantage over attackers who must turn after their pass.
function pursue(slot:number,from:Point,target:Point,delay:number):Chase{
  const feet={x:target.x-8,y:target.y};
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
  // The shooter and marker occupy the strong side. Caroms into the
  // open lane keep the outlet pair clear of their teammates.
  const lane=(players[0].x+players[2].x)/2+16;
  const target={x:lane+(rimX-192)*(football ? .85 : 1.8),y:team?273-depth:31+depth};
  const attack=team*2,defence=2-attack;
  const a=pursue(attack,players[attack],target,secondChance ? .19 : .115);
  const b=pursue(defence,players[defence],target,.075);
  const [pickup,challenger]=a.arrival<b.arrival?[a,b]:[b,a];
  const flight=football ? .48+.18*energy:.61+.10*energy;
  const seconds=Math.max(flight,pickup.arrival);
  // Leave a full body width between the two contenders at collection.
  const dx=challenger.from.x-pickup.feet.x,dy=challenger.from.y-pickup.feet.y;
  const gap=Math.max(1,Math.hypot(dx,dy));
  const stop=Math.max(30,gap*.38);
  challenger.feet={x:pickup.feet.x+dx*stop/gap,y:pickup.feet.y+dy*stop/gap};
  return {seconds,pickup,challenger,bend:(rimX-192)*(football ? .22 : .5)};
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
