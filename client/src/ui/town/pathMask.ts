// One coarse raster per geometry and stroke style during terrain generation.
// Ambiguous edge cells stay on the original canvas hit-test path.
export function terrainProbe(ctx: CanvasRenderingContext2D, planting=false) {
  // Static planting queries use a fixed, axis-aligned world transform.
  // Three world units per cell keeps even the largest district bounded.
  const transform=ctx.getTransform();
  const spacing=planting ? 3 : 1;
  const scale = planting ? Math.min(transform.a,transform.d)*spacing : 3;
  const w = Math.ceil(ctx.canvas.width / scale);
  const h = Math.ceil(ctx.canvas.height / scale);
  const masks = new Map<Path2D, Map<string, Uint8ClampedArray>>();
  return (path: Path2D, x: number, y: number, fill = false) => {
    const exact = () => fill ? ctx.isPointInPath(path,x,y) : ctx.isPointInStroke(path,x,y);
    if (x < 0 || y < 0 || x >= ctx.canvas.width || y >= ctx.canvas.height) return exact();
    let styles = masks.get(path);
    if (!styles) masks.set(path, styles = new Map());
    const bucket=planting ? 16 : 8;
    const width = Math.ceil(ctx.lineWidth / bucket) * bucket;
    const key = fill ? 'fill' : width + ctx.lineCap + ctx.lineJoin;
    let data = styles.get(key);
    if (!data) {
      // Limit per-path memory for foliage with many different clearances.
      if (styles.size >= 8) return exact();
      const surface = document.createElement('canvas');
      surface.width = w;
      surface.height = h;
      const g = surface.getContext('2d', { willReadFrequently:true })!;
      const t = ctx.getTransform();
      g.setTransform(t.a/scale,t.b/scale,t.c/scale,t.d/scale,t.e/scale,t.f/scale);
      g.lineCap = ctx.lineCap;
      g.lineJoin = ctx.lineJoin;
      g.lineWidth = width + 4*spacing;
      if (fill) {
        g.fill(path);
        if(planting){
          // Mark both sides of the boundary for exact point-in-path tests.
          g.strokeStyle='#f00';
          g.lineWidth=4*spacing;
          g.stroke(path);
        }
      }
      else {
        g.stroke(path);
        // The red core is inside even the narrowest stroke in this bucket.
        // Leave the entire uncertain band to the exact vector test.
        const core=width-bucket-4*spacing;
        if(core>0 && ctx.lineJoin==='round' && ctx.lineCap==='round'){
          g.strokeStyle='#f00';
          g.lineWidth=core;
          g.stroke(path);
        }
      }
      data = g.getImageData(0,0,w,h).data;
      surface.width = surface.height = 0;
      styles.set(key, data);
    }
    const offset = 4 * (Math.floor(y/scale)*w + Math.floor(x/scale)) + 3;
    if (fill && planting && data[offset-3]) return exact();
    if (!fill && data[offset-3]===255) return true;
    if (!data[offset]) return false;
    return fill && data[offset] === 255 || exact();
  };
}
