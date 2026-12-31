// One reserved lane for a visitor, one for a local pace swimmer. The two
// south lanes remain available to the lifeguard and recreational swimmers.
export const heatDuration=30;
export const laneCentres=[76,110] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function raceTime(elapsed:number,finish:number){
  return Math.max(0,Math.min(elapsed,finish)-1.5).toFixed(2);
}
export function swimAt(elapsed:number,lane:0|1,heat:number){
  const phase=heat*2.39+lane*Math.PI;
  const start=1.65+.13*Math.cos(phase);
  const split=start+12.15+.68*Math.sin(phase);
  const push=split+.55;
  const finish=push+12.65+.78*Math.sin(phase+1);
  const back=elapsed>=split+.275;
  const progress=back?clamp((elapsed-push)/(finish-push)):clamp((elapsed-start)/(split-start));
  // Speed off the wall decays into a steady cadence. The oscillation
  // integrates to zero at both touches so neither swimmer misses the wall.
  const strokes=back?15:14;
  const stroke=progress*strokes*Math.PI*2;
  const distance=progress+.045*Math.sin(progress*Math.PI)+.0018*Math.sin(stroke);
  const x=44+296*(back?1-distance:distance);
  const turning=elapsed>=split&&elapsed<push;
  const finished=elapsed>=finish;
  const moving=elapsed>start&&!turning&&!finished;
  return {x,y:laneCentres[lane],dir:back?-1:1,stroke,start,split,finish,turning,finished,moving};
}
