export interface StreetCaption {
  x: number;
  y: number;
  width: number;
  text: string;
  speaking: boolean;
  alpha: number;
}

// Label coordinates are zoom-capped. Obstacles (including DOM pins) are in
// screen pixels. Resolve only after the last walker has supplied its bounds.
export function layoutCaptions(requests: StreetCaption[], obstacles: Pick<DOMRect, 'top'|'bottom'|'left'|'right'>[],
  ox: number, oy: number, unit: number) {
  const placed: StreetCaption[] = [];
  for (const request of requests) {
    if (request.alpha <= 0) continue;
    const {x, width} = request;
    const left = ox + (x - width / 2) * unit - 1;
    const right = ox + (x + width / 2) * unit + 1;
    for (let row = 0; row < 4; row++) {
      const y = request.y - row * 16;
      const top = oy + y * unit;
      if (top < 1) break;
      if (obstacles.some(r => right > r.left && left < r.right &&
        top + 16 * unit > r.top && top - 1 < r.bottom)) continue;
      if (placed.some(b => Math.abs(b.x-x) < (b.width+width)/2+2 && Math.abs(b.y-y) < 16)) continue;
      placed.push({...request, y});
      break;
    }
  }
  return placed;
}
