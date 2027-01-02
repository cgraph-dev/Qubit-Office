import { mountCharacterPanel } from './character-panel';
import {wet,reactionFx} from './wetPixels';
import {weapon} from './arsenal';
import {characterSprite, previewCanvas, type appearanceFromSeed} from '../../art';
import { familiars, familiar, companionMotion, type Facing } from './familiars';
import { phoenix } from './relics';
import { contactTime, spellSeconds } from '../../audio/spells';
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
type Look=ReturnType<typeof appearanceFromSeed>;
type SetChoice={index:number;pet:number;color:string};
const colorCode=/^#[a-f0-9]{6}$/i;
const validItem=(i:number)=>Number.isInteger(i)&&i>=0&&i<equipment.length;
const validPet=(i:number)=>Number.isInteger(i)&&i>=0&&i<familiars.length;
export function readGear(value:string|null) {
  const state={pet:0,index:0,dyes:equipment.map(item=>item.color),slots:Array<SetChoice|null>(4).fill(null)};
  try {
    const {index,dyes,pet,slots}=JSON.parse(value??'{}');
    if(!validItem(index))return state;
    state.index=index;
    if(validPet(pet))state.pet=pet;
    state.dyes=state.dyes.map((fallback,i)=>typeof dyes?.[i]==='string'&&colorCode.test(dyes[i])?dyes[i]:fallback);
    state.slots=state.slots.map((_,i)=>{
      const set=slots?.[i];
      return set && validItem(set.index) && validPet(set.pet) && typeof set.color==='string' && colorCode.test(set.color)
        ? {index:set.index,pet:set.pet,color:set.color} : null;
    });
  } catch { /* Invalid local preference. */ }
  return state;
}
type GearState=ReturnType<typeof readGear>;
export function recallGear(state:GearState,slot:number){
  const set=state.slots[slot];
  if(!set)return false;
  state.index=set.index;
  state.pet=set.pet;
  state.dyes[set.index]=set.color;
  return true;
}

type C=CanvasRenderingContext2D;
type Point={x:number;y:number;onBench?:boolean};
// Only an earned phoenix uses the default slot. False is the original gold
// plumage and undefined is locked. Switching pets never mutates the relic pack.
function drawPet(c:C,id:number,x:number,y:number,time:number,still:boolean,age:number,walking:boolean,left:boolean,plume?:boolean){
  if(id)return familiar(c,id,x,y,time,still,age,walking,left);
  if(plume===undefined)return;
  c.save();
  c.translate(x,y-9);
  if(left)c.scale(-1,1);
  if(!still)reactionFx(c,plume?'lightning':'explosion',-7,4,age,.54,.8);
  phoenix(c,0,0,time,still,plume);
  c.restore();
}

// Renderer supplies an upright canvas at the actor's painted feet.
export function visitorLoadout(){
  const follow=companionMotion();
  return (c:C,item:{index:number;color:string;pet:number},dir:Facing,walking:boolean,time:number,still:boolean,age:number,showHand:boolean,plume?:boolean)=>{
    const pet=follow(item.pet,dir,walking,time,still);
    if(showHand){
      const side=dir==='left'?-1:dir==='right'?1:(item.pet||plume!==undefined)&&pet.left?-1:1;
      const gait=walking&&!still?Math.sin(time*12):0;
      c.save();
      c.translate(side*8,-11+Math.round(gait));
      c.scale(side*.86,.86);
      c.rotate((dir==='up'?.32:.56)+gait*.16);
      handheld(c,item.index,item.color,still?0:time);
      const {kind,tier}=equipment[item.index];
      if(kind===2||kind===4||kind===5){
        const tip=kind===2?-14-tier:kind===4?-10:-14;
        if(!still)wet(c,'sparkle',0,tip,(time+tier*.3)%3.1,.46,.88);
        c.globalAlpha*=still?.7:.65+.3*Math.sin(time*5);
        c.fillStyle='#fffade';
        c.fillRect(-2,tip,5,1);
        c.fillRect(0,tip-2,1,5);
      }
      c.restore();
    }
    drawPet(c,item.pet,pet.x,pet.y,time,still,age,walking,pet.left,plume);
  };
}

export function handheld(c:C,index:number,color:string,time=0) {
  const {kind,tier}=equipment[index];
  weapon(c,kind,tier,color,time);
}

// Paint in upright character coordinates. The hand follows the live sprite
// even when the release point and impact are already fixed in the world.
export function castHand(c:C,index:number,color:string,dx:number,dy:number,age:number,still:boolean){
  if(!index||age<0||age>=spellSeconds)return;
  const side=dx<0?-1:1;
  const {kind}=equipment[index];
  const aim=Math.atan2(dy+3,Math.max(1,Math.abs(dx)-7));
  const wind=still?0:Math.max(0,1-age/contactTime);
  const settle=still?0:Math.min(1,Math.max(0,(age-.42)/.38));
  const recoil=kind===3&&!still?Math.max(0,1-Math.abs(age-contactTime)/.11):0;
  const swing=kind===1?2.1:kind===3?.24:1.15;
  c.save();
  c.translate(side*(7-3*recoil+settle),-17+6*settle);
  c.scale(side*.86,.86);
  c.rotate((Math.PI/2+aim-wind*wind*swing-recoil*.25)*(1-settle)+.56*settle);
  handheld(c,index,color,still?0:age);
  c.restore();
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
  paintSpell(c,index,color,x,y,age,still,to.onBench);
  c.restore();
}

// A bag belongs to a storage scope. HQ may keep it after the map is disposed,
// so it must not capture the outdoor renderer or the editor dialog.
export function gearBag(scope:string) {
  let state:GearState;
  try {state=readGear(localStorage.getItem(scope))} catch {state=readGear(null)}
  spellSheet(state.index);
  function persist(){
    try {localStorage.setItem(scope,JSON.stringify(state));return true}
    catch {return false}
  }
  function selected(){
    return {pet:state.pet,index:state.index,color:state.dyes[state.index]};
  }
  function recall(slot:number){
    if(!recallGear(state,slot))return false;
    spellSheet(state.index);
    persist();
    return true;
  }
  function show(look:Look,quiet:boolean,onChange?:()=>void,plume?:boolean){
      if(document.querySelector('dialog.gear-bag[open]'))return;
      const dlg=h('dialog',{class:'town-character gear-bag',attrs:{'aria-label':tr('Mochila')}});
      const spells=spellNames();
      const petName=(i:number)=>familiars[i][0]||(plume===undefined?tr('Sem companheiro'):plume?tr('Fênix · Pluma azul'):tr('Fênix'));
      const summary=h('span',{class:'gear-summary'});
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
      const wear=visitorLoadout();
      function demonstrate(){
        cancelAnimationFrame(frame);
        const start=performance.now();
        const reduced=quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
        let last=-Infinity;
        const draw=(now:number)=>{
          if(now-last<50){frame=requestAnimationFrame(draw);return}
          last=now;
          const age=Math.max(0,(now-start)/1000);
          const rest=!reduced && age>=(state.index ? spellSeconds : .54);
          paint.clearRect(0,0,preview.width,preview.height);
          const moving=rest&&!reduced&&age<2.6;
          const pose={appearance:look,dir:'right',pose:moving?'walk':'stand',frame:moving?Math.floor(age/.055)%24:0} as const;
          const sprite=characterSprite(pose);
          paint.imageSmoothingEnabled=false;
          paint.save();
          if(rest){
            paint.translate(92,124);
            paint.scale(3,3);
            paint.drawImage(previewCanvas(pose,3),-sprite.ax,-sprite.ay,sprite.canvas.width,sprite.canvas.height);
            wear(paint,selected(),'right',moving,age,reduced,Infinity,true,plume);
          }else{
            paint.drawImage(sprite.canvas,48-sprite.ax,118-sprite.ay);
            const sample=reduced?(state.index?contactTime+.08:.21):age;
            paint.save();paint.translate(48,118);
            castHand(paint,state.index,state.dyes[state.index],48,-3,sample,reduced);
            paint.restore();
            gearEffect(paint,state.index,state.dyes[state.index],{x:48,y:118},{x:96,y:115},1,sample,reduced);
            drawPet(paint,state.pet,23,122,age,reduced,age,false,false,plume);
          }
          paint.restore();
          if(!reduced && dlg.isConnected)frame=requestAnimationFrame(draw);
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
        const icon=h('canvas');icon.width=80;icon.height=64;
        const card=h('button',{type:'button',attrs:{'data-gear':String(i),'aria-label':i ? item.name+' · '+spells[i-1] : item.name}},icon,h('span',{text:item.name}));
        card.onclick=()=>{state.index=i;refresh(true)};
        grid.append(card);
        return {card,icon};
      });
      const filter=h('select',{attrs:{'aria-label':tr('Filtrar itens')}});
      for(const name of [tr('Todos'),...kinds,tr('Varinha')])filter.append(h('option',{text:name}));
      const search=h('input',{type:'search',attrs:{placeholder:tr('Buscar item ou feitiço'),'aria-label':tr('Buscar item ou feitiço')}});
      const empty=h('p',{text:tr('Nenhum item encontrado')});
      const normalize=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
      function filterItems(){
        const query=normalize(search.value);
        let count=0;
        cards.forEach(({card},i)=>{
          card.hidden=(filter.selectedIndex>0&&equipment[i].kind!==filter.selectedIndex-1)||
            !normalize(card.getAttribute('aria-label')!).includes(query);
          if(!card.hidden)count++;
        });
        empty.hidden=!!count;
      }
      filter.onchange=search.oninput=filterItems;
      filterItems();
      const pets=h('div',{class:'gear-grid gear-pets'});
      const choices=familiars.map((_,i)=>{
        const icon=h('canvas');icon.width=80;icon.height=64;
        const ctx=icon.getContext('2d')!;
        ctx.scale(2,2);
        drawPet(ctx,i,20,29,0,true,Infinity,false,false,plume);
        if(!i&&plume===undefined){
          ctx.strokeStyle='#9f98b7';ctx.lineWidth=2;ctx.beginPath();
          ctx.arc(20,16,9,0,2*Math.PI);ctx.moveTo(14,22);ctx.lineTo(26,10);ctx.stroke();
        }
        const choice=h('button',{type:'button',attrs:{'data-pet':String(i)}},icon,h('span',{text:petName(i)}));
        choice.onclick=()=>{state.pet=i;refresh(true)};
        pets.append(choice);
        return choice;
      });
      const slots=h('div',{class:'gear-sets'});
      const sets=state.slots.map((_,i)=>{
        const load=h('button',{type:'button',attrs:{'data-load':String(i)}});
        const save=h('button',{type:'button',text:tr('Salvar'),attrs:{'data-save':String(i),'aria-label':tr('Salvar conjunto {0}',[i+1])}});
        load.onclick=()=>{if(recallGear(state,i))refresh(true)};
        save.onclick=()=>{state.slots[i]=selected();refresh(true)};
        slots.append(h('div',{},load,save));
        return load;
      });
      function refresh(save:boolean){
        sets.forEach((btn,i)=>{
          const set=state.slots[i];
          btn.disabled=!set;
          btn.textContent=(i+1)+' · '+(set?equipment[set.index].name:'—');
          btn.title=set?petName(set.pet)+' · '+set.color:'';
          btn.style.borderLeftColor=set?.color??'';
          btn.setAttribute('aria-pressed',String(!!set&&set.index===state.index&&set.pet===state.pet&&set.color===state.dyes[state.index]));
        });
        choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===state.pet)));
        summary.textContent=equipment[state.index].name+'  /  '+petName(state.pet);
        demonstrate();
        const temporary=save&&!persist();
        if(save)onChange?.();
        status.textContent=(spells[state.index-1] ?? equipment[state.index].name)+(temporary?' · '+tr('Somente nesta sessão'):'');
        hex.value=dye.value=state.dyes[state.index];
        cards.forEach(({card,icon},i)=>{
          card.setAttribute('aria-pressed',String(i===state.index));
          const c=icon.getContext('2d')!;
          if(icon.dataset.dye===state.dyes[i])return;
          icon.dataset.dye=state.dyes[i];
          c.clearRect(0,0,80,64);c.save();c.scale(2,2);
          c.translate(15,23);c.rotate(.58);
          if(equipment[i].kind!==2)c.scale(1.12,1.12);
          handheld(c,i,state.dyes[i]);c.restore();
        });
      }
      dye.oninput=()=>{state.dyes[state.index]=dye.value;refresh(true)};
      hex.oninput=()=>{if(/^#[a-f0-9]{6}$/i.test(hex.value)){state.dyes[state.index]=hex.value;refresh(true)}};
      hex.onblur=()=>refresh(false);
      const close=h('button',{type:'button',class:'ui-btn ui-btn--primary',text:tr('Fechar')});
      close.onclick=()=>dlg.close();
      const kit=h('section',{class:'gear-kit'},
        h('div',{class:'gear-head'},preview,h('div',{},summary,
          h('div',{class:'studio-color'},status,dye,hex))),
        h('div',{class:'gear-shortcuts'},slots,h('p',{text:tr('B abre a mochila. Use 1–4 para equipar um conjunto.')})));
      const items=h('section',{class:'gear-items'},h('h3',{text:tr('Equipamento')}),
        h('div',{class:'gear-filter'},filter,search),empty,grid);
      const companions=h('section',{class:'gear-companions'},h('h3',{text:tr('Companheiros')}),pets);
      const jump=h('nav',{class:'gear-jump'});
      for(const [label,target] of [[tr('Mochila'),kit],[tr('Equipamento'),items],[tr('Companheiros'),companions]] as const){
        const button=h('button',{class:'ui-btn',type:'button',text:label});
        button.onclick=()=>target.scrollIntoView({block:'start'});
        jump.append(button);
      }
      dlg.append(h('section',{class:'ui-char'},jump,kit,h('div',{class:'gear-scroll'},items,companions),
        h('div',{class:'ui-char__actions'},h('p',{text:tr('Clique com o botão direito para usar o item equipado.')}),close)));
      dlg.onclose=()=>{cancelAnimationFrame(frame);dlg.remove()};
      dlg.onkeydown=e=>e.stopPropagation();
      mountCharacterPanel(dlg,tr('Mochila'));refresh(false);dlg.showModal();
  }
  return {show,selected,recall};
}

export function gearButton(show:()=>void){
  const open=h('button',{class:'ui-btn gear-open',type:'button',text:'▣ '+tr('Mochila')+' · B'});
  open.onclick=show;
  return open;
}
