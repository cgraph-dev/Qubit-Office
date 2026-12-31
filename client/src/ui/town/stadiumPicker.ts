import { tr } from '../../../../shared/i18n';
import { arena, grandstand, goalMouth } from './nationalStadium';
import { stadiumScale } from './stadiumPlan';
import { teamColors, type stadiumGame } from './stadiumGame';

type Scene=ReturnType<ReturnType<typeof stadiumGame>['scene']>;
const zoom=.165;
const cx=150,cy=91;
export function miniatureSeat(x:number,y:number){
  let nearest=14**2,hit:typeof grandstand[number]|undefined;
  for(const s of grandstand){
    const d=(cx+zoom*s.x-x)**2+(cy+zoom*s.y-y)**2;
    if(d<nearest){nearest=d;hit=s;}
  }
  return hit;
}

export function sectionAt(x:number,y:number){
  return miniatureSeat(x,y)?.section;
}

// Project the actual seat plan and match frame into a north-up miniature.
function plan(c:CanvasRenderingContext2D,section:number,focus:number,current?:number,game?:Scene){
  c.setTransform(2,0,0,2,0,0);
  c.fillStyle='#09192c';c.fillRect(0,0,300,182);
  c.translate(cx,cy);
  const w=arena.length*zoom,h=arena.width*zoom;
  const straight=arena.straight*zoom;
  for(let lane=8;lane>=0;lane--){
    const r=(arena.radius+lane*arena.lane)*zoom;
    c.beginPath();c.roundRect(-straight/2-r,-r,straight+2*r,2*r,r);
    c.fillStyle=lane?'#a24e41':'#174e3c';c.fill();
    c.strokeStyle='#ffddb888';c.lineWidth=.35;c.stroke();
  }
  for(let i=0;i<10;i++){
    c.fillStyle=i%2?'#246451':'#2b7157';
    c.fillRect(-w/2+i*w/10,-h/2,w/10+.25,h);
  }
  c.strokeStyle='#ade8c8';c.lineWidth=.85;
  c.strokeRect(-w/2,-h/2,w,h);
  c.beginPath();c.arc(0,0,w*.087,0,Math.PI*2);c.moveTo(0,-h/2);c.lineTo(0,h/2);c.stroke();
  for(const side of [-1,1]){
    c.strokeRect(side*w/2,-h*.29,-side*w*.156,h*.58);
    const post=goalMouth.halfWidth*zoom;
    c.strokeRect(side*w/2,-post,side*goalMouth.depth*zoom,2*post);
  }
  for(const s of grandstand){
    c.fillStyle=s.section===section?'#ffcd72':s.row%2?'#628fac':'#436586';
    c.fillRect(zoom*s.x-1.25,zoom*s.y-1.25,2.5,2.5);
  }
  function dot(x:number,y:number,color:string,r:number){
    c.fillStyle=color;c.strokeStyle='#071422';c.lineWidth=1;
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
  }
  for(const n of [current,focus]){
    if(!n)continue;
    const s=grandstand[n-1];
    dot(s.x*zoom,s.y*zoom,n===current?'#50f6cb':'white',4);
  }
  if(!game)return;
  const k=zoom/(2*stadiumScale);
  for(const p of game.cast)if(!p.warming)
    dot((p.x-2*arena.x)*k,(p.y-2*arena.y)*k,teamColors[p.side],2.65);
  const {ball,live}=game.frame;
  if(live)dot((ball.x-2*arena.x)*k,(ball.y-2*arena.y)*k,'white',2.2);
}


// At island zoom a whole row can be narrower than a fingertip. Keep just
// the selected section in the DOM and preserve the physical row order.
export function pickStadiumSeat(parent:HTMLElement, first:number, current:number|undefined, choose:(n:number)=>void){
  const panel=document.createElement('dialog');
  panel.className='stadium-picker';
  panel.setAttribute('aria-label','Qubit Stadium · '+tr('Sentar-se'));
  const button=(text:string,action:()=>void)=>{
    const b=document.createElement('button');
    b.type='button';
    b.textContent=text;
    b.onclick=action;
    return b;
  };
  const title=document.createElement('strong');
  title.setAttribute('aria-live','polite');
  const grid=document.createElement('div');
  const header=document.createElement('div');
  const previous=button('‹',()=>show(section-1));
  const next=button('›',()=>show(section+1));
  previous.setAttribute('aria-label',tr('Anterior'));
  next.setAttribute('aria-label',tr('Próximo'));
  header.append(previous,title,next);
  const canvas=document.createElement('canvas');
  canvas.width=600;canvas.height=364;
  const c=canvas.getContext('2d')!;
  const score=document.createElement('output');
  score.setAttribute('aria-live','off');
  let section=grandstand[first-1].section,focus=first;
  let latest:Scene|undefined,last=-Infinity;
  function paint(){plan(c,section,focus,current,latest);}
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect();
    const target=miniatureSeat(300*(e.clientX-rect.left)/rect.width,182*(e.clientY-rect.top)/rect.height);
    if(!target)return;
    focus=target.number;
    show(target.section);
    (grid.children[(focus-1)%25] as HTMLElement).focus({preventScroll:true});
  };
  function show(index:number){
    const count=grandstand.length/25;
    section=(index+count)%count;
    title.textContent='Qubit Stadium · '+(section+1)+'/'+count;
    focus=section*25+(focus-1)%25+1;
    grid.replaceChildren();
    for(const {number} of grandstand.slice(section*25,section*25+25)){
      const b=button(String(number),()=>{
        panel.close();
        choose(number);
      });
      b.setAttribute('aria-pressed',String(number===current));
      b.onfocus=b.onmouseenter=()=>{focus=number;highlight();};
      grid.append(b);
    }
    highlight();
  }
  function highlight(){
    for(const b of Array.from(grid.children))b.classList.toggle('aim',b.textContent===String(focus));
    paint();
  }
  panel.onkeydown=e=>{
    e.stopPropagation();
    const step:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5};
    if(e.key==='PageUp'||e.key==='PageDown'){
      show(section+(e.key==='PageUp'?-1:1));
    }else if(Object.hasOwn(step,e.key)){
      focus=(focus-1+step[e.key]+grandstand.length)%grandstand.length+1;
      show(grandstand[focus-1].section);
    }else return;
    e.preventDefault();
    (grid.children[(focus-1)%25] as HTMLElement).focus();
  };
  show(section);
  panel.append(header,canvas,score,grid,button(tr('Fechar'),()=>panel.close()));
  panel.onclose=()=>panel.remove();
  parent.append(panel);
  panel.showModal();
  return Object.assign(panel,{update(now:number,game:Scene){
    if(now-last<.1)return;
    last=now;latest=game;
    const {frame}=game;
    const text=frame.score.join('  –  ')+'    ·    '+(frame.live?frame.seconds+'s':tr('Aquecimento'));
    if(score.textContent!==text)score.textContent=text;
    paint();
  }});
}
