import type {TeamJob} from '../shared/city-team';
import {applicationReply,isApplication} from './city-applications';
import {cityWorker,localCodex} from './city-worker';
import {gemmaWorker} from './city-ollama';
import {strataDraft} from './island-strata';

// Legacy jobs only recorded worker. Explicit selections always take priority.
export function deliver(job:TeamJob,prompt:string){
  const target=job.target??(job.worker===true?'qubit-cli':job.worker||'qubit-chat');
  if(isApplication(target))return applicationReply(target,prompt);
  switch(target){
    case 'qubit-cli':return cityWorker(prompt);
    case 'codex':return localCodex(prompt);
    case 'gemma':return gemmaWorker(prompt);
    case 'qubit-chat':return strataDraft(prompt);
    default:throw Error('Unknown work target');
  }
}
