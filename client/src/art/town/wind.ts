export const maximumWind=0.044;
export function wind(x: number, y: number, t: number) {
  return Math.sin(t * 1.6 + x * 0.07 + y * 0.04) * maximumWind;
}
