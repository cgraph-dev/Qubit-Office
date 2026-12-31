import { carParks, parkingSection, exitBay, terminalBay, avenueBay, terminalRows, avenueRows, venueParking } from './parkingPlan';
import type { StreetVehicle } from './vehicles';

// Keep stationary cars out of the pavement cache and the driving simulation.
// Convert plan coordinates once, exactly as for passing traffic.
export function parkedFleet(parkingRows: readonly number[]) {
  const cars: StreetVehicle[] = [];
  function park(x:number, y:number, model:number, facing:number, scale=1) {
    cars.push({x:x*2, y:y*2, model, angle:facing*Math.PI/2, parked:true,
      scale, index:100000+cars.length, distance:0, braking:false});
  }
  for(const lot of carParks){
    const {left,road,side,count}=lot;
    const seed=left/4+side*11+Math.abs(road);
    const y=road+side*(parkingSection(lot).stalls+16);
    for(let i=0;i<count;i++){
      const x=left+10+i*20;
      if(x===exitBay(lot)||(i*3+seed)%7<2)continue;
      park(x,y,[1,3,7,2,4,0][(i+seed)%6],side);
    }
  }
  for(const row of [...terminalRows,...avenueRows]){
    for(let i=0;i<row.n;i++){
      const x=row.x+i*20+10, y=row.y+row.side*18;
      const seed=Math.abs(row.x+row.y)+i*3;
      if(seed%7<2||[terminalBay,avenueBay].some(b=>b.x===x&&b.y===y))continue;
      park(x,y,[0,1,2,3,4,7][(seed+i*2)%6],-row.side);
    }
  }
  for(const {stalls} of venueParking)for(const {x,y,model} of stalls){
    if(model>=0)park(x,y,model,-1);
  }
  for(const [i,y] of parkingRows.entries()){
    for(let j=0;j<2;j++)if(i!==j)park(4057+j*18,y+30,[1,2,4,0][(i+j)%4],1);
  }
  // The hotel forecourt has nine-unit compact bays.
  park(615,277,1,-1,.48);
  park(688,277,2,-1,.48);
  return cars;
}
