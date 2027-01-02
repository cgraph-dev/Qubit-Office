import {paintRoomActor} from './roomImpact';
import {conversations} from './conversation';
import { lounger, swimmer } from './summer';
import { tr } from '../../../../shared/i18n';
import { tools } from '../../world/render/drawingTools';
import type { AgentInfo } from '../../../../shared/types';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const white = '#fff6db', coral = '#f44765';
export function poolBeat(seconds: number) {
  const age = seconds % 64;
  if (age >= 10 && age < 15) return tr('Socorro! Chame o salva-vidas!');
  if (age >= 15 && age < 22) return tr('Segure a boia. Estou aqui!');
  if (age >= 22 && age < 27) return tr('A salvo na borda.');
  if (age >= 39 && age < 43) return tr('Ele fez xixi na piscina!');
  if (age >= 43 && age < 48) return tr('Parem! Nada de brigas.');
  if (age >= 48 && age < 54) return tr('Usem o banheiro. Avisem a equipe.');
  return '';
}

// Adults in summer outfits. Keep roles fixed when another guest gets hired.
export function aquatics(c: CanvasRenderingContext2D, site: string, seconds: number,
  guests: readonly AgentInfo[], mark: (id: string, x: number, y: number) => void, speech: boolean, size:readonly [number,number]=[1,1], exterior=false) {
  const { box, oval } = tools(c);
  const t = seconds % 64;
  function sun(name: string, x: number, y: number, color: string, hair: string, skin: string) {
    const guest = guests.find(a => a.name === name);
    if (!guest) return;
    mark(guest.id,x,y+14*size[1]);
    c.save();c.translate(x,y);c.scale(...size);
    paintRoomActor(c,guest.id,0,14,true,()=>lounger(c, 0, 0, seconds + guest.seed, color, hair, skin, name === 'Alba' || name === 'Nova'),21);
    c.restore();
  }
  function swim(name: string, x: number, y: number, cap: string, panic=false) {
    const guest = guests.find(a=>a.name===name);
    if (!guest) return;
    const wave = Math.sin(seconds*5+guest.seed);
    y += wave * (panic ? 3 : 1);
    mark(guest.id,x,y+9*size[1]);
    c.save();
    c.translate(x, y);
    c.scale(...size);
    paintRoomActor(c,guest.id,0,9,true,()=>swimmer(c, 0, 0, seconds*5+guest.seed, cap, panic),21);
    c.restore();
  }
  if(site==='beach') {
    sun('Rhea',236,138,coral,'#47243c','#c17b56');
    sun('Alba',320,137,'#3763bb','#d7832d','#ffd1ab');
    swim('Max',95+60*Math.sin(seconds*.23),193,'#fdac32');
    return;
  }
  sun('Luna',exterior ? 24 : 84,26,coral,'#673342','#ffbe97');
  sun('Nova',exterior ? 360 : 276,26,'#008994','#2b2339','#b77651');
  const rescue = guests.some(a=>a.name==='Rio') && guests.some(a=>a.name==='Skye');
  const incident = guests.some(a=>a.name==='Leo') && rescue;
  const drift = 140 + 84*Math.sin(seconds*.26);
  const alert = rescue && t>=10 && t<27;
  const edge = clamp((t-15)/7)*clamp((27-t)/3);
  const x = alert ? drift*(1-edge)+50*edge : drift;
  const patrol = exterior ? 292 - 40*Math.cos(seconds*.43) : 325 - 50*Math.cos(seconds*.43);
  const meet = incident ? clamp((t-42)/4)*clamp((52-t)/5) : 0;
  const target = 185+55*Math.cos(seconds*.4);
  const crowd = incident ? clamp((t-39)/4)*clamp((49-t)/4) : 0;
  const jostle = crowd === 1 ? 3*Math.sin(t*17) : 0;
  // A lane rope separates the bystander from the rescue pair. Let
  // swimmers approach it from their own side, keeping room for both arms.
  const rio=x+(target-(exterior?24:16)-x)*crowd+jostle;
  swim('Rio',rio,148+(exterior?4:33)*crowd,coral,alert && t<15);
  if (crowd === 1) {
    for(let i=0;i<5;i++) {
      const angle = i*1.257+t;
      box(target-8+9*Math.cos(angle),165+7*Math.sin(angle),3,3,'#ffec89');
    }
  }
  swim('Leo',target,181,'#445bb9');
  const guard = alert ? patrol+(x+(exterior?36:20)-patrol)*clamp((t-10)/5)*clamp((27-t)/3) : patrol;
  const approach=guard+(target+20-guard)*meet;
  const guardX=exterior?Math.max(rio+36,approach):approach;
  swim('Skye',guardX,148+(exterior?4:33)*meet,'#ffe255');
  if (alert && t>=15) {
    oval(x,148,12,5,white);
    oval(x,148,9,3,coral);
    box(x-5,145,10,4,'#4ba9be');
  }
  if (incident && t>=39 && t<43) oval(target,183,17,4,'#f8dd3855');
  const text = speech && (alert || (incident && t>=39)) && poolBeat(t);
  if (text) {
    const chat=conversations(c,1,0,0,384,224,true);
    const speaker=t<15?x:t>=39&&t<43?target:guardX;
    chat.add(text,speaker,t>=39?151:117,true,true);
    chat.paint();
  }
}
