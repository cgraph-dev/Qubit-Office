// "Lanterns on the Quay" — 32 bars, 120 BPM. Each call schedules only one bar.
const tune = [
  'E G A G ',
  'e d c   ',
  'A c B G ',
  'F E D   ',
  'G A c d ',
  'e g e c ',
  'd c B A ',
  'G   G   ',
  'c e g e ',
  'a g f   ',
  'e d c A ',
  'G E D   ',
  'F A c A ',
  'G c d e ',
  'd B G B ',
  'c     G ',
];
const roots = [48, 45, 41, 43, 48, 45, 50, 43, 48, 41, 45, 40, 41, 48, 43, 48];
const notes: Record<string, number> = {
  D: 62,
  E: 64,
  F: 65,
  G: 67,
  A: 69,
  B: 71,
  c: 72,
  d: 74,
  e: 76,
  f: 77,
  g: 79,
  a: 81,
};
export function winterBar(
  bar: number,
  play: (
    hz: number,
    offset: number,
    level: number,
    length: number,
    voice: OscillatorType,
  ) => void,
) {
  const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
  const i = bar % 16,
    root = roots[i];
  for (let beat = 0; beat < 4; beat++) {
    const bass = beat % 2 === 0;
    play(
      hz(root + (bass ? 0 : 7)),
      beat * 0.5,
      bass ? 0.042 : 0.021,
      bass ? 0.62 : 0.25,
      'triangle',
    );
    if (!bass) play(hz(root + 12), beat * 0.5, 0.024, 0.29, 'sine');
  }
  [...tune[i]].forEach((letter, j) => {
    if (letter === ' ') return;
    const note = notes[letter];
    play(hz(note), j * 0.25, 0.068, 0.51, 'sine');
    play(hz(note + 12), j * 0.25, 0.021, 0.27, 'sine');
    play(hz(note) * 2.76, j * 0.25, 0.008, 0.12, 'sine');
    if (bar >= 16 && j < 6)
      play(hz(note + 12), j * 0.25 + 0.25, 0.017, 0.23, 'triangle');
  });
}
