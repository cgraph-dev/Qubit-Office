// Match the Office catch-up budget. Recheck pedestrians and traffic together
// between steps, but leave the camera and rendering on the display clock.
export function advanceStreet(elapsedMs: number, advance: (seconds: number) => void) {
  const dt = Math.min(250, Math.max(0, elapsedMs)) / 1000;
  const slices = Math.ceil(dt / .075);
  for (let i = 0; i < slices; i++) advance(dt / slices);
  return dt;
}
