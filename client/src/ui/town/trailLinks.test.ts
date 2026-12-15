import { it, expect } from 'vitest';
import { lots, directions, walking } from './harbor';
import { links, linkPaths } from './trailLinks';

it('connects each idle circuit and the civic core to its return gate on foot', () => {
  const paths = linkPaths(lots,directions);
  expect(paths.map(p=>p.from)).toEqual(links.map(([site])=>site));
  for (const {from,to,path} of paths) {
    expect(path.slice(-2)).toEqual(lots[to].slice(0,2));
    for (let i=0;i<path.length;i+=2)
      expect(walking.walkable(path[i]/8,path[i+1]/8),from).toBe(true);
  }
  for (const site of ['cafe','square','court']) {
    const [x,y] = lots[site], [u,v] = lots.tower;
    expect(directions(x,y,u,v).slice(-2)).toEqual([u,v]);
    expect(directions(u,v,x,y).slice(-2)).toEqual([x,y]);
  }
  expect(linkPaths(lots,()=>[])).toEqual([]);
});
