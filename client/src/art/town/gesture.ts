import { SEAT_DROP } from '../character/render';
import { pixelClip } from './pixel';
import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';

// Keep reaction text local to the game. Never send it to an agent session.
const retorts = () => [
  tr("Porra, meu braço!"),
  tr("Que merda foi essa?"),
  tr("Vai se ferrar!"),
  tr("Caralho, outra vez?"),
  tr("Ei, seu babaca!"),
  tr("Essa vai deixar marca."),
  tr("Minha coluna!"),
  tr("Me dá um segundo…"),
  tr("Que susto, porra!"),
  tr("Tô vendo estrelas."),
  tr("Tira isso da minha cara!"),
  tr("Perdi meus óculos?"),
  tr("Vou chamar o RH."),
  tr("Olha onde mira!"),
  tr("Quase engoli a língua!"),
  tr("Nem no meu intervalo?"),
  tr("Meu café, droga!"),
  tr("Isso é assédio!"),
  tr("Minha orelha tá zunindo."),
  tr("Ai, meu joelho!"),
  tr("Não encosta em mim!"),
  tr("Que porcaria!"),
  tr("Cadê o médico?"),
  tr("Você viu isso?!"),
  tr("Vou ficar aqui no chão."),
  tr("Minha camisa nova!"),
  tr("Isso foi de propósito!"),
  tr("Chega dessa merda!"),
  tr("Fica longe de mim!"),
  tr("Eu tava quieto aqui!"),
];

export function impactPose(age:number,turn:number,seated:boolean){
  if(age<0 || age>=1.12)return;
  const kick=Math.sin(Math.PI*Math.min(1,age/.32));
  const drop=Math.min(1,age/.23,Math.max(0,(1.02-age)/.36));
  const fall=drop*drop*(3-2*drop);
  if(seated)return {angle:.16*kick,lift:0};
  switch(turn%4){
    case 0:return {angle:1.47*fall,lift:3*kick};
    case 1:return {angle:.32*kick,lift:8*kick};
    case 2:return {angle:-.25*kick,lift:-5*fall};
    default:return {angle:.36*Math.sin(age*19)*(1-age/1.12),lift:4*kick};
  }
}

export function paintHit(c:CanvasRenderingContext2D,x:number,y:number,fromX:number,
  age:number,turn:number,seated:boolean,draw:()=>void){
  const pose=impactPose(age,turn,seated);
  if(!pose)return draw();
  c.save();
  c.translate(x,y-pose.lift);
  c.rotate((x<fromX?-1:1)*pose.angle);
  c.translate(-x,-y);
  draw();
  c.restore();
}

export function reaction(info: Pick<AgentInfo,'status'|'recent'>|undefined, turn:number) {
  const working = info?.status === 'working' || info?.status === 'shell';
  const finished = info?.status === 'done' || (info?.status === 'idle' && info.recent.some(e=>e.kind === 'done'));
  const replies = [...retorts(), tr('Ai! Fala comigo!'),tr('Ei! Sem isso!'),tr('Poxa, doeu!'),tr('Eu ouvi, tá?'),tr('Desculpa, preciso respirar.')];
  return {call:working || finished ? tr('Mais rápido!') : '', reply:finished && turn%6===5 ? tr('Já terminei. Dá licença!') : replies[turn%replies.length]};
}

export type StreetFeet = { x: number; y: number; onBench?: boolean; overhead?:boolean };
type Feet = StreetFeet;
export function nearbyTarget(
  origin: Feet,
  feet: Map<string, Feet>,
  click: Feet,
  pitch: number,
  idle: (id: string) => boolean,
) {
  let nearest = Infinity,
    chosen: string | undefined;
  for (const [id, p] of feet) {
    const drop=p.onBench ? SEAT_DROP : 0;
    const dx = click.x - p.x;
    const dy = (p.y - click.y) * pitch;
    if (
      Math.abs(dx) > (p.overhead?7:11) ||
      dy < (p.overhead?-6:0) ||
      dy > (p.overhead?8:30-drop) ||
      Math.hypot(p.x - origin.x, p.y - origin.y) > 48 ||
      !idle(id)
    )
      continue;
    const dist = Math.hypot(dx, dy - (p.overhead?1:15-drop));
    if (dist < nearest) {
      nearest = dist;
      chosen = id;
    }
  }
  return chosen;
}

// One local emote. No messages, movement commands, damage or simulation events.
export function ribbonWhip(
  c: CanvasRenderingContext2D,
  from: Feet,
  to: Feet,
  pitch: number,
  age: number,
  quiet: boolean,
  color = '#ff4895',
  strike = true,
) {
  if (age < 0 || age >= 0.54) return;
  c.save();
  c.translate(from.x, from.y);
  c.scale(1, 1 / pitch);
  const x = to.x - from.x,
    y = (to.y - from.y) * pitch - 16;
  const dir = x < 0 ? -1 : 1;
  const f = Math.min(1, Math.max(0,(age - .055) / .125));
  const retract = Math.max(0, (age-.22)/.14);
  const end = quiet ? 1 : Math.sin(f * Math.PI * 0.5) * (1-retract*retract);
  const bend = 1-f+retract;
  c.globalAlpha = quiet ? 1 : Math.min(1, (0.54 - age) * 5);
  if (!quiet && age < 0.36) {
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    c.moveTo(dir * 7, -19);
    c.bezierCurveTo(
      dir * (x*dir*.32 - 18*bend),
      -19+(y+19)*.32-32*bend,
      dir * (8 + Math.abs(x) * 0.68),
      y - 34 * bend,
      x * end,
      y * end - 21 * (1 - end),
    );
    for (const [w, col] of [
      [4, '#291939'],
      [2.2, color],
      [1, '#ffefa9'],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    }
  }
  if (strike && (age > 0.18 || quiet)) {
    c.translate(x, y);
    if (!quiet) {
      const t = age-.18;
      pixelClip(c,'strike',0,0,t,.68);
      c.save();
      const f=Math.min(1,t/.36);
      c.globalAlpha *= (1-f)*(1-f);
      c.lineWidth=2.2-1.6*f;
      c.strokeStyle='#ffebae';
      c.beginPath();c.arc(0,0,3+24*(1-(1-f)**3),0,2*Math.PI);c.stroke();
      c.restore();
      for (let i=0;i<13;i++) {
        const a = i*2.4, speed = 34+13*(i%5);
        c.fillStyle=['#ffd05b','#fff5dc','#f75a93'][i%3];
        const vx=Math.cos(a)*speed,vy=Math.sin(a)*speed-18;
        c.save();
        c.translate(vx*t,vy*t+105*t*t);
        c.rotate(Math.atan2(vy+210*t,vx));
        c.globalAlpha*=1-f*f;
        c.fillRect(-6*(1-f),-1,2+6*(1-f),2-f);
        c.restore();
      }
    }
    const k = quiet ? 1 : 1 - (age - 0.18) / 0.36;
    for (let i = 0; i < 7; i++) {
      c.rotate((Math.PI * 2) / 7);
      c.fillStyle = i % 2 ? '#ffcd42' : '#fffbe7';
      c.beginPath();
      c.moveTo(9, -1.7);
      c.lineTo(12 + k * 7, 0);
      c.lineTo(9, 1.7);
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}

// Empty space still gets a swing, but the ribbon cannot stretch across the city.
export function swingPoint(origin:Feet,click:Feet,pitch:number){
  const dx=click.x-origin.x,dy=(click.y-origin.y)*pitch+16;
  const length=Math.hypot(dx,dy);
  const reach=Math.min(1,48/Math.max(1,length));
  return {x:origin.x+(length<1?32:dx*reach),y:origin.y+dy*reach/pitch};
}
export function tears(c:CanvasRenderingContext2D,p:Feet,pitch:number,age:number){
  c.save();
  c.translate(p.x,p.y);c.scale(1,1/pitch);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const u=(age*1.65+i/3+(side+1)*.07)%1;
      c.globalAlpha=Math.min(1,(1-u)*3);
      c.fillStyle='#56cfff';c.strokeStyle='#21396d';c.lineWidth=.8;
      c.beginPath();
      c.ellipse(side*(4+12*u),-21-19*u+34*u*u,1.45,2.4,-side*(1-u)*1.5,0,Math.PI*2);
      c.fill();c.stroke();
    }
  }
  c.restore();
}

export function facadeFlash(c:CanvasRenderingContext2D,p:Feet,pitch:number,age:number){
  const u=(age-.18)/.32;
  if(u<0||u>=1)return;
  c.save();
  c.translate(p.x,p.y-16/pitch);
  c.scale(1,1/pitch);
  c.globalAlpha=1-u;
  c.strokeStyle='#ffda65';
  c.lineWidth=2*(1-u);
  c.beginPath();c.arc(0,0,6+22*Math.sqrt(u),0,2*Math.PI);c.stroke();
  for(let i=0;i<10;i++){
    c.rotate(Math.PI/5);
    c.fillStyle=i%2?'#fffbd1':'#ff699d';
    c.fillRect(6+u*(i%2?34:24),-1,8*(1-u),2);
  }
  c.restore();
}
