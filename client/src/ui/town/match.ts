import { chasePosition, looseBall, type Recovery } from './looseBall';
import { mulberry32 } from '../../../../shared/hash';
// The same elapsed time drives the match at street scale and in the court view.
// Slots 0/1 are the visitors' side. Vacant slots and the opposition are locals.
export const period = 4.5;
export const finalWhistle = 144;
export const practiceStart = finalWhistle - 2 * period;
// Reference pace for the opening play and shot flight.
export const possessionSeconds = (football:boolean) => football ? 6 : period;
export const lockerAt = finalWhistle + 6;
export const courtVisit = lockerAt + 8;
export function isCourt(site: string) {
  return site === 'court' || site === 'football';
}
export const parkSet = 60;
export const breakAt = (site: string) => (isCourt(site) ? finalWhistle : site === 'park' ? parkSet + 6 : 6);

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, f: number) => a + (b - a) * clamp(f);
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

// A visit keeps the same release errors through recalls, camera cuts and
// changes of scale. Bench selection is independent of play.
export const matchSeed=(visit:{start:number})=>Math.round(visit.start*1000)>>>0;

type Tactics={team:number; variant:number; secondChance:boolean; retained:boolean};

function formation(t:number,football:boolean,plan:Tactics,turn:number,
  present?: readonly [boolean,boolean]){
  const {team,variant,secondChance,retained}=plan;
  const target = team ? 1 : -1;
  // The Office model has at most two visiting sessions on a court. Reuse
  // their lanes on the return leg and keep possession with a solo visitor.
  const slot = (turn: number) => present?.[turn] ? turn : 1 - turn;
  const passer = present ? slot(team) : team * 2,
    shooter = present ? slot(1 - team) : passer + 1,
    receiver = retained ? passer : present ? slot(1 - team) : 2 - passer;
  // Choose once per possession, even after camera cuts. End each move
  // on the common inbound marks so the same player can start the next play.

  const play = football
    ? (['through', 'cross', 'curl'] as const)[variant]
    : (['bounce', 'lob', 'stepBack'] as const)[variant];
  const pulse = (start:number,end:number)=>Math.sin(Math.PI*clamp((t-start)/(end-start)));
  const defender=team?1:3;
  const attack=team*2;
  const back=2-attack;
  // On a loose-ball recovery the new play starts in the attacking half.
  const centre=secondChance?152+target*(47-16*pulse(0,2.6)):
    152+target*47*(smooth(t/2.7)*2-1);
  const players=football ? [
    {x:132,y:centre+15},{x:251,y:centre+24},
    {x:170,y:centre-32},{x:220,y:centre-26},
  ] : [
    {x:139,y:centre+15},{x:245,y:centre+22},
    {x:170,y:centre-32},{x:213,y:centre-26},
  ];
  if(football){
    // Wide outlet, delayed diagonal run and a covering defender dropping
    // towards the goal. The supporting winger stays back for the counter.
    const wing=pulse(0,3.8), run=pulse(.65,4.2), cover=pulse(.2,4.4);
    players[attack].x-=(team?39:10)*wing;
    players[attack].y-=target*32*wing;
    players[attack+1].x+=(team?37:11)*wing-(variant===1?38:22)*pulse(1.45,3.9);
    players[attack+1].y+=target*(variant===0?32:22)*run;
    players[back].x+= (team?20:-16)*cover;
    players[back].y-=target*15*cover;
    players[defender].x+=(team?-28:12)*pulse(1.1,4.1);
    players[defender].y+=target*29*cover;
    // Both outlets close toward the middle before the ball comes loose.
    for(const slot of [attack,back]){
      const p=players[slot];
      p.x=mix(p.x,166,.8*pulse(2.6,period));
    }
  }else{
    // Open the inside passing lanes during the return attack, then close
    // ranks for the next possession. No lane changes at turn boundaries.
    const spread = team ? Math.sin(Math.PI * clamp(t / 3.2)) : 0;
    players[2].x -= 28 * spread;
    players[3].x += 28 * spread;
    players[0].y += 10 * spread;
    players[1].y += 12 * spread;
    const cut = pulse(1, 3.8);
    const fake = pulse(.36, 1.15);
    const recoverLane = pulse(2.6, period);
    // Off-ball cuts, a tracking defender and a second man moving to the
    // rebound. The visitors and local side have separate depth lanes.
    const pressure = Math.floor(turn / 4) % 4;
    players[passer].x -= (14 + pressure * 3) * fake;
    players[defender].y += target * pressure * 3 * pulse(.7, 2.45);
    players[shooter].x += (pressure - 1) * 4 * pulse(.3, 1.75);
    players[passer].x += 10 * cut;
    players[shooter].x += (variant === 1 ? 12 : -13) * cut;
    players[shooter].y += target * (variant === 2 ? 10 * pulse(1, 2.15) - 13 * pulse(2.15, 3.15) : 14 * cut);
    players[defender].x += (team ? -1 : 1) * (variant === 1 ? 6 : 13) * pulse(1.7, 3.25);
    players[defender].y += target * 8 * recoverLane;
    players[2 - team * 2].x -= 9 * recoverLane;
    const chase = Math.sin(Math.PI * clamp((t - 3.45) / 1.05));
    players[receiver].y += target * chase * 12;
    players[receiver].x += chase * 10;
  }
  const contest=football?pulse(2.07,2.85):pulse(2.38,3.02);
  return {players,shooter,defender,receiver,passer,contest,play};
}

export function basketAttempt(x:number,y:number,end:number,pressure:number,error:number){
  const depth=end?273-y:y-31;
  const distance=Math.hypot(x-192,depth-2);
  // Angular release error becomes lateral displacement at the basket.
  const miss=distance*Math.tan(error*(.125+.105*pressure));
  const scored=Math.abs(miss)<=4; // radius nine minus ball radius five
  const outside=Math.abs(x-192)>85 || ((x-192)/85)**2+(Math.max(0,depth-19)/74)**2>1;
  return {scored,points:outside?3:2,rimX:192+(scored?miss:Math.sign(miss)*9),keeperX:192};
}

export function practiceAttempt(round:number,turn:number){
  const random=mulberry32(round+turn*7919);
  return basketAttempt(turn?232:139,106,0,0,random()+random()-1);
}

function attempt(football:boolean,round:number,turn:number,plan:Tactics){
  // Sample the same cut and defensive closeout as the sprites, before
  // projecting the players into screen coordinates.
  const release=formation(2.6,football,plan,turn);
  const player=release.players[release.shooter],marker=release.players[release.defender];
  const pressure=clamp(1-Math.hypot(marker.x-player.x,marker.y-player.y)/85)*release.contest;
  const rng=mulberry32(round+Math.imul(turn+1,0x9e3779b1));
  const error=rng()+rng()-1;
  const end=plan.team;
  if(!football)return basketAttempt(player.x,player.y,end,pressure,error);
  const range=Math.hypot(player.x-192,player.y-(end?273:31));
  const side=rng()<.5?-1:1;
  const aim=side*(12+rng()*11)+error*range*(.07+.1*pressure);
  const target=Math.max(-25,Math.min(25,aim));
  // The keeper reads the initial line of flight. Curl and reaction
  // delay can put the final ball outside the reachable interval.
  const curl=release.play==='curl'?-15:release.play==='cross'?9:0;
  const read=target+curl+(rng()-.5)*35;
  const reach=12+clamp(range/120)*11;
  const dive=Math.sign(read)*Math.min(reach,Math.abs(read));
  const scored=Math.abs(target-dive)>7;
  return {scored,points:1,rimX:192+target,keeperX:192+(scored?dive:target)};
}

function recoveryFor(football:boolean,plan:Tactics,turn:number,shot:ReturnType<typeof attempt>,energy:number){
  if(shot.scored)return;
  const {players}=formation(3.45,football,plan,turn);
  const shooter=formation(2.6,football,plan,turn).players[plan.team*2+1];
  const range=Math.hypot(shooter.x-192,shooter.y-(plan.team?273:31));
  return looseBall(football,plan.team,players,shot.rimX,range,energy,plan.secondChance);
}

// Cache release and lead positions in court space. A moving passer
// cannot steer the ball after letting go, even when the camera changes.
const cutAt=1.45;
function passingLane(football:boolean,plan:Tactics,turn:number,buildup:number){
  const release=formation(1,football,plan,turn);
  const from=release.players[release.passer];
  const to=formation(1.75,football,plan,turn).players[release.shooter];
  const guard=2-plan.team*2;
  const start=formation(.85,football,plan,turn).players[guard];
  const fraction=(cutAt-1)/.75;
  const trap={x:mix(from.x+8,to.x-8,fraction)-8,y:mix(from.y,to.y,fraction)};
  const distance=Math.hypot(trap.x-start.x,trap.y-start.y);
  // Read a low delivery once both sides have settled. A lofted ball
  // clears the guard. Short buildups leave less time to close the gap.
  const available=(cutAt-.85)*buildup/2.6;
  const reach=(available-.16)*(football?92:105);
  const intercept=turn>0 && plan.variant===0 && distance<=reach &&
    trap.x-from.x>19 && to.x-trap.x>19;
  return {from,to,guard,trap,intercept,cutTime:cutAt*buildup/2.6};
}

type Possession=Tactics & ReturnType<typeof attempt> & {
  start:number;end:number;contact:number;lane:ReturnType<typeof passingLane>;recovery?:Recovery;
};

function buildFixture(football:boolean,round:number){
  const pace=possessionSeconds(football);
  const plays:Possession[]=[];
  const score=[0,0];
  const random=mulberry32(round+729);
  let start=0,team=0,secondChance=false,restart=false;
  // Preserve the last two basketball slots for an unpaired visitor's
  // shooting practice. No play may straddle that handoff or the whistle.
  const practice=finalWhistle-2*period;
  while(start<finalWhistle){
    const turn=plays.length;
    const chasing=start>finalWhistle*.72&&score[team]<score[1-team];
    const variant:number=turn===0?round%3:secondChance?0:chasing?2:
      restart?1:Math.floor(random()*3);
    const plan:Tactics={team,variant,secondChance,retained:false};
    const energy=random();
    const segmentEnd=!football&&start<practice?practice:finalWhistle;
    const remaining=segmentEnd-start;
    const desired=pace*(secondChance ? .88 : chasing ? .93 : restart ? 1.19 : 1.04)+random()*.44;
    let duration=turn===0||(!football&&start>=practice)?pace:desired;
    // Split a short tail between two plays, or let the last one run long.
    if(remaining<pace*1.76)duration=remaining;
    else if(remaining-duration<pace*.88)duration=remaining/2;
    const end=duration===remaining?segmentEnd:start+duration;
    const contact=end-(period-3.45)*pace/period;
    const lane=passingLane(football,plan,turn,contact-.85*pace/period-start);
    const shot=lane.intercept ? {scored:false,points:0,rimX:192,keeperX:192}
      : attempt(football,round,turn,plan);
    const recovery=lane.intercept ? undefined : recoveryFor(football,plan,turn,shot,energy);
    plan.retained=!!recovery && (recovery.pickup.slot>>1)===team;
    plays.push({...plan,...shot,start,end,contact,recovery,lane});
    if(shot.scored)score[team]+=shot.points;
    restart=shot.scored;
    secondChance=plan.retained;
    if(!secondChance)team=1-team;
    start=end;
  }
  return plays;
}

const fixtures=new Map<string,ReturnType<typeof buildFixture>>();
export function possessions(football:boolean,round:number):ReadonlyArray<Readonly<Possession>>{
  const key=Number(football)+'/'+round;
  let plays=fixtures.get(key);
  if(!plays){
    plays=buildFixture(football,round);
    if(fixtures.size>=16)fixtures.delete(fixtures.keys().next().value!);
    fixtures.set(key,plays);
  }
  return plays;
}

export function matchAt(seconds: number, football: boolean, round: number, size = 1, pitch = 1,
  present?: readonly [boolean, boolean]) {
  const age = Math.max(0, Math.min(finalWhistle, seconds));
  const plays=possessions(football,round);
  const score=[0,0];
  let turn=0;
  while(turn<plays.length-1&&age>=plays[turn].end)turn++;
  const current=plays[turn];
  const {team,scored,rimX,keeperX,points,start,end}=current;
  // Vary the buildup, keeping shot flight, rebound and landing time stable.
  const tempo=period/possessionSeconds(football);
  const release=end-(period-2.6)/tempo;
  const raw=age<release?2.6*(age-start)/(release-start):2.6+(age-release)*tempo;
  const t=age===end?period:Math.abs(raw-3.45)<1e-8?3.45:raw;
  for(let n=0;n<=turn;n++){
    const shot=plays[n];
    if((n<turn||t>=3.45)&&shot.scored)score[shot.team]+=shot.points;
  }
  const {players,shooter,defender,receiver:outlet,passer,contest,play}=formation(t,football,current,turn,present);
  const pulse=(start:number,end:number)=>Math.sin(Math.PI*clamp((t-start)/(end-start)));
  if(age<1){
    const join=smooth(age);
    players[0].x=mix(164,players[0].x,join);
    players[1].x=mix(220,players[1].x,join);
    for(const i of [0,1])players[i].y=mix(287,players[i].y,join);
  }
  const {lane}=current;
  const pressing=lane.intercept&&!present;
  const counter=pressing&&t>=cutAt-1e-8;
  if(pressing && t>.85){
    const runner=players[lane.guard];
    if(!counter){
      const f=smooth((t-.85)/(cutAt-.85));
      runner.x=mix(runner.x,lane.trap.x,f);
      runner.y=mix(runner.y,lane.trap.y,f);
    }else{
      // Break wide, with the dispossessed pair falling back. All four
      // settle on the next play's marks without a shot or goalkeeper dive.
      const here=formation(cutAt,football,current,turn).players;
      here[lane.guard]=lane.trap;
      const next=formation(period,football,current,turn).players;
      const f=clamp((t-cutAt)/(period-cutAt));
      for(const [i,p] of players.entries()){
        const run=smooth(f);
        const width=(i%2?1:-1)*(i===lane.guard?8:16);
        p.x=mix(here[i].x,next[i].x,run)+width*Math.sin(Math.PI*f);
        p.y=mix(here[i].y,next[i].y,run)+(i<2?1:-1)*15*Math.sin(Math.PI*f);
      }
    }
  }
  const hand = ((football ? 4 : 14) * size) / pitch;
  const reach = 8 * size;
  const jump = counter || football || t < 2.25 || t > 2.95 ? 0 : Math.sin((Math.PI * (t - 2.25)) / 0.7) * 10;
  // A missed basket comes back above the receiver's hands. Reserve the
  // same lift in the camera bounds, the sprite and the ball contact.
  const recovery=current.recovery;
  const receiver=recovery&&!present ? recovery.pickup.slot : outlet;
  const elapsed=(t-3.45)/tempo;
  const pickup=recovery?.seconds??0;
  const collected=!!recovery&&elapsed+1e-8>=pickup;
  const rise=!football&&recovery?pulse(3.45+pickup-.29,3.45+pickup+.29):0;
  const reboundLift=12*rise;
  if(recovery&&elapsed>=0&&!present){
    for(const chase of recovery.runners){
      players[chase.slot]=chasePosition(chase,pickup,elapsed,1.05/tempo,players[chase.slot]);
    }
  }
  // Reserve headroom at the far baseline before projecting ball contacts.
  // Keep the inbound line fixed and preserve spacing between the four lanes.
  const ceiling = Math.ceil(31 * size / pitch) + 1;
  let stretch = 1;
  for (let i = 0; i < players.length; i++) {
    const lift = i === receiver && reboundLift ? reboundLift : i === shooter ? jump : i === defender && !football && !counter ? 13 * contest : 0;
    if (players[i].y < ceiling + lift)
      stretch = Math.min(stretch, (287 - ceiling - lift) / (287 - players[i].y));
  }
  if (stretch < 1) for (const player of players) player.y = 287 - (287 - player.y) * stretch;
  function contact(i: number) {
    const p = players[i];
    return { x: p.x + (i % 2 ? -1 : 1) * Math.min(reach, 17), y: p.y - hand, ground: p.y };
  }
  const a = contact(passer),
    b = contact(shooter),
    d = contact(receiver);
  const rimY = football ? (scored ? team ? 275 : 25 : team ? 248 : 36) : team ? 245 : 29;
  const pass = passer === shooter ? 0 : clamp((t - 1) / 0.75),
    shot = clamp((t - 2.6) / 0.85),
    recover = clamp((t - 3.45) / 1.05);

  // A forward who wins the rebound feeds their own guard before the
  // restart. Keep the pass airborne until the next possession begins.
  const passStart=pickup+(football ? .13 : .08);
  const outletPass=collected && receiver!==outlet && elapsed>passStart;
  const owner = counter ? lane.guard : outletPass ? t>=period ? outlet : -1 : collected ? receiver : t < 2.6 && passer === shooter ? passer : t < 1 ? passer : t < 1.75 ? -1 : t < 2.6 ? shooter : t < period ? -1 : receiver;
  const phase = counter ? 'counter' :
    t < 1
      ? 'carry'
      : t < 1.75
        ? 'pass'
        : t < 2.6
          ? 'catch'
          : t < 3.45
            ? 'shot'
            : scored
              ? 'score'
              : 'rebound';
  if(t>=1 && t<1.75 && !present){
    a.x=lane.from.x+Math.min(reach,17);
    b.x=lane.to.x-Math.min(reach,17);
    a.ground=mix(lane.from.y,287,1-stretch);
    b.ground=mix(lane.to.y,287,1-stretch);
  }
  let bx = mix(a.x, b.x, pass),
    ground = mix(a.ground, b.ground, pass);
  const loft = play === 'cross' ? 23 : play === 'lob' ? 29 : football ? 2 : 14;
  let by = ground - hand - jump - Math.sin(Math.PI * pass) * loft;
  if (play === 'bounce') by = ground - hand - jump + (1 - Math.abs(2 * pass - 1)) * (hand - 4);
  if (football && t < 1) bx += 5 * Math.sin(t * Math.PI * 4);
  if (play === 'stepBack' && t > 1.75 && t < 2.25) by += Math.sin((t - 1.75) * Math.PI * 2) * (hand - 5);
  if (!football && t < 1) by += Math.abs(Math.sin(t * Math.PI * 3)) * Math.max(0, hand - 5);
  if(pressing && t>=1){
    const trap=contact(lane.guard);
    // Ease the low bounce into the defender's hand at the cut.
    const blend=smooth((t-1.24)/(cutAt-1.24));
    bx=mix(bx,trap.x,blend);
    ground=mix(ground,trap.ground,blend);
    // The bounce must reach the floor before a defender catches it.
    const bounce=clamp((t-1)/(cutAt-1));
    by=football ? mix(by,trap.y,blend)
      : ground-hand+(1-Math.abs(2*bounce-1))*(hand-4);
    if(counter){
      const cycle=Math.sin(Math.PI*(t-cutAt)/(period-cutAt)*(football?5:8));
      if(football)bx+=cycle*5;
      else by+=Math.abs(cycle)*(hand-4);
    }
  }else if (t >= 2.6) {
    const goalGround = team ? 261 : 43;
    bx = mix(mix(b.x, rimX, shot), d.x, recover);
    if (football) bx += (play === 'curl' ? -23 : play === 'cross' ? 12 : 0) * Math.sin(Math.PI * shot);
    ground = mix(mix(b.ground, goalGround, shot), d.ground, recover);
    const arc = football ? (play === 'cross' ? 22 : 5) : team ? (play === 'lob' ? 59 : 48) : Math.min(30, (b.y + rimY) / 2 - 18);
    by =
      mix(mix(b.y - (football ? 0 : 10), rimY, shot), d.y, recover) -
      Math.sin(Math.PI * shot) * arc -
      Math.abs(Math.sin(2 * Math.PI * recover)) * (football ? 3 : 12) * (1 - recover);
  }
  if(recovery&&elapsed>=0){
    // Use the pickup point until contact. After that the same ball
    // stays attached to the owner's boot or raised hands through landing.
    const f=clamp(elapsed/pickup);
    const travel=football?f*(1.48-.48*f):f;
    const dest=collected||present?d:{
      x:recovery.pickup.feet.x+(receiver%2 ? -1 : 1)*Math.min(reach,17),
      ground:mix(recovery.pickup.feet.y,287,1-stretch),
      y:mix(recovery.pickup.feet.y,287,1-stretch)-hand,
    };
    bx=mix(rimX,dest.x,travel)+recovery.bend*Math.sin(Math.PI*f);
    ground=mix(team?261:43,dest.ground,travel);
    const lift=football?Math.abs(Math.sin(2*Math.PI*f))*7*(1-f):19*Math.sin(Math.PI*f);
    by=mix(rimY,dest.y-reboundLift-8*rise,travel)-lift;
    if(outletPass){
      const progress=clamp((elapsed-passStart)/(1.05/tempo-passStart));
      const next=contact(outlet);
      bx=mix(bx,next.x,progress);
      ground=mix(ground,next.ground,progress);
      by=mix(by,next.y,progress)-(football?3:8)*Math.sin(Math.PI*progress);
    }
  }
  return {
    points,keeperX,pressing,collected,outletPass,outlet,
    reboundLift,
    players,
    tempo,
    play,
    defender,
    contest:counter?0:contest,
    score,
    phase,
    owner,
    passer,
    shooter,
    receiver,
    bx,
    by,
    ground,
    jump,
    rimX,
    rimY,
    t,
    team,
    scored,
  };
}

// Keepers shadow the angle of attack, commit after the kick and
// recover before the next possession. The parry point is the ball target.
export function keeperAt(play:ReturnType<typeof matchAt>,end:number){
  const active=!play.pressing&&play.team===end;
  const side=Math.sign(play.keeperX-192);
  const dive=active?smooth((play.t-2.85)/.6)*(1-smooth((play.t-3.52)/.83)):0;
  const track=clamp(play.t/.6)*clamp((period-play.t)/.6);
  const ready=192+Math.max(-8,Math.min(8,(play.bx-192)*.15))*track*(active?1:.45);
  const direction=side;
  const x=mix(ready,192+(play.keeperX-192)*.23,dive);
  const y=end?266:54;
  return {x,y,dive,direction,gloveX:x+(play.keeperX-192)*.77,gloveY:y-18};
}

export function courtLine(site: string, age: number,round=0) {
  if (age >= finalWhistle) return 'courtBreak';
  return age < possessions(site==='football',round)[1].end ? 'quickPass' : site;
}

// A late guest walks in at normal speed and leaves with the rest of the audience.
export function parkGuestAge(elapsed: number, joined: number) {
  return Math.min(3, Math.max(0, elapsed - joined)) + Math.max(0, elapsed - parkSet - 3);
}
