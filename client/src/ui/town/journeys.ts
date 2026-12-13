// The same clock drives the painted vehicle and the passenger. Each trip
// reserves one departure, never a global timer that could outlive a session.
export const services = ['bus', 'taxi', 'sedan', 'hatch'] as const;
export type Service = (typeof services)[number];
export const lines = [
  { west: 1680, east: 1932, road: 368, platform: 344 },
  { west: 1728, east: 1868, road: 600, platform: 576 },
] as const;
export type Journey = {
  line: number;
  reverse: boolean;
  service: Service;
  destination: string;
  departure?: number;
};
export function platform(j: Journey, arrival = false) {
  const l = lines[j.line];
  return [2 * (j.reverse !== arrival ? l.east : l.west), 2 * l.platform] as const;
}
export function reserveDeparture(j: Journey, now: number, others: Iterable<Journey>) {
  const offset = j.reverse ? 10 : 0;
  let departure = Math.ceil((now + 1.25 - offset) / 20) * 20 + offset;
  for (const other of others) {
    if (other.line === j.line && other.departure !== undefined && other.reverse === j.reverse)
      departure = Math.max(departure, other.departure + 20);
  }
  j.departure = departure;
}
export function vehicleAt(line: number, now: number) {
  const { west, east, road } = lines[line];
  const departure = Math.floor(now / 10) * 10;
  const reverse = departure % 20 !== 0;
  const u = (1 - Math.cos(Math.min(1, (now - departure) / 8) * Math.PI)) / 2;
  return {
    x: Math.round(2 * (west + (east - west) * (reverse ? 1 - u : u))),
    y: road * 2 + (reverse ? -12 : 12),
    reverse,
    departure,
  };
}
export function journeyPhase(j: Journey, now: number) {
  if (j.departure === undefined) return 'walking';
  if (now < j.departure) return 'waiting';
  return now < j.departure + 8 ? 'riding' : 'arrived';
}
