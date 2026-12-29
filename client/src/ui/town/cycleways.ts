import { farmSections, orchardLane } from './reservePlan';
import { finishes } from '../../world/layout/roomStyle';
import { campusCrossings } from './expansion';

// Off-carriageway paths in plan units. Interrupt the enamel at pedestrian
// landings, driveways, bus bays and bridges, keeping the underlying stone.
const cycleways = [
  {from: 164, to: 434, y: 46, exits:[200,304,420]},
  {...orchardLane, exits:[]},
  {from: 1128, to: 1212, y: 254, exits:[1168]},
  {from: 1352, to: 1576, y: 194, exits:[1364]},
  {from: 1348, to: 1576, y: 370, exits:[1352,1464,1576]},
  {from: 1640, to: 1778, y: 194, exits:[1712]},
  {from: 1836, to: 1970, y: 194, exits:[1872]},
  // Use the lake promenade opposite the cinema. Break at the zebra and
  // leave the northbound trail landing clear of riding traffic.
  {from: 1966, to: 2080, y: 134, exits:[2020]},
  {from: 1768, to: 2200, y: 626, exits:[1816,1920,2048,2096,2184]},
  {from: 2540, to: 2770, y: 338, exits:[2560,2592]},
  {from: 2830, to: 3684, y: 338, exits:[...campusCrossings,2856,3320,3432,3572]},
  {from: 3740, to: 4016, y: 338, exits:[3916,3952,4012]},
];

export function cycleSections() {
  return cycleways.flatMap(({from,to,y,exits}) => {
    const sections:{left:number;right:number;y:number}[]=[];
    let left=from;
    for(const x of exits.filter(x=>x>=from && x<=to).sort((a,b)=>a-b).concat(to+9)){
      if(x-9-left>=26)sections.push({left,right:x-9,y});
      left=x+9;
    }
    return sections;
  });
}

export function paintCycleways(c:CanvasRenderingContext2D,east:boolean|'delta') {
  c.save();
  for(const {left,right,y} of cycleSections()){
    if((y>1100?'delta':left>2300)!==east)continue;
    stripe(c,left,right,y);
  }
  if(east==='delta')for(const {x,top,bottom} of farmSections){
    c.save();c.translate(x,top);c.rotate(Math.PI/2);
    stripe(c,0,bottom-top,0);
    // Face the yield teeth toward arriving riders. Keep the centre
    // of the junction bare gravel, including both walking shoulders.
    const length=bottom-top;
    c.fillStyle='#fff9db';
    c.fillRect(0,-3.5,.75,7);
    c.fillRect(length-.75,-3.5,.75,7);
    if(top===farmSections[0].top){
      c.translate(length,0);c.scale(-1,1);
    }
    for(const offset of [-2,0,2]){
      c.beginPath();c.moveTo(1.6,offset-.8);c.lineTo(1.6,offset+.8);
      c.lineTo(4,offset);c.fill();
    }
    c.restore();
  }
  c.restore();
}

// Keep the same borders, arrow pitch and bicycle emblem on either axis.
function stripe(c:CanvasRenderingContext2D,left:number,right:number,y:number){
  const [ink,jade]=finishes.grove;
  c.fillStyle=ink;
  c.fillRect(left,y-4,right-left,8);
  c.fillStyle=jade;
  c.fillRect(left,y-3.5,right-left,7);
  c.fillStyle='#eff7df';
  for(const d of [-3,2.6])c.fillRect(left,y+d,right-left,.4);
  c.strokeStyle='#fff9db';
  c.lineWidth=.65;
  c.lineJoin='round';
  const count=Math.ceil((right-left)/110);
  for(let i=0;i<count;i++){
    c.save();
    c.translate(left+(i+.5)*(right-left)/count,y);
    c.beginPath();
    for(const x of [-3,3]){
      c.moveTo(x+1.6,1);
      c.arc(x,1,1.6,0,Math.PI*2);
    }
    c.stroke();
    c.stroke(new Path2D('M-3 1L-1.6 -1H2L0 1H-3M0 1L-2 -2H-3M3 1L1.7 -2.3H3.2'));
    c.stroke(new Path2D('M6 -1.6L8 0L6 1.6 M-6 -1.6L-8 0L-6 1.6'));
    c.restore();
  }
}
