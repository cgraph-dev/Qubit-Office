import { tr } from '../../../../shared/i18n';
import { grandstand } from './nationalStadium';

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
  let section=first;
  function show(index:number){
    const count=grandstand.length/25;
    section=(index+count)%count;
    title.textContent='Qubit Stadium · '+(section+1)+'/'+count;
    grid.replaceChildren();
    for(const {number} of grandstand.slice(section*25,section*25+25)){
      const b=button(String(number),()=>{
        panel.close();
        choose(number);
      });
      b.setAttribute('aria-pressed',String(number===current));
      grid.append(b);
    }
  }
  show(first);
  panel.append(header,grid,button(tr('Fechar'),()=>panel.close()));
  panel.onclose=()=>panel.remove();
  parent.append(panel);
  panel.showModal();
}
