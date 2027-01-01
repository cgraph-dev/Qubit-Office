import { currentWeather } from '../../world/climate';
import { skyLight } from '../../world/render/skyLight';

// The heading belongs to the vehicle. Project sunlight in world axes first.
export function surfaceLight(hour:number,weather=currentWeather()){
  const {power,progress,elevation}=skyLight(hour,weather);
  const reach=.22+.48*(1-elevation);
  return {x:Math.cos(Math.PI*progress)*reach,y:reach*.56,power,wet:weather==='rain'};
}
export type SurfaceLight=ReturnType<typeof surfaceLight>;
