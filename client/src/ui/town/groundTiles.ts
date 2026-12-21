// The authored 3× land surface is wider than some GPU texture limits. Keep
// its construction on the CPU and only upload bounded, visible pieces.
export function* groundTiles(source: HTMLCanvasElement) {
  const size = 1536;
  // Some devices reject even a cropped drawImage from an oversized source.
  // Read only one tile at a time from the CPU-backed construction surface.
  const pixels = source.getContext('2d')!;

  const tiles: { tile: HTMLCanvasElement; x: number; y: number }[] = [];
  for (let y = 0; y < source.height; y += size) {
    for (let x = 0; x < source.width; x += size) {
      const tile = document.createElement('canvas');
      tile.width = Math.min(size, source.width - x);
      tile.height = Math.min(size, source.height - y);
      const ctx = tile.getContext('2d', { willReadFrequently: true })!;
      ctx.putImageData(pixels.getImageData(x, y, tile.width, tile.height), 0, 0);
      yield;
      tiles.push({ tile, x, y });
    }
  }
  source.width = source.height = 0;
  return (ctx: CanvasRenderingContext2D) => {
    const { a, d, e, f } = ctx.getTransform();
    // Round shared edges once in screen space, avoiding seams at fractional zoom.
    const u = (x: number) => Math.round(e + x * 2 * a / 3);
    const v = (y: number) => Math.round(f + y * 2 * d / 3);
    ctx.save();
    ctx.resetTransform();
    ctx.imageSmoothingEnabled=Math.max(a,d)*2<3;
    for (const { tile, x, y } of tiles) {
      const left = u(x), top = v(y);
      if (left >= ctx.canvas.width || top >= ctx.canvas.height) continue;
      const right = u(x + tile.width), bottom = v(y + tile.height);
      if (right <= 0 || bottom <= 0) continue;
      ctx.drawImage(tile, left, top, right - left, bottom - top);
    }
    ctx.restore();
  };
}
