import { directions, lots } from '../client/src/ui/town/streets';

type Point = readonly [number, number];

const probes: Point[] = [
  [104, 288],
  [1040, 608],
  [2128, 760],
];

const failures: string[] = [];
for (const origin of probes) {
  for (const [id, [x, y]] of Object.entries(lots)) {
    if (!directions(origin[0], origin[1], x, y).length) {
      failures.push(`${origin.join(',')} -> ${id}`);
    }
  }
}

const checked = probes.length * Object.keys(lots).length;
console.log(`city access audit: ${checked} routes checked, ${failures.length} failures`);
if (failures.length) {
  for (const failure of failures) console.error(`FAIL ${failure}`);
  process.exitCode = 1;
}
