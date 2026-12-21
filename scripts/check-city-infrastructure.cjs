const assert = require('node:assert/strict');
const load = (name) => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const harbor = load('harbor');
const { validateInfrastructure, districtPlan, utilitySites, floodZones, ferryRoute, citySystems } = load('cityInfrastructure');

const names = new Set(Object.keys(harbor.lots));
const centre = (id) => {
  // Harbor lots store the walkable threshold at their bottom edge. The
  // network is authored against that threshold, so route checks use x/y
  // directly instead of the visual facade centre.
  const [x, y] = harbor.lots[id];
  return [x, y];
};
const route = (from, to) => harbor.directions(...centre(from), ...centre(to));
const checks = validateInfrastructure(route, names);
const failures = checks.filter((check) => !check.ok);
assert.equal(failures.length, 0, failures.map((check) => check.id + ': ' + check.detail).join('\n'));
for (const [district, sites] of Object.entries(districtPlan)) {
  assert(sites.length >= (district === 'offshore' ? 1 : 2), district);
  for (const site of sites) assert(names.has(site), district + ' missing ' + site);
}
assert.equal(utilitySites.length, 4);
assert.equal(floodZones.length, 3);
for (const system of citySystems) assert(system.id && system.label, 'map system missing label');
assert.deepEqual(Object.values(districtPlan).flat().sort(), [...names].sort());
assert.deepEqual([ferryRoute.terminal, ferryRoute.island], load("yacht").landings);
assert.equal(ferryRoute.periodSeconds, 32);
console.log('infrastructure plan passed:', checks.length, 'checks,', Object.keys(districtPlan).length, 'districts,', utilitySites.length, 'utilities,', floodZones.length, 'flood zones,', citySystems.length, 'map systems');
