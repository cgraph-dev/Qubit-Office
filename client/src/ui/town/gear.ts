import { familiars, familiar } from './familiars';
import { spellSeconds } from '../../audio/spells';
import { paintSpell, spellSheet } from './spells';
import { tr } from '../../../../shared/i18n';
import { ribbonWhip } from '../../art/town/gesture';
import { h } from '../dom';

const kinds=[tr('Chicote'),tr('Espada'),tr('Cajado'),tr('Pistola de luz'),tr('Orbe')];
const spellNames = () => [
  tr('Choque elétrico'),
  tr('Tremor'),
  tr('Gelo estilhaçado'),
  tr('Círculo de fogo'),
  tr('Corte veloz'),
  tr('Golpe pesado'),
  tr('Corte duplo'),
  tr('Lâmina giratória'),
  tr('Raio celeste'),
  tr('Espinho de pedra'),
  tr('Castigo divino'),
  tr('Meteoro'),
  tr('Explosão de plasma'),
  tr('Erupção de terra'),
  tr('Implosão'),
  tr('Carga explosiva'),
  tr('Nova glacial'),
  tr('Pulso de mana'),
  tr('Explosão sombria'),
  tr('Pilar de luz'),
  tr('Raízes vivas'),
  tr('Plumas de luz'),
  tr('Trovão'),
  tr('Flor vital'),

];
const sets=['Nova','Terra','Luna','Sol'];
const colors=['#62ecff','#74ff9c','#c295ff','#ff9b53'];
export const equipment = [
  {kind:0,name:tr('Chicote de fita'),color:'#ff4895',tier:-1},
  ...kinds.flatMap((name,kind)=>sets.map((set,tier)=>({kind,name:name+' · '+set,color:colors[tier],tier}))),
  ...['Sylva','Aero','Volta','Flora'].map((name,tier)=>({name,kind:5,tier,color:['#81d858','#fff1cf','#66ceff','#ff91bc'][tier]})),
];
export function readGear(value:string|null) {
  try {
    const {index,dyes,pet}=JSON.parse(value??'{}');
    if(Number.isInteger(index)&&index>=0&&index<equipment.length)
      return { pet:Number.isInteger(pet)&&pet>0&&pet<familiars.length?Number(pet):0, index:index as number, dyes:equipment.map((g,i)=>typeof dyes?.[i]==='string'&&/^#[a-f0-9]{6}$/i.test(dyes[i])?dyes[i]:g.color) };
  } catch { /* Invalid local preference. */ }
  return {pet:0,index:0,dyes:equipment.map(item=>item.color)};
}

type C=CanvasRenderingContext2D;
type Point={x:number;y:number};
export function handheld(c:C,index:number,color:string) {
  const {kind,tier}=equipment[index];
  const metal='#879cc1',edge='#fff4c9',ink='#18192d';
  const size=10+Math.max(0,tier);
  c.fillStyle=ink;c.fillRect(-2,-5,4,8);
  c.fillStyle='#be7454';c.fillRect(-1,-4,2,6);
  if(kind===1||kind===2){
    c.fillStyle=metal;c.fillRect(-2,-size-4,4,size);
    c.fillStyle=color;c.fillRect(-1,-size-5,2,size);
    c.fillStyle=edge;c.fillRect(-2,-size-3,1,size-1);
    c.fillRect(-5,-5,10,2);
    if(kind===1){
      c.fillStyle=color;
      if(tier===1)c.fillRect(2,-size-4,2,7);
      if(tier===2)for(let j=0;j<3;j++)c.fillRect(2,-size-3+j*3,2,2);
      if(tier===3)c.fillRect(-3,-size-2,6,6);
      c.fillStyle=edge;c.fillRect(-1,-size-6,2,2);
      c.fillStyle=ink;c.fillRect(-2,-6,4,4);
      c.fillStyle=color;c.fillRect(-1,-5,2,2);
    }
  }
  if(kind===3){
    c.fillStyle=ink;c.fillRect(-3,-size,6,size-3);
    c.fillStyle=metal;c.fillRect(-2,-size,4,size-4);
    c.fillStyle=color;c.fillRect(-2,-size,2,size-5);
    c.fillStyle=edge;c.fillRect(-3,-size,6,2);
    c.fillRect(2,-7,2,4);
    c.fillStyle=ink;c.fillRect(3,-size+2,2,5);
    c.fillStyle=color;c.fillRect(3,-size+2,1,3);
    if(tier===1)c.fillRect(-4,-size,2,7);
    if(tier===2)c.fillRect(-4,-size-2,8,2);
    if(tier===3)c.fillRect(-5,-size+2,2,8);
  }
  if(kind===5){
    c.fillStyle=metal;c.fillRect(-1,-14,2,12);
    c.fillStyle=color;
    for(let i=0;i<3+tier;i++){
      c.save();c.translate(0,-14);c.rotate(i*2*Math.PI/(3+tier));c.fillRect(-2,-7,4,5);c.restore();
    }
    c.fillStyle=edge;c.fillRect(-2,-16,4,4);
  }
  if(kind===0){
    c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.moveTo(0,-4);
    c.bezierCurveTo(-14,-size,10,-size,4,-3);
    c.quadraticCurveTo(2,1,7,3);c.stroke();
    if(tier>=1){c.beginPath();c.arc(-3,-9,3+tier,0,Math.PI*1.6);c.stroke()}
    c.fillStyle=edge;c.fillRect(6,2,2,2);
  }
  if(kind===2||kind===4){
    c.save();c.translate(0,kind===2?-size-4:-10);c.rotate(Math.PI/4);
    c.strokeStyle=color;c.lineWidth=1.5;
    if(kind===4||tier===2){c.beginPath();c.arc(0,0,7+tier*.6,0,Math.PI*1.8);c.stroke()}
    if(tier===1||tier===3){c.fillStyle=edge;c.fillRect(-8,-1,16,2);c.fillRect(-1,-8,2,16)}
    c.fillStyle=ink;c.fillRect(-5,-5,10,10);
    c.fillStyle=color;c.fillRect(-4,-4,8,8);
    c.fillStyle=edge;c.fillRect(-3,-2,3,2);c.restore();
  }
  c.fillStyle=color;c.fillRect(-2,1,4,2);
  c.fillStyle=edge;
  for(let i=0;i<tier+1;i++)c.fillRect(-2+i,-2,1,1);
}

// Local emotes share the existing reach and reaction window. Never modify agents.
export function gearEffect(c:C,index:number,color:string,from:Point,to:Point,pitch:number,age:number,still:boolean){
  if(!index)return ribbonWhip(c,from,to,pitch,age,still,color);
  if(age<0||age>=spellSeconds)return;
  const dir=to.x<from.x?-1:1;
  const x=(to.x-from.x)*dir-7,y=(to.y-from.y)*pitch+3;
  c.save();
  c.translate(from.x+7*dir,from.y-19/pitch);
  c.scale(dir,1/pitch);
  c.save();
  const cast=still ? 0 : Math.max(0,1-age/.38);
  c.rotate(Math.PI/2+Math.atan2(y,x)-cast*1.35);
  handheld(c,index,color);
  c.restore();
  paintSpell(c,index,color,x,y,age,still);
  c.restore();
}

export function gearBag(isDemo:()=>boolean,use:()=>void,quiet:()=>boolean) {
  const key=()=>'qubit-city.gear.v1.'+(isDemo()?'demo':'local');
  const memory=new Map<string,ReturnType<typeof readGear>>();
  function current(){
    const scope=key();
    let state=memory.get(scope);
    if(!state){
      try {state=readGear(localStorage.getItem(scope))} catch {state=readGear(null)}
      memory.set(scope,state);
      spellSheet(state.index);
    }
    return state;
  }
  function selected(){
    const state=current();
    return {pet:state.pet,index:state.index,color:state.dyes[state.index]};
  }
  function button(){
    const open=h('button',{class:'ui-btn gear-open',type:'button',text:'▣ '+tr('Mochila')});
    open.onclick=()=>{
      const state=current(),scope=key();
      const dlg=h('dialog',{class:'town-character gear-bag',attrs:{'aria-label':tr('Mochila')}});
      const spells=spellNames();
      const grid=h('div',{class:'gear-grid'});
      const dye=h('input',{type:'color',attrs:{'aria-label':tr('Cor')}});
      const hex=h('input',{type:'text',attrs:{maxlength:7,pattern:'#[a-fA-F0-9]{6}','aria-label':'HEX'}});
      const status=h('strong');
      // The editor can cover the player's position. Show the real gesture here too.
      const preview=h('canvas',{class:'gear-preview',attrs:{'aria-hidden':'true'}});
      preview.width=180;
      preview.height=144;
      const paint=preview.getContext('2d')!;
      let frame=0;
      function demonstrate(){
        cancelAnimationFrame(frame);
        const start=performance.now();
        const reduced=quiet() || matchMedia('(prefers-reduced-motion: reduce)').matches;
        const draw=(now:number)=>{
          const age=Math.max(0,(now-start)/1000);
          const rest=reduced || age>=(state.index ? spellSeconds : .54);
          paint.clearRect(0,0,preview.width,preview.height);
          gearEffect(paint,state.index,state.dyes[state.index],{x:48,y:118},{x:96,y:115},1,
            rest ? (state.index ? .38 : .21) : age, reduced);
          familiar(paint,state.pet,23,122,age,reduced,age);
          if(!rest) frame=requestAnimationFrame(draw);
        };
        const sheet=spellSheet(state.index);
        if (sheet && !sheet.complete) {
          sheet.onload=()=>{
            sheet.onload=null;
            if(dlg.open && sheet===spellSheet(state.index)) demonstrate();
          };
        }
        draw(start);
      }
      const cards=equipment.map((item,i)=>{
        const icon=h('canvas');icon.width=40;icon.height=32;
        const card=h('button',{type:'button',attrs:{'data-gear':String(i),'aria-label':i ? item.name+' · '+spells[i-1] : item.name}},icon,h('span',{text:item.name}));
        card.onclick=()=>{state.index=i;refresh(true)};
        grid.append(card);
        return {card,icon};
      });
      const pets=h('div',{class:'gear-grid gear-pets'});
      const choices=familiars.map(([name],i)=>{
        const icon=h('canvas');icon.width=40;icon.height=32;
        familiar(icon.getContext('2d')!,i,20,29,0,true);
        const choice=h('button',{type:'button',attrs:{'data-pet':String(i)}},icon,h('span',{text:name||tr('Companheiro padrão')}));
        choice.onclick=()=>{state.pet=i;refresh(true)};
        pets.append(choice);
        return choice;
      });
      function refresh(save:boolean){
        choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===state.pet)));
        demonstrate();
        let temporary=false;
        if(save)try{localStorage.setItem(scope,JSON.stringify(state))}catch{temporary=true}
        status.textContent=(spells[state.index-1] ?? equipment[state.index].name)+(temporary?' · '+tr('Somente nesta sessão'):'');
        hex.value=dye.value=state.dyes[state.index];
        cards.forEach(({card,icon},i)=>{
          card.setAttribute('aria-pressed',String(i===state.index));
          const c=icon.getContext('2d')!;
          c.clearRect(0,0,40,32);c.save();c.translate(15,25);c.rotate(.55);
          handheld(c,i,state.dyes[i]);c.restore();
        });
      }
      dye.oninput=()=>{state.dyes[state.index]=dye.value;refresh(true)};
      hex.oninput=()=>{if(/^#[a-f0-9]{6}$/i.test(hex.value)){state.dyes[state.index]=hex.value;refresh(true)}};
      hex.onblur=()=>refresh(false);
      const close=h('button',{type:'button',class:'ui-btn',text:tr('Fechar')});
      close.onclick=()=>dlg.close();
      const play=h('button',{type:'button',class:'ui-btn ui-btn--primary',text:tr('Usar')});
      play.onclick=()=>{dlg.close();use()};
      dlg.append(h('section',{class:'ui-char'},h('strong',{text:tr('Mochila')},preview),
        h('div',{class:'studio-color'},status,dye,hex),pets,grid,
        h('p',{text:tr('Use Ctrl direito ou clique com o botão direito para agir.')}),
        h('div',{class:'ui-char__actions'},play,close)));
      dlg.onclose=()=>{cancelAnimationFrame(frame);dlg.remove()};
      dlg.onkeydown=e=>e.stopPropagation();
      refresh(false);document.body.append(dlg);dlg.showModal();
    };
    return open;
  }
  return {button,selected};
}
