import { northShallows } from './southBeach';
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
    for(const [width,color] of [[42,'#28b9b832'],[32,'#42d2c871'],[24,'#7be1d4'],
      [19,'#cdfff0'],[16,'#ac7958'],[14,'#e6b976'],[11,'#ffe3a3'],
      [5,'#c7bd70'],[3,'#628047'],[1.4,'#38543d']] as const){
      c.strokeStyle=color;c.lineWidth=width;c.stroke(outline);
    }
    northShallows(c);
    c.restore();
  };
}
