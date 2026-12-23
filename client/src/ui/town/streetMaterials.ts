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
  c.beginPath();
  c.roundRect(174, -84, 265, 68, 23);
  c.clip();
  c.strokeStyle = '#79514a';
  c.lineWidth = 12;
  c.stroke(trail);
  c.strokeStyle = '#f6d395';
  c.lineWidth = 11;
  c.stroke(trail);
  c.strokeStyle = groundFinish(c,'hearth');
  c.lineWidth = 9;
  c.stroke(trail);
  c.restore();
}
