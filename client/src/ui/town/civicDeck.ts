import { flightDeck, padGeometry } from './blockDepth';
import { tools } from '../../world/render/drawingTools';
import { soffit } from '../../art/town/facadeLights';
import { cutPane, registerFacadeOccluder } from './windows';
import { roofPlane, returnWall, streetJoin } from './blockDepth';

// Undo percentage scaling before projecting the deck. The landing target
// and watchtowers keep their original normalized screen anchors.
export function civicDeck(c:CanvasRenderingContext2D,w:number,h:number,medical:boolean){
  const u=w/100,v=h/100;
  const {box}=tools(c);
  const ink='#15233f', trim=medical?'#fff1c8':'#c6af8d', frame=medical?'#285582':'#384461';
  c.save();
  c.scale(1/u,1/v);
  const eave=(medical?30:21)*v;
  const join=streetJoin(3*u,96*u,100*u,eave,96*v);
  returnWall(c,96*u,eave,96*v,join.run,join.lift,trim,16*v);
  box(3*u,10*v,93*u,eave-10*v,ink);
  const rear=streetJoin(5*u,93*u,99*u,10*v,eave);
  returnWall(c,93*u,10*v,eave,rear.run,rear.lift,trim,10*v);
  roofPlane(c,5*u,10*v,rear,frame,trim,true);
  // A glazed ward behind the flight deck, or the prison observation walk.
  const bays=medical?16:12;
  const pitch=88*u/bays;
  for(let i=0;i<bays;i++){
    const x=5*u+i*pitch;
    box(x,10*v,pitch-.45,eave-10*v,frame);
    cutPane(c,x+.6,11*v,pitch-1.6,(medical?11:6)*v,i%5===1,true);
    box(x,13*v,pitch-.45,.65,ink);
    box(x+.25,10*v,.48,eave-10*v,trim);
    if(!medical)box(x+pitch/2,11*v,.7,6*v,ink);
  }
  roofPlane(c,3*u,eave,join,frame,trim);
  box(3*u,eave,93*u,2,ink);
  box(3*u,eave,93*u,.7,trim);
  soffit(c,4*u,eave,91*u);
  if(medical){
    const pad = padGeometry(56*u,15*v,36*u);
    flightDeck(c,56*u,15*v,36*u,26*v,trim);
    // Keep the live ward glazing behind the dedicated landing platform.
    registerFacadeOccluder(c,pad.left,pad.front-pad.join.lift,pad.join.face+pad.join.run,26*v-pad.front+pad.join.lift);
  }
  c.restore();
}
