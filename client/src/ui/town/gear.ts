import { tr } from '../../../../shared/i18n';
import { ribbonWhip } from '../../art/town/gesture';
import { h } from '../dom';

const kinds=[tr('Chicote'),tr('Espada'),tr('Cajado'),tr('Pistola de luz'),tr('Orbe')];
const sets=['Nova','Terra','Luna','Sol'];
const colors=['#62ecff','#74ff9c','#c295ff','#ff9b53'];
export const equipment = [
  {kind:0,name:tr('Chicote de fita'),color:'#ff4895',tier:-1},
  ...kinds.flatMap((name,kind)=>sets.map((set,tier)=>({kind,name:name+' · '+set,color:colors[tier],tier}))),
];
export function readGear(value:string|null) {
  try {
    const {index,dyes}=JSON.parse(value??'{}');
    if(Number.isInteger(index)&&index>=0&&index<equipment.length)
      return { index:index as number, dyes:equipment.map((g,i)=>typeof dyes?.[i]==='string'&&/^#[a-f0-9]{6}$/i.test(dyes[i])?dyes[i]:g.color) };
  } catch { /* Invalid local preference. */ }
  return {index:0,dyes:equipment.map(item=>item.color)};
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
  if(age<0||age>=.54)return;
  if(!index)return ribbonWhip(c,from,to,pitch,age,still,color);
  const {kind,tier}=equipment[index];
  const t=still ? .45 : age/.54,dir=to.x<from.x?-1:1;
  const x=(to.x-from.x)*dir-7,y=(to.y-from.y)*pitch+3;
  const reach=Math.hypot(x,y),pulse=Math.sin(t*Math.PI);
  c.save();c.translate(from.x+7*dir,from.y-19/pitch);c.scale(dir,1/pitch);
  c.rotate(Math.atan2(y,x));c.globalAlpha=Math.min(1,pulse*3);
  c.lineCap='round';c.lineJoin='round';
  const arc=(t-.45)*3.2;
  c.save();c.rotate(Math.PI/2+(kind===1?arc:kind===3?-.24*pulse:.32-1.1*pulse));
  handheld(c,index,color);c.restore();
  c.beginPath();
  if(kind===0){
    const len=reach*Math.min(1,pulse*1.35);
    for(let i=0;i<=24;i++){
      const u=i/24;
      const shape=[Math.sin(10*u-9*t),Math.sin(19*u+7*t),Math.cos(6*u+10*t)*1.6,Math.sin(32*u-16*t)*.65][tier];
      c.lineTo(u*len,Math.sin(u*Math.PI)*shape*9*pulse);
    }
  } else if(kind===1){
    c.arc(0,0,Math.max(18,reach),arc-1.1,arc+.12);
  } else if(kind===3){
    const end=reach*Math.min(1,t*3);
    c.moveTo(Math.max(0,end-14-3*tier),0);c.lineTo(end,0);
  } else {
    const center=reach*Math.min(1,t*2);
    c.arc(center,0,3+pulse*(kind===2?6:11),0,Math.PI*2);
  }
  c.strokeStyle=color;c.lineWidth=kind===1?5:3;c.stroke();
  c.strokeStyle='#fff9de';c.lineWidth=1;c.stroke();
  if(!still)for(let i=0;i<5+tier;i++){
    const a=6.28*i/(5+tier)+t*(kind+1),r=2+Math.max(0,t-.3)*24;
    c.fillStyle=i%2?color:'#fff8ca';c.fillRect(reach+Math.cos(a)*r,Math.sin(a)*r,2,2);
  }
  c.restore();
}

export function gearBag(isDemo:()=>boolean,use:()=>void) {
  const key=()=>'qubit-city.gear.v1.'+(isDemo()?'demo':'local');
  const memory=new Map<string,ReturnType<typeof readGear>>();
  function current(){
    const scope=key();
    let state=memory.get(scope);
    if(!state){
      try {state=readGear(localStorage.getItem(scope))} catch {state=readGear(null)}
      memory.set(scope,state);
    }
    return state;
  }
  function selected(){
    const state=current();
    return {index:state.index,color:state.dyes[state.index]};
  }
  function button(){
    const open=h('button',{class:'ui-btn gear-open',type:'button',text:'▣ '+tr('Mochila')});
    open.onclick=()=>{
      const state=current(),scope=key();
      const dlg=h('dialog',{class:'town-character gear-bag',attrs:{'aria-label':tr('Mochila')}});
      const grid=h('div',{class:'gear-grid'});
      const dye=h('input',{type:'color',attrs:{'aria-label':tr('Cor')}});
      const hex=h('input',{type:'text',attrs:{maxlength:7,pattern:'#[a-fA-F0-9]{6}','aria-label':'HEX'}});
      const status=h('strong');
      // The editor can cover the player's position. Show the real gesture here too.
      const preview=h('canvas',{class:'gear-preview',attrs:{'aria-hidden':'true'}});
      preview.width=120;
      preview.height=88;
      const paint=preview.getContext('2d')!;
      let frame=0;
      function demonstrate(){
        cancelAnimationFrame(frame);
        const start=performance.now();
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        const draw=(now:number)=>{
          const age=Math.max(0,(now-start)/1000);
          const rest=reduced || age>=.54;
          paint.clearRect(0,0,120,88);
          gearEffect(paint,state.index,state.dyes[state.index],{x:33,y:64},{x:75,y:61},1,
            rest ? .21 : age, reduced);
          if(!rest) frame=requestAnimationFrame(draw);
        };
        draw(start);
      }
      const cards=equipment.map((item,i)=>{
        const icon=h('canvas');icon.width=40;icon.height=32;
        const card=h('button',{type:'button',attrs:{'data-gear':String(i)}},icon,h('span',{text:item.name}));
        card.onclick=()=>{state.index=i;refresh(true)};
        grid.append(card);
        return {card,icon};
      });
      function refresh(save:boolean){
        demonstrate();
        let temporary=false;
        if(save)try{localStorage.setItem(scope,JSON.stringify(state))}catch{temporary=true}
        status.textContent=equipment[state.index].name+(temporary?' · '+tr('Somente nesta sessão'):'');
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
        h('div',{class:'studio-color'},status,dye,hex),grid,
        h('p',{text:tr('Equipe um item e clique com o botão direito no mapa para usá-lo.')}),
        h('div',{class:'ui-char__actions'},play,close)));
      dlg.onclose=()=>{cancelAnimationFrame(frame);dlg.remove()};
      dlg.onkeydown=e=>e.stopPropagation();
      refresh(false);document.body.append(dlg);dlg.showModal();
    };
    return open;
  }
  return {button,selected};
}
