// Local scenery like the park runners. Each visitor keeps their appearance
// through a full circuit. Clock-based motion also survives camera culling.
const visitors = [814, 293, 507, 926, 638, 355];
const ease = (u: number) => u * u * (3 - 2 * u);

export function fairgroundAt(t: number) {
  // Opposite cars trade passengers every eight seconds. Leave time to
  // disembark before the next walker steps aboard at the bottom.
  const turn = Math.floor(t / 8);
  const phase = t - turn * 8;
  const angle = Math.PI / 2 + Math.PI * (turn % 2 + ease(Math.min(1, phase / 6.8)));
  const cabins = Array.from({ length: 8 }, (_, i) => {
    const a = angle + i * Math.PI / 4;
    return { x: Math.cos(a) * 18, y: Math.sin(a) * 18, seed: undefined as number | undefined };
  });
  const swings = [365, 375].map(x => ({ x, angle: 0, seed: undefined as number | undefined }));
  const walkers: { x: number; y: number; seed: number; dir: 'left' | 'right' | 'up' | 'down' }[] = [];
  visitors.forEach((seed, i) => {
    const age = ((t + i * 8) % 48 + 48) % 48;
    const swing = swings[i % 2];
    if (age < 15) {
      cabins[i % 2 * 4].seed = seed;
    } else if (age < 24) {
      if (age < 16) walkers.push({ seed, x: 281 + 8 * (age - 15), y: -36 + 3 * (age - 15), dir: 'right' });
      else if (age < 23) walkers.push({ seed, x: 289 + (swing.x - 289) * (age - 16) / 7, y: -33, dir: 'right' });
      else walkers.push({ seed, x: swing.x, y: -33 - (age - 23) * 8, dir: 'up' });
    } else if (age < 38) {
      swing.seed = seed;
      const elapsed = age - 24;
      swing.angle = Math.sin(elapsed * 2.4) * 0.7 * ease(Math.min(1, elapsed / 2, (14 - elapsed) / 2));
    } else if (age < 39) {
      walkers.push({ seed, x: swing.x, y: -41 + (age - 38) * 11, dir: 'down' });
    } else if (age < 47) {
      const u = (age - 39) / 8;
      walkers.push({ seed, x: swing.x + (273 - swing.x) * u,
        y: -30 + Math.sin(u * Math.PI) * 5 - 3 * Math.max(0, 8 * u - 7), dir: 'left' });
    } else {
      walkers.push({ seed, x: 273 + 8 * (age - 47), y: -33 - 3 * (age - 47), dir: 'right' });
    }
  });
  return { cabins, swings, walkers };
}
