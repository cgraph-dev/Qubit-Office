import { silhouette } from '../../art/town/silhouette';

type C=CanvasRenderingContext2D;
type Species='swallow'|'gull'|'eagle';

// Local +X follows the velocity. The wrist folds a fraction of a beat
// after the shoulder, and banking shortens only the far wing.
export function flightArt(c:C,species:Species,beat:number,lag:number,bank:number,night:number){
  const eagle=species==='eagle', swift=species==='swallow';
  const ink='#20283f';
  const mantle=night>.7?'#646584':eagle?'#935634':swift?'#31577c':'#afc9df';
  const tip=eagle?'#493035':swift?'#172f53':'#354865';
  const body=eagle?'#79442d':swift?'#26456a':'#fff9e8';
  const light=night>.7?'#c2c9e6':'#fff4d8';
  c.save();
  c.translate(0,-.55*beat);
  silhouette(c,swift?'M-3 -1L-14 -4L-8 0L-14 4L-3 1Z':'M-3 -1L-10 -3Q-12 0 -10 3L-3 1Z',eagle?light:tip,ink);
  for(const d of [-1,1]){
    c.save();
    c.scale(1,d*(1+d*bank*.14)*(.86+.14*beat));
    c.rotate(-.16*beat);
    silhouette(c,'M3 -1Q6 2 4 9L-3 10Q-6 7 -5 1Z',mantle,ink);
    c.save();
    c.translate(1,8);
    c.rotate(.23*lag);
    c.scale(1,1+.18*lag);
    silhouette(c,eagle?'M3 -1Q5 6 1 11L-6 10L-5 0Z':'M3 -1Q3 4 -8 12Q-5 7 -5 0Z',tip,ink);
    silhouette(c,'M2 -1Q2 3 -3 6L-5 0Z',mantle);
    for(let i=0;i<5;i++){
      const u=eagle?2-i*1.65:1-i*1.32;
      const v=eagle?11+Math.sin(i*.8)*1.5:6+i*1.45;
      c.beginPath();c.moveTo(u,2);c.quadraticCurveTo(u,6,u-(eagle?1:3.2),v);
      c.lineWidth=eagle?1.45:.95;c.strokeStyle=tip;c.stroke();
      c.fillStyle=eagle?'#aa7344':swift?'#759abd':light;
      c.fillRect(u-1,3+i*.55,.6,1.5);
    }
    c.restore();
    silhouette(c,'M3 1Q4 6 2 9L1 8Q3 5 2 2Z',eagle?'#df9f56':'#d7f0ff');
    silhouette(c,'M-4 3L-2 7L-3 6L-2 9Q-5 7 -4 3Z',tip);
    c.restore();
  }
  silhouette(c,'M-8 0Q-1 -5 5 -2Q9 -1 5 2Q-1 5 -8 0Z',body,ink);
  silhouette(c,'M-6 0Q0 -3 4 -1L2 0Z',mantle);
  silhouette(c,'M3 -2Q8 -4 9 0Q8 3 3 2L4 0Z',swift?'#263c59':light,ink);
  silhouette(c,'M8 -1L11 0L8 1Z',swift?'#e07742':'#ffb239');
  if(swift)silhouette(c,'M4 1Q6 3 8 1L6 0Z','#f7834f');
  c.fillStyle=ink;c.fillRect(6,-1.4,1.1,1.1);
  c.restore();
}
