// Supplement the destination registry with the additional visible parcels.
// Bounds use the same bottom-centre coordinates as harbor.lots.
const load = (name) => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const { residences } = load('residential');
const { groundPitch } = load('../../art/town/projection');
const rect = ({ x, y, w, h }) => [2 * x + w, 2 * (y + h), 2 * w, 2 * h];
const {annexOffset:[dx,dy],annexPitch}=load('expansion');
const west=load('zoo').zooWest;
module.exports = {
  ...load('harbor').lots,
  zooWest: rect({...west,x:west.x+dx,y:dy+west.y*annexPitch,h:west.h*annexPitch}),
  memorial: rect(load('sanctuary').memorial),
  ...Object.fromEntries(residences.map(({ x, y, width, height, district }, i) => [
    district + '-' + i, [2 * x, 2 * y, 2 * width, 2 * height / groundPitch],
  ])),
};
