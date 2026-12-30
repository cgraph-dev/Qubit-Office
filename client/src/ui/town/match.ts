// The same elapsed time drives the match at street scale and in the court view.
// Slots 0/1 are the visitors' side. Vacant slots and the opposition are locals.
export const period = 4.5;
const possessions = 32;
export const finalWhistle = possessions * period;
// Football builds up over six seconds. Normalize only the phase clock so
// the two sports can share contact physics and the same end-of-visit cue.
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

// Each team gets one clean finish. The other attempts alternate between
// a miss, a rebound and a deciding basket/goal according to the visit.
function scores(turn: number, round: number) {
  if (turn >= 4) {
    // Change the defensive pressure every quarter, including runs of stops.
    const roll = (turn * 31 + turn * turn * 7 + round * 11) % 37;
    return roll < 19 + (turn % 2 ? -1 : 1) * (Math.floor(turn / 8) % 2 ? 5 : -5);
  }
  return turn === 1 || turn === 2 || (turn === 0 && round % 3 === 1) || (turn === 3 && round % 3 === 2);
}

export function matchAt(seconds: number, football: boolean, round: number, size = 1, pitch = 1,
  present?: readonly [boolean, boolean]) {
  const age = Math.max(0, Math.min(finalWhistle, seconds));
  const duration=possessionSeconds(football);
  const turns=finalWhistle/duration;
  const turn=Math.min(turns-1,Math.floor(age/duration));
  const tempo=period/duration;
  const t=(age-turn*duration)*tempo;
  const team = turn % 2;
  const points = football ? 1 : 2;
  const score = [0, 0];
  for (let n = 0; n < turns; n++) if (age >= n * duration + 3.45/tempo && scores(n, round)) score[n % 2] += points;
  const scored = scores(turn, round);
  const target = team ? 1 : -1;
  // The Office model has at most two visiting sessions on a court. Reuse
  // their lanes on the return leg and keep possession with a solo visitor.
  const slot = (turn: number) => present?.[turn] ? turn : 1 - turn;
  const passer = present ? slot(team) : team * 2,
    shooter = present ? slot(1 - team) : passer + 1,
    receiver = present ? slot(1 - team) : 2 - passer;
  // Choose once per possession, even after camera cuts. End each move
  // on the common inbound marks so the same player can start the next play.
  const variant = (round + turn + Math.floor(turn / 5)) % 3;
  const play = football
    ? (['through', 'cross', 'curl'] as const)[variant]
    : (['bounce', 'lob', 'stepBack'] as const)[variant];
  const pulse = (start:number,end:number)=>Math.sin(Math.PI*clamp((t-start)/(end-start)));
  const defender=team?1:3;
  const attack=team*2;
  const back=2-attack;
  const centre=152+target*47*(smooth(t/2.7)*2-1);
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
    players[receiver].x-=13*pulse(3.1,period);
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
  if(age<1){
    const join=smooth(age);
    players[0].x=mix(164,players[0].x,join);
    players[1].x=mix(220,players[1].x,join);
    for(const i of [0,1])players[i].y=mix(287,players[i].y,join);
  }
  const hand = ((football ? 4 : 14) * size) / pitch;
  const reach = 8 * size;
  const jump = football || t < 2.25 || t > 2.95 ? 0 : Math.sin((Math.PI * (t - 2.25)) / 0.7) * 10;
  // A missed basket comes back above the receiver's hands. Reserve the
  // same lift in the camera bounds, the sprite and the ball contact.
  const reboundLift=!football&&!scored?12*pulse(3.83,4.49):0;
  // Reserve headroom at the far baseline before projecting ball contacts.
  // Keep the inbound line fixed and preserve spacing between the four lanes.
  const ceiling = Math.ceil(31 * size / pitch) + 1;
  let stretch = 1;
  for (let i = 0; i < players.length; i++) {
    const lift = i === shooter ? jump : i === receiver && reboundLift ? reboundLift : i === defender && !football ? 13 * contest : 0;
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
  const flank=(turn+variant+round)%2?1:-1;
  const rimX = football ? 192+flank*(scored?21:23) : scored?192:201;
  const rimY = football ? (scored ? team ? 275 : 25 : team ? 248 : 36) : team ? 245 : 29;
  const pass = passer === shooter ? 0 : clamp((t - 1) / 0.75),
    shot = clamp((t - 2.6) / 0.85),
    recover = clamp((t - 3.45) / 1.05);
  const collected=!football&&!scored&&t>=4.16;
  const owner = collected ? receiver : t < 2.6 && passer === shooter ? passer : t < 1 ? passer : t < 1.75 ? -1 : t < 2.6 ? shooter : t < period ? -1 : receiver;
  const phase =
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
  let bx = mix(a.x, b.x, pass),
    ground = mix(a.ground, b.ground, pass);
  const loft = play === 'cross' ? 23 : play === 'lob' ? 29 : football ? 2 : 14;
  let by = ground - hand - jump - Math.sin(Math.PI * pass) * loft;
  if (play === 'bounce') by = ground - hand - jump + (1 - Math.abs(2 * pass - 1)) * (hand - 4);
  if (football && t < 1) bx += 5 * Math.sin(t * Math.PI * 4);
  if (play === 'stepBack' && t > 1.75 && t < 2.25) by += Math.sin((t - 1.75) * Math.PI * 2) * (hand - 5);
  if (!football && t < 1) by += Math.abs(Math.sin(t * Math.PI * 3)) * Math.max(0, hand - 5);
  if (t >= 2.6) {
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
  if(!football&&!scored&&t>=3.45){
    const flight=clamp((t-3.45)/.71);
    const reachUp=8*pulse(3.83,4.49);
    bx=mix(rimX,d.x,flight);
    ground=mix(team?261:43,d.ground,flight);
    by=mix(rimY,d.y-reboundLift-reachUp,flight)-19*Math.sin(Math.PI*flight);
  }
  return {
    reboundLift,
    players,
    tempo,
    play,
    defender,
    contest,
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
  const active=play.team===end;
  const side=Math.sign(play.rimX-192);
  const dive=active?smooth((play.t-2.85)/.6)*(1-smooth((play.t-3.52)/.83)):0;
  const track=clamp(play.t/.6)*clamp((period-play.t)/.6);
  const ready=192+Math.max(-8,Math.min(8,(play.bx-192)*.15))*track*(active?1:.45);
  const direction=side*(play.scored?-1:1);
  const x=mix(ready,192+direction*5,dive);
  const y=end?266:54;
  return {x,y,dive,direction,gloveX:x+direction*18,gloveY:y-18};
}

export function courtLine(site: string, age: number) {
  if (age >= finalWhistle) return 'courtBreak';
  return age < possessionSeconds(site==='football') * 2 ? 'quickPass' : site;
}

// A late guest walks in at normal speed and leaves with the rest of the audience.
export function parkGuestAge(elapsed: number, joined: number) {
  return Math.min(3, Math.max(0, elapsed - joined)) + Math.max(0, elapsed - parkSet - 3);
}
