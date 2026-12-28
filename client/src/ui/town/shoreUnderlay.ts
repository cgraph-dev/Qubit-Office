import { shoreline } from './geography';
import { ridgeLand } from './headlands';
import { districtShore } from './expansion';
import { summitShore } from './summitPlan';
import { landJoins } from './mainland';
import { deltaShore } from './reservePlan';
import { headlands } from './soundPlan';

// Stroke each depth band across every parcel before filling any terrain.
// Opaque ground hides internal edges even where the contours intersect.
// Keep this in the camera cache so the surf never ends at a tile boundary.
export function shorelinePainter(){
  const outline=new Path2D([shoreline,ridgeLand,districtShore,summitShore,
    ...landJoins,...deltaShore,...headlands].join(' '));
  return (c:CanvasRenderingContext2D)=>{
    c.save();
    c.scale(2,2);
    c.lineJoin=c.lineCap='round';
    for(const [width,color] of [[36,'#37d4cd45'],[24,'#7be1d4'],[19,'#cdfff0'],
      [16,'#ba8459'],[13,'#ffe19f'],[4,'#a2965e']] as const){
      c.strokeStyle=color;c.lineWidth=width;c.stroke(outline);
    }
    c.restore();
  };
}
