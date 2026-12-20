import type {Pose, HeldItem} from '../../art/api';
import {tr} from '../../../../shared/i18n';
import type {Sim} from './sim';
import type {AreaLayout} from '../layout/types';
import {briefing} from '../layout/briefings';

// Two reserved marks, one shared clock. A route or a seat claim is not arrival.
export class VenueGathering {
  private marks = new Map<string,string>();
  private started?:number;
  private turn=-1;
  private department?:AreaLayout['department'];
  constructor(readonly room:string, readonly ids:string[], private lines:readonly string[]) {}
  mark(id:string){return this.marks.get(id);}
  get ready(){return this.started!==undefined;}
  release(sim:Sim){
    for(const [id,spot] of this.marks){
      const ch=sim.chars.get(id);
      if(!ch)continue;
      ch.bubbleUntil=0;
      if(ch.homeSpot!==spot)sim.spots.release(spot,id);
      sim.interrupt(ch);
    }
    this.marks.clear();
    this.started=undefined;
    this.turn=-1;
  }
  tick(sim:Sim){
    const area=[...sim.building.core,...sim.building.rooms].find(a=>a.id===this.room);
    const state=sim.rooms.get(this.room);
    if(!area || (state && state.phase!=='ready'))return false;
    const people=this.ids.map(id=>sim.chars.get(id));
    if(people.some(ch=>!ch||ch.leaving||ch.mode!=='idle'||ch.missingSince!==null)){
      this.release(sim);
      return false;
    }
    if(this.marks.size && this.ids.some(id=>sim.spots.ownerOf(this.marks.get(id)!)!==id))this.release(sim);
    if(!this.marks.size){
      this.department=area.department;
      const options=area.spots.filter(s=>['talk','stand','stool','armchair','cafe_seat','nook','desk'].includes(s.kind));
      const priority=(kind:string)=>kind==='talk'?0:kind==='stand'?1:kind==='desk'?3:2;
      options.sort((a,b)=>priority(a.kind)-priority(b.kind));
      for(const id of this.ids){
        const spot=options.find(s=>sim.spots.isFree(s.id,id));
        if(!spot || !sim.spots.reserve(spot.id,id)){this.release(sim);return false;}
        this.marks.set(id,spot.id);
      }
      for(const ch of people)sim.interrupt(ch!);
    }
    if(people.some(ch=>ch!.atSpot!==this.mark(ch!.id)||ch!.inside||ch!.step?.t==='exit')){
      this.started=undefined;
      this.turn=-1;
      return false;
    }
    this.started??=sim.now;
    if(this.ids.length===1)return sim.now-this.started>=8500;
    const turn=Math.floor((sim.now-this.started)/3400);
    if(turn>=this.lines.length)return true;
    if(turn!==this.turn){
      this.turn=turn;
      const speaker=people[turn%people.length]!;
      const other=people[(turn+1)%people.length]!;
      if(!speaker.seated)speaker.dir=other.x<speaker.x?'left':'right';
      if(!other.seated)other.dir=speaker.x<other.x?'left':'right';
      speaker.showBubble('',this.lines[turn],3100,sim.now);
    }
    return false;
  }
  gesture(id:string,seated:boolean):{pose:Pose,held?:HeldItem}{
    const speaking=this.turn>=0 && this.ids[this.turn%this.ids.length]===id;
    if(!this.ready || this.ids.length===1)return {pose:seated?'sit':'stand'};
    if(speaking)return {pose:seated?'raise_hand':'talk'};
    switch(this.department){
      case 'data': case 'trade': case 'office': case 'tools':
        return seated ? {pose:'type'} : {pose:'read',held:'laptop'};
      case 'clinic': case 'archive': case 'library': case 'brief': case 'guard': case 'vault':
        return {pose:'read',held:'papers'};
      case 'supply': case 'bags':return seated ? {pose:'sit'} : {pose:'use',held:'box'};
      case 'sport': case 'bleachers':return {pose:seated?'sit':'cheer'};
      default:return {pose:seated?'sit':'stand'};
    }
  }
}

export function exchangeLines(place:string, area:AreaLayout|undefined, round:number){
  const report=briefing(place);
  if(area?.id.includes('/scene/')){
    if(place==='court')return [tr("Bloqueio à esquerda. Corte para dentro."),tr("Estou livre sob a cesta."),tr("Lá vai o passe!")];
    if(place==='football')return [tr("Cubra o primeiro poste."),tr("Vou marcar quem vem correndo."),tr("Olho no cruzamento!")];
    if(place==='pingpong')return [tr("Seu saque. Pronto?"),tr("Sim. Tente o revés."),tr("O próximo ponto decide o set.")];
    if(place==='dungeon'||place==='cave')return [tr("Pare na bifurcação. Esse apoio rachou?"),tr("Sim. Vou interditar o túnel."),tr("Vamos pela outra saída.")];
  }
  if(report && round%4===0)return [report.incident,report.clue,report.options[report.safe]];
  switch(area?.department){
    case 'clinic': case 'beds':return [tr("A pessoa retirou o consentimento. Pare o exame."),tr("Já parei. Ela quer apoio?"),tr("Vou perguntar em particular.")];
    case 'archive': case 'library':return [tr("Falta uma página neste registro."),tr("Vou conferir o original com o índice."),tr("Marque a lacuna antes de distribuir.")];
    case 'supply': case 'bags':return [tr("O lacre desta entrega está rompido."),tr("Vou separar a caixa e anotar o número de série."),tr("Vamos contar as outras caixas juntos.")];
    case 'data': case 'tools':return [tr("O backup falhou durante a passagem de turno."),tr("Vou testar a restauração isoladamente."),tr("Mostre o resultado antes de trocar.")];
    case 'guard': case 'booth':return [tr("Alguém me ofereceu drogas e bloqueou a saída."),tr("Quer que eu fique com você?"),tr("Sim. Chame a segurança daqui.")];
    case 'trade': case 'vault':return [tr("Falta a segunda assinatura nesta transferência."),tr("Vou confirmar com o titular."),tr("Aguarde o registro das duas verificações.")];
    case 'dining': case 'bakery': case 'bar':return [tr("Qual pedido tem o alerta de alergia?"),tr("Mesa seis. Vou conferir os ingredientes."),tr("Eu mesmo levo ao cliente.")];
    case 'sport': case 'bleachers':return [tr("Pressionaram uma pessoa da equipe a tirar a roupa."),tr("Vou colher o relato em particular."),tr("Mantenha o técnico fora da apuração.")];
    case 'suite': case 'vanity':return [tr("Ameaçaram divulgar minhas fotos íntimas."),tr("Acredito em você. Quer ajuda para denunciar?"),tr("Sim. Não encaminhe as imagens.")];
    case 'stage': case 'sound': case 'screen': case 'pavilion':return [tr("Ouve o canal esquerdo?"),tr("Ele falha no refrão."),tr("Vou repetir esse trecho.")];
    case 'gate': case 'checkin': case 'tickets': case 'platform':return [tr("Esta passagem indica outra partida."),tr("Vou conferir o painel."),tr("Leve-me até a fila certa.")];
    case 'garden': case 'orchard': case 'produce': case 'pasture':return [tr("A última fileira ainda está seca."),tr("Vou abrir a válvula. Confira a mangueira."),tr("A água já está correndo.")];
    case 'flight': case 'brief': case 'office':return [tr("Quem cobre o turno da tarde?"),tr("Posso ficar até as seis."),tr("Vou anotar na passagem de turno.")];
    case 'surf': case 'rescue': case 'water': case 'boats':return [tr("Alguém está à deriva além da boia."),tr("Vou avisar o salva-vidas."),tr("Vou manter a pessoa à vista.")];
    case 'gallery': case 'gems': case 'shrine':return [tr("Falta a etiqueta do inventário."),tr("Vou comparar a foto com o registro."),tr("Mantenha a vitrine fechada até confirmar.")];
    default:return round%2 ? [tr("Pode revisar esta passagem de turno comigo?"),tr("Ainda falta atribuir uma tarefa."),tr("Eu assumo e confirmo na próxima revisão.")] :
      [tr("A saída está bloqueada. Confira o caminho."),tr("Vou liberar o corredor. Aguarde aqui."),tr("Vamos percorrer o caminho juntos.")];
  }
}
