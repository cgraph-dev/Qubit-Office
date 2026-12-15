import { tr } from '../../../../shared/i18n';
import { tools } from './horticulture';
import type { AgentInfo } from '../../../../shared/types';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ink = '#30253f', white = '#fff6db', coral = '#f44765';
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
  guests: readonly AgentInfo[], mark: (id: string, x: number, y: number) => void, speech: boolean) {
  const { box, oval, stroke } = tools(c);
  const t = seconds % 64;
  function sun(name: string, x: number, y: number, color: string, hair: string, skin: string) {
    const guest = guests.find(a => a.name === name);
    if (!guest) return;
    mark(guest.id, x, y+14);
    c.save();
    c.translate(x,y);
    c.rotate(-0.15);
    box(-11,-17,24,39,'#49253844');
    box(-12,-19,23,39,white);
    for(let i=-17;i<20;i+=6) box(-11,i,21,3,color+'66');
    oval(0,-10,8,8,hair);
    for(const d of [-1,1]) {
      box(d*3-2,4,4,13,skin);
      box(d*6-1,-5,2,10,skin);
    }
    box(-4,-6,9,13,skin);
    box(-5,3,11,4,color);
    oval(0,-11,6,6,skin);
    oval(-1,-15,6,3,hair);
    box(-6,-12,13,2,ink);
    for(const d of [-1,1]) {
      oval(d*3,-11,2,2,ink);
      oval(d*2,-4+Math.sin(seconds*2)*.5,3,2.5,color);
    }
    c.restore();
  }
  function swim(name: string, x: number, y: number, cap: string, panic=false) {
    const guest = guests.find(a=>a.name===name);
    if (!guest) return;
    const wave = Math.sin(seconds*5+guest.seed);
    y += wave * (panic ? 3 : 1);
    mark(guest.id,x,y+9);
    oval(x,y,16,4,'#146e9666');
    for (const d of [-1,1]) {
      const arm = panic ? -14+wave*d*5 : -3+wave*d*3;
      stroke('M'+(x+d*4)+' '+(y-2)+'l'+(d*8)+' '+arm,3,'#e49a68');
      box(x+d*10,y+wave*d,6,2,white);
    }
    oval(x,y-6,7,7,ink);
    oval(x,y-6,6,6,'#ffc397');
    oval(x,y-10,7,4,cap);
    box(x-6,y-8,12,2,ink);
    for(const d of [-1,1]) box(x+3*d-1,y-8,2,1,'#cfffff');
    oval(x,y-3,1.5,panic?2:1,ink);
    box(x-8,y,16,2,'#a5eff2');
  }
  if(site==='beach') {
    sun('Rhea',236,138,coral,'#47243c','#c17b56');
    sun('Alba',320,137,'#3763bb','#d7832d','#ffd1ab');
    swim('Max',95+60*Math.sin(seconds*.23),193,'#fdac32');
    return;
  }
  sun('Luna',84,26,coral,'#673342','#ffbe97');
  sun('Nova',276,26,'#008994','#2b2339','#b77651');
  const rescue = guests.some(a=>a.name==='Rio') && guests.some(a=>a.name==='Skye');
  const incident = guests.some(a=>a.name==='Leo') && rescue;
  const drift = 140 + 84*Math.sin(seconds*.26);
  const alert = rescue && t>=10 && t<27;
  const edge = clamp((t-15)/7)*clamp((27-t)/3);
  const x = alert ? drift*(1-edge)+50*edge : drift;
  const patrol = 325 - 50*Math.cos(seconds*.43);
  const meet = incident ? clamp((t-42)/4)*clamp((52-t)/5) : 0;
  const target = 185+55*Math.cos(seconds*.4);
  const crowd = incident ? clamp((t-39)/4)*clamp((49-t)/4) : 0;
  const jostle = crowd === 1 ? 3*Math.sin(t*17) : 0;
  swim('Rio',x+(target-16-x)*crowd+jostle,148+33*crowd,coral,alert && t<15);
  if (crowd === 1) {
    for(let i=0;i<5;i++) {
      const angle = i*1.257+t;
      box(target-8+9*Math.cos(angle),165+7*Math.sin(angle),3,3,'#ffec89');
    }
  }
  swim('Leo',target,181,'#445bb9');
  const guard = alert ? patrol+(x+20-patrol)*clamp((t-10)/5)*clamp((27-t)/3) : patrol;
  swim('Skye',guard+(target+20-guard)*meet,148+33*meet,'#ffe255');
  if (alert && t>=15) {
    oval(x,148,12,5,white);
    oval(x,148,9,3,coral);
    box(x-5,145,10,4,'#4ba9be');
  }
  if (incident && t>=39 && t<43) oval(target,183,17,4,'#f8dd3855');
  const text = speech && (alert || (incident && t>=39)) && poolBeat(t);
  if (text) {
    c.save();
    c.font='bold 11px system-ui';
    c.textAlign='center';
    const width=c.measureText(text).width+14;
    box(192-width/2,115,width,17,ink);
    c.fillStyle=white;
    c.fillText(text,192,127);
    c.restore();
  }
}
