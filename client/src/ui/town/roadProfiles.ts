import { grid } from '../../art/town/worldStyle';

function profile(lanes:number, lane:number, sidewalk:number, radius:number) {
  const width=lanes*lane;
  return {lanes,lane,width,sidewalk,radius,curb:grid.curb,
    walkEnvelope:width+2*(sidewalk+grid.curb), crossing:grid.crossing};
}

// Plan units. Service tracks are single-file. The airport loop has two
// separately surveyed traces, each one lane wide.
export const roadspec = {
  local:profile(2,16,26,18), residential:profile(2,16,26,22),
  commercial:profile(2,16,26,24), avenue:profile(2,16,26,28),
  boulevard:profile(2,20,24,38), industrial:profile(1,14,10,16),
  waterfront:profile(1,16,8,22), access:profile(1,12,8,12),
  shuttle:profile(1,16,12,22), median:profile(2,10,0,22),
  pedestrian:profile(0,0,14.5,0),
};
export const markings = {
  primary: { color:'#ffce82', width:1.25, length:9, gap:5 },
  collector: { color:'#fff0cc', width:1.1, length:7, gap:5 },
  local: { color:'#fff0cc', width:1.1, length:7, gap:5 },
  service: { color:'#ffe9b7', width:.9, length:6, gap:5 },
};
