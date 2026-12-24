import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

export const shopEntry = {
  sill:78, half:cityScale.doorWidth/(2*cityScale.plan),
  height:cityScale.doorHeight/(cityScale.plan*groundPitch), lamp:15,
} as const;
export const shops=[86,264,442,678,856,1034];

// All walking axes are local multiples of the four-unit routing grid.
export const shopPassages = [176,352,560,768,948] as const;
export const deckY = 120;
export const pierX = 684;
export const pierLights = [296,320,344,368] as const;
export const shoreLoops = [[220,0],[900,1120]] as const;
export const shoreY = 272;

export const shades = [18,700].flatMap(u => {
  const sites=[];
  for(let j=0;j<2;j++) for(let i=u===18?2:0;i<8;i++) {
    sites.push({
      x:u+21+46*i+(i>=4?40:0), y:196+j*45+8*Math.sin(i*.94),
      index:u===18?j*6+i-2:12+i*2+j
    });
  }
  return sites;
});

export function tasselOffset(time:number,index:number,side:number){
  return side+Math.sin(time*2.6+index*.8+side*.08)*1.25;
}
