import { tools } from '../../world/render/drawingTools';
type C = CanvasRenderingContext2D;
const ink = '#30253f', ivory = '#fff6db';

// Grounded on the towel. Opposite poses for adjacent loungers.
export function lounger(c: C, x: number, y: number, t: number, suit: string, hair: string, skin: string, mirror: boolean) {
  const { box, oval, stroke } = tools(c);
  const shade = mirror ? '#8b452e' : '#95452e';
  c.save();
  c.translate(x,y);
  c.scale(mirror ? -1 : 1,1);
  c.rotate(-.11);
  c.lineCap = c.lineJoin = 'round';
  box(-10,-19,24,42,'#49253855');
  box(-12,-21,24,42,ivory);
  for(let i=-19;i<19;i+=6) box(-11,i,22,3,suit+'55');
  for(const d of [-1,1]) {
    box(-11,d*19,22,1,suit);
    for(let i=-10;i<12;i+=2) box(i,d*21-1,1,2,ivory);
  }
  oval(1,-1,8,18,'#5b293337');
  oval(0,-11,7,8,hair);
  const knee = 5 + Math.sin(t*.8)*1.1;
  for(const d of [-1,1]) {
    const k = d===1 ? knee : -2.6;
    stroke(`M${d*2} 5 L${k} 11 L${d*2} 17`,4.3,shade);
    stroke(`M${d*2} 5 L${k-.4} 11 L${d*2-.4} 17`,3.3,skin);
    oval(d*2.5,17,1.6,1.1,skin);
    box(d*2.7-1,17,1.5,.7,suit);
  }
  const tilt = Math.max(0, Math.sin(t*1.1)) * 1.8;
  // Rest one hand under the head, the other at the hip.
  for(const path of ['M-4 -5 L-9 -9 L-5 -14',`M4 -5 L8 0 L${6-tilt} 5`]) {
    stroke(path,3.8,shade);
    stroke(path,2.7,skin);
  }
  box(6,1,3,1,'#ffde6e');
  oval(0,-4,5.4,3.3,skin);
  box(-3,-4,6,9,skin);
  oval(0,5,5,3,skin);
  box(-4,3,8,1,ivory);
  stroke('M-4 4 Q0 8 4 4',2.4,suit);
  box(-4,4,8,1,suit);
  box(-.5,1,1,.8,shade);
  const breath = Math.sin(t*2)*.35;
  for(const d of [-1,1]) {
    stroke(`M${d*4} -7 L${d*3} -3`,1,suit);
    oval(d*2.2,-3.4+breath,2.7,2.3,ink);
    oval(d*2.2,-3.8+breath,2.6,2.1,suit);
    oval(d*2.5,-4.5+breath,1,.55,'#ffffffaa');
  }
  oval(0,-3,1,.8,'#ffde6e');
  oval(0,-12,5.2,5.5,skin);
  oval(0,-16,5.3,2.2,hair);
  oval(-4,-15,2,3,hair);
  if(mirror) {
    oval(0,-17,8,2.6,'#ad632e');
    oval(0,-18,8,2.5,'#ffcf6a');
    oval(0,-19,4.6,2.4,suit);
    oval(0,-20,4,1.6,'#ffdd8a');
  } else {
    oval(-3,-18,3.2,2.6,hair);
    oval(-5,-16,1.7,1.6,suit);
    oval(-5,-16,.7,.7,ivory);
  }
  box(-5,-13,10,1,ink);
  for(const d of [-1,1]) {
    oval(d*2.4,-12,2.3,1.8,ink);
    box(d*2.4-1,-13,1.5,.8,Math.sin(t*2)>.85 ? ivory : '#7695cc');
    oval(d*5,-10,.7,.85,'#ffdc64');
  }
  stroke('M-1 -9 Q0 -8 1 -9',.85,'#a32a41');
  c.restore();
}

// One complete pull per arm, with a tucked elbow and spray at water entry.
export function swimmer(c: C, x: number, y: number, phase: number, cap: string, panic=false) {
  const { box, oval, stroke } = tools(c);
  c.save();
  c.translate(x,y);
  c.lineCap = c.lineJoin = 'round';
  oval(0,1,15,4,'#146e9688');
  oval(0,0,9,2.8,'#ffa973');
  for(const d of [-1,1]) {
    const a=phase+(d<0 ? Math.PI : 0);
    const lift=Math.max(0,Math.sin(a));
    const arm=panic ? -13+Math.sin(a)*4 : -8*lift;
    const hand=d*(10+3*Math.cos(a));
    const path=`M${d*5} -1 L${d*10} ${arm*.7-1} L${hand} ${arm}`;
    stroke(path,3.6,'#a95943');
    stroke(path,2.5,'#ffbe8b');
    if(Math.cos(a)<-.45) {
      for(let j=0;j<3;j++) oval(hand+d*(2+j*2),arm-1-j+Math.sin(a+j)*2,.9,1.1,ivory);
    }
    box(d*12-4,1+lift,8,1.4,'#a5eff2');
  }
  c.rotate(Math.sin(phase)*.12);
  oval(0,-6,6.6,6.6,ink);
  oval(0,-6,5.8,6,'#ffc397');
  oval(0,-10,6.2,3.5,cap);
  oval(-2,-11,2.5,.8,'#fff7ddaa');
  box(-6,-8,12,1.5,ink);
  for(const d of [-1,1]) {
    oval(d*2.7,-7,2.5,2,ink);
    box(d*2.7-1,-8,2,1.3,'#9bfcff');
  }
  oval(0,-3,1.2,panic?2:.8,ink);
  box(-8,0,16,2,'#a5eff2');
  box(-5+Math.sin(phase)*2,0,8,1,ivory);
  c.restore();
}
