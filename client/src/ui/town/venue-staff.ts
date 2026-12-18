import {hostRole} from '../../world/layout/briefings';
import {districtStyle,finishes,type Finish} from '../../world/layout/roomStyle';
import {exhibits} from '../../world/layout/venue';
import type {AppearanceParts} from '../../../../shared/appearance';
import {localProfile} from './localVisits';

const uniforms:Record<Finish,AppearanceParts>={
  coast:{topStyle:'polo',accessory:'sunglasses',bottomStyle:'shorts'},
  grove:{topStyle:'jacket',accessory:'cap',hairStyle:'short'},
  theatre:{topStyle:'blouse',accessory:'earrings',hairStyle:'wavy'},
  studio:{topStyle:'hoodie',accessory:'headphones'},
  hearth:{topStyle:'polo',accessory:'none'},
  civic:{topStyle:'shirt_tie',accessory:'glasses'},
  crystal:{topStyle:'sweater',accessory:'beanie',hairStyle:'short'},
  transit:{topStyle:'jacket',accessory:'cap',hairStyle:'side_part'}
};
const names=['Mika','Sol','Nora','Rin','Luna','Mae','Lea','Yara','Noa','Aya','Ari','Tess','Zoe','Liv','Eva','Eli','Ivy'];

export function venueStaff(site:string,slot:number,saved?:string){
  const n=Object.keys(exhibits).indexOf(site);
  const theme=districtStyle(site);
  const [ink,cloth,gold,accent]=finishes[theme];
  const a=localProfile(saved??names[(n*3+slot*5)%names.length],400+n*4+slot);
  a.id='venue-host/'+site+'/'+slot;
  a.roomId='venue/'+site;
  a.role=hostRole(site,slot);
  a.look=(n+slot)%2?'m':'f';
  a.parts=slot===0?{...uniforms[theme],top:cloth,topAccent:gold,bottom:ink,accessoryColor:gold}:
    slot===1?{topStyle:'jacket',top:ink,topAccent:accent,accessory:'headphones',accessoryColor:accent}:
    {topStyle:'shirt_tie',top:'#efdfc3',topAccent:cloth,bottom:ink,accessory:'glasses'};
  return a;
}
