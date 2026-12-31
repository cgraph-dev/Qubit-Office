import { groundFinish } from '../../art/town/surfaces';
// Applied to cached ground layers only. Repeating patterns stay in world
// coordinates so intersections, slopes and camera tile boundaries join up.
type C = CanvasRenderingContext2D;

// World-aligned, opaque materials. Use the same origin at every approach.
export function asphalt(c: C) {
  return groundFinish(c,'street');
}

export function sidewalkStone(c:C) {
  return groundFinish(c,'promenade');
}

export function ridgePaving(c: C, trail: Path2D) {
  c.save();
  // The woodland path has a soft gravel shoulder, with timber decking where it widens into the midway.
  // Keep the continuous gravel kerb underneath. The caller fades the
  // timber infill at every exit, including the diagonals near the rides.
  for(const [width,finish] of [[15,'#654034'],[13.5,'#ffcb86'],[12,groundFinish(c,'hearth')]] as const){
    c.strokeStyle=finish;
    c.lineWidth=width;
    c.stroke(trail);
  }
  c.restore();
}
