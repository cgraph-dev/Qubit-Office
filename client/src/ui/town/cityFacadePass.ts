import { roofFixture } from './blockDepth';
import { tools } from '../../world/render/drawingTools';

// Common exterior art pass. Every authored facade gets the same HQ-derived
// volume language while retaining its own palette and silhouette.
const palette: Record<string,[string,string,string]> = {
  civic:['#17365c','#7dd9e7','#f2ca78'],
  glass:['#122a4b','#8fe9f0','#ffd680'],
  warm:['#3b2134','#ff9b72','#ffd18a'],
  service:['#263348','#9db8c8','#f4c66e'],
};
function family(id:string){
  if(['hall','hospital','police','hotel','school','station','tower','tech','exchange','brokerage'].includes(id))return 'civic';
  if(['fire','depot','base','airport','prison','port'].includes(id))return 'service';
  if(['cinema','theatre','arcade','cabaret','alley','restaurant','market','cafe','redstreet','vice'].includes(id))return 'warm';
  return 'glass';
}

export function cityFacadePass(c:CanvasRenderingContext2D,id:string,w:number,h:number,rise:number,time:number,night:number){
  if(['cave','dungeon','zoo'].includes(id))return;
  const [ink,glass,trim]=palette[family(id)];
  c.save();
  c.scale(2,2);
  c.translate(-w/2,-h);
  // The shared pass may add a crown, but never paint beyond this facade's
  // own silhouette. This prevents detached rooftop marks between lots.
  c.beginPath(); c.rect(-w*.5,-h,w,h); c.clip();
  const roof=-h+2;
  const {box}=tools(c);
  // Projected roof cap and a dark return give every facade a readable depth edge.
  c.fillStyle=ink+'e8'; c.fillRect(-w*.47,roof,w*.94,2.1);
  c.fillStyle=trim+'cc'; c.fillRect(-w*.43,roof+.35,w*.86,.55);
  c.fillStyle='#0d1729b8'; c.fillRect(w*.43,roof+1,w*.045,h*.76);
  for(let i=0;i<5;i++){
    const x=-w*.39+i*w*.195;
    c.fillStyle=glass+'65'; c.fillRect(x,roof+1.1,.7,Math.max(3,h*.045));
  }
  // Roof machinery is small, aligned to the cap, and varied by building role.
  const count=id==='airport'||id==='depot'||id==='base'?3:id==='hotel'||id==='tower'?2:1;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*Math.min(18,w*.16);
    const fw=Math.max(4,Math.min(12,w*.09));
    const fh=Math.max(2,Math.min(6,h*.045));
    c.fillStyle='#101b31'; c.fillRect(x-fw/2,roof-fh,fw,fh);
    c.fillStyle=glass+'aa'; c.fillRect(x-fw*.35,roof-fh+.6,fw*.7,.7);
    c.fillStyle=trim; c.fillRect(x-fw*.42,roof-fh,fw*.84,.45);
  }
  // Animated warm roof markers and a restrained glass reflection sweep.
  const pulse=.55+.45*Math.sin(time*2.2+w*.03);
  c.fillStyle=trim; c.globalAlpha=night*(.55+.35*pulse);
  c.fillRect(-w*.3,roof-2.4,1.3,1.3); c.fillRect(w*.29,roof-2.4,1.3,1.3);
  c.globalAlpha=.16+.08*pulse;
  c.fillStyle='#d9ffff';
  const sweep=((time*.12+w)%1)*w*1.35-w*.65;
  c.save(); c.beginPath(); c.rect(-w*.43,-h*.78,w*.86,h*.56); c.clip();
  c.transform(1,0,-.18,1,sweep,0); c.fillRect(0,-h*.78,w*.06,h*.56); c.restore();
  c.restore();
}

// Normalized 100x100 facade pass used while each building is still in its
// authored coordinate system. Unlike the world pass, this cannot drift into
// neighbouring lots.
export function hqFacadeDetails(c:CanvasRenderingContext2D,id:string){
  const [ink,glass,trim]=palette[family(id)];
  c.save();
  c.beginPath(); c.rect(0,0,100,100); c.clip();
  c.fillStyle=ink+'d9'; c.fillRect(3,3,94,2);
  c.fillStyle=trim+'b8'; c.fillRect(7,4,86,.7);
  c.fillStyle='#0c1529a8'; c.fillRect(93,7,3,87);
  const vents=['airport','depot','base','hospital','police'].includes(id)?3:2;
  for(let i=0;i<vents;i++){
    const x=38+(i-(vents-1)/2)*10;
    c.fillStyle='#101b31'; c.fillRect(x,1,7,4);
    c.fillStyle=glass+'bb'; c.fillRect(x+1,2,5,.65);
    c.fillStyle=trim; c.fillRect(x+.6,1,5.8,.45);
  }
  c.globalAlpha=.2; c.fillStyle='#d9ffff';
  c.beginPath(); c.moveTo(12,24); c.lineTo(17,24); c.lineTo(77,83); c.lineTo(72,83); c.closePath(); c.fill();
  c.restore();
}
