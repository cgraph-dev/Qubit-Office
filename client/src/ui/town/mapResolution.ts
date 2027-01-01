// Adapt only the exterior backing store. Count actual raster intervals, including
// compositor stalls. Ignore isolated long pauses and require sustained recovery.
export function mapResolution() {
  let scale = 1, elapsed = 0, frames = 0, last = -1, fast = 0;
  return {
    get scale() { return scale; },
    sample(now: number, quiet: boolean) {
      const dt = now - last;
      last = quiet ? -1 : now;
      if (quiet || dt > 250 || dt <= 0) {
        fast = frames = elapsed = 0;
        if (!quiet || scale === 1) return false;
        scale = 1;
        return true;
      }
      elapsed += dt;
      frames++;
      if (elapsed < 1500) return false;
      const average = elapsed / frames;
      elapsed = frames = 0;
      fast = average < 17.8 ? fast + 1 : 0;
      const previous = scale;
      if (average > 21.5) scale = Math.max(.75, scale - .125);
      if (fast >= 3) {
        scale = Math.min(1, scale + .125);
        fast = 0;
      }
      return previous !== scale;
    },
  };
}
