// The authored 3× land surface is wider than some GPU texture limits. Keep
// its construction on the CPU and only upload bounded, visible pieces.
export function* groundTiles(source: HTMLCanvasElement, density = 3) {
  const size = 1536;
  // Some devices reject even a cropped drawImage from an oversized source.
  // Read only one tile at a time from the CPU-backed construction surface.
  const pixels = source.getContext('2d')!;

  const tiles: { tile: HTMLCanvasElement; preview: HTMLCanvasElement; x: number; y: number }[] = [];
  for (let y = 0; y < source.height; y += size) {
    for (let x = 0; x < source.width; x += size) {
      const tile = document.createElement('canvas');
      tile.width = Math.min(size, source.width - x);
      tile.height = Math.min(size, source.height - y);
      const ctx = tile.getContext('2d', { willReadFrequently: true })!;
      // CPU-to-CPU copies avoid allocating and converting an RGBA array per
      // chunk. Retain the readback fallback for sources beyond texture limits.
      if(source.width<=8192 && source.height<=8192 && typeof HTMLCanvasElement!=='undefined' && source instanceof HTMLCanvasElement)
        ctx.drawImage(source,x,y,tile.width,tile.height,0,0,tile.width,tile.height);
      else ctx.putImageData(pixels.getImageData(x, y, tile.width, tile.height), 0, 0);
      // Downsample once while the tile is resident. The overview samples
      // 1/16 of its pixels, with identical projected seams at both levels.
      const preview = document.createElement('canvas');
      preview.width = Math.ceil(tile.width/4);
      preview.height = Math.ceil(tile.height/4);
      // Match the CPU-backed ground cache. WebKit can lose GPU-only source
      // canvases while composing the full island overview.
      const small = preview.getContext('2d', { willReadFrequently: true })!;
      small.imageSmoothingQuality = 'medium';
      small.drawImage(tile,0,0,preview.width,preview.height);
      tiles.push({ tile, preview, x, y });
      yield;
    }
  }
  source.width = source.height = 0;
  return (ctx: CanvasRenderingContext2D) => {
    const { a, d, e, f } = ctx.getTransform();
    // Round shared edges once in screen space, avoiding seams at fractional zoom.
    const u = (x: number) => Math.round(e + x * 2 * a / density);
    const v = (y: number) => Math.round(f + y * 2 * d / density);
    ctx.save();
    ctx.resetTransform();
    ctx.imageSmoothingEnabled=Math.max(a,d)*2<density;
    const distant = Math.max(a,d) <= density/8;
    for (const { tile, preview, x, y } of tiles) {
      const left = u(x), top = v(y);
      if (left >= ctx.canvas.width || top >= ctx.canvas.height) continue;
      const right = u(x + tile.width), bottom = v(y + tile.height);
      if (right <= 0 || bottom <= 0) continue;
      ctx.drawImage(distant ? preview : tile, left, top, right - left, bottom - top);
    }
    ctx.restore();
  };
}
