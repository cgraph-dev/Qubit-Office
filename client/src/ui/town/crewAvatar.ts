import type {AgentInfo} from '../../../../shared/types';
import {createAvatar,updateAvatar} from '../avatar';

export function crewAvatar(actor:AgentInfo,size:'sm'|'lg'){
  const face=createAvatar(actor,size);
  face.dataset.crewFace=actor.id;
  return face;
}

export function refreshCrewFaces(panel:HTMLElement,lookup:(id:string)=>AgentInfo|undefined){
  for(const face of panel.querySelectorAll<HTMLElement>('[data-crew-face]')){
    const actor=lookup(face.dataset.crewFace!);
    // Keep an offline member's last portrait until they rejoin.
    if(actor)updateAvatar(face,actor,face.classList.contains('ui-avatar--lg')?'lg':'sm');
  }
}
