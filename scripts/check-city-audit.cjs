require("./check-city-street-closures.cjs");
const assert = require('node:assert/strict');
const load = (name) => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const harbor = load('harbor');
const geography = load('geography');
const infra = load('cityInfrastructure');

const names = new Set(Object.keys(harbor.lots));
const centre = (id) => harbor.lots[id].slice(0, 2);
const path = (from, to) => harbor.directions(...centre(from), ...centre(to));
const reachable = (from, to) => path(from, to).length > 2;

for (const id of ['station', 'hall', 'hospital', 'fire', 'airport', 'port', 'beach', 'cave', 'island'])
  assert(names.has(id), `critical destination missing: ${id}`);
const routeTargets = ['station', 'hall', 'hospital', 'fire', 'airport', 'port', 'beach', 'cave'];
let routePairs = 0;
for (const from of ['station', 'hall', 'hospital', 'port'])
  for (const to of routeTargets) {
    if (from === to) continue;
    routePairs++;
    assert(reachable(from, to), `unreachable route ${from} -> ${to}`);
  }

assert(geography.roadHierarchy.primary.length >= 3, 'primary hierarchy is incomplete');
assert(geography.roadHierarchy.collector.length >= 5, 'collector hierarchy is incomplete');
assert(geography.crossings.length >= 6, 'pedestrian crossing coverage is incomplete');
assert(geography.verticalCrossings.length >= 3, 'vertical crossing coverage is incomplete');
assert(infra.citySystems.length >= 7, 'masterplan system anchors are incomplete');
assert(infra.utilitySites.length === 4, 'utility compounds are incomplete');
assert(infra.floodZones.every((zone) => zone.shelters.length >= 2), 'flood shelter coverage is incomplete');
assert(infra.ferryRoute.periodSeconds > 0, 'ferry schedule is missing');

console.log('city audit passed:', {
  destinations: 9,
  routePairs,
  primaryRoads: geography.roadHierarchy.primary.length,
  collectors: geography.roadHierarchy.collector.length,
  crossings: geography.crossings.length + geography.verticalCrossings.length,
  systems: infra.citySystems.length,
});
