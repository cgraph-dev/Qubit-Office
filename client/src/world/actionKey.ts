// Consume only the physical right modifier. Keep left Ctrl shortcuts and
// composition in text fields available to the browser.
export function actionKey(e:KeyboardEvent,cast:()=>void) {
  if(!(e.code==='ControlRight'||(e.key==='Control'&&e.location===2))||
      e.isComposing||e.altKey||e.metaKey||e.defaultPrevented||
      (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable=true]')))return false;
  e.preventDefault();
  e.stopPropagation();
  if(!e.repeat)cast();
  return true;
}

// Slot -1 opens the picker. Number shortcuts only claim a populated slot.
export function gearKey(e:KeyboardEvent,select:(slot:number)=>boolean){
  if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.defaultPrevented||e.isComposing||
     (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable=true]')))return false;
  const slot=e.key.toLowerCase()==='b'?-1:/^[1-4]$/.test(e.key)?Number(e.key)-1:undefined;
  if(slot===undefined||e.repeat||!select(slot))return false;
  e.preventDefault();
  e.stopPropagation();
  return true;
}
