import {FURNITURE,TILE,type FurnitureKind} from '../../art/api';
import type {AreaLayout} from './types';

export type VenueAction='people'|'library'|'tasks'|'reports'|'meeting'|'inbox';
const tools:Partial<Record<FurnitureKind,VenueAction>>={
  bookshelf:'library',filing_cabinet:'library',printer:'inbox',
  desk:'people',desk_back:'people',whiteboard:'tasks',meeting_table:'meeting',reception_desk:'inbox'
};
export function actionAt(area:AreaLayout,x:number,y:number):VenueAction|undefined{
  if(area.id.endsWith('/scene'))return;
  for(const item of area.furniture){
    const action=tools[item.kind];
    if(!action)continue;
    const footprint=FURNITURE[item.kind].footprint;
    const u=x-item.tx*TILE-(item.dx??0),v=y-item.ty*TILE-(item.dy??0);
    if(u<0||u>=footprint.w*TILE||v<0||v>=footprint.h*TILE)continue;
    if(area.id.includes('/job/'))return 'tasks';
    if(item.variant==='venue:gold'||item.variant==='venue:chart')return 'reports';
    if(item.variant==='venue:books')return 'library';
    return action;
  }
  for(const wall of area.wallItems){
    if(wall.kind==='whiteboard'&&Math.abs(x-wall.cx)<=1.5*TILE&&y<wall.baseY&&y>=wall.baseY-2*TILE)return 'tasks';
  }
}
