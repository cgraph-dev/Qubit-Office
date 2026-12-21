require("./check-city-street-closures.cjs");
const assert = require('node:assert/strict');
const load = (name) => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const harbor = load('harbor');
const geography = load('geography');
const infra = load('cityInfrastructure');

const names = new Set(Object.keys(harbor.lots));
const centre = (id) => harbor.lots[id].slice(0, 2);
const path = (from, to) => harbor.directions(...centre(from), ...centre(to));
const routeTargets = new Set(['hall', ...Object.values(infra.criticalAccess).map(site => site.primary)]);
for (const id of routeTargets) assert(names.has(id), 'critical destination missing: ' + id);
let routePairs = 0;
for (const from of routeTargets)
  for (const to of routeTargets) {
    if (from === to) continue;
    const points = path(from, to);
    assert(points.length > 2 && points.length % 2 === 0, 'missing route ' + from + ' -> ' + to);
    assert.deepEqual(points.slice(-2), centre(to), 'wrong threshold ' + from + ' -> ' + to);
    routePairs++;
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
  destinations: routeTargets.size,
  routePairs,
  primaryRoads: geography.roadHierarchy.primary.length,
  collectors: geography.roadHierarchy.collector.length,
  crossings: geography.crossings.length + geography.verticalCrossings.length,
  systems: infra.citySystems.length,
});
