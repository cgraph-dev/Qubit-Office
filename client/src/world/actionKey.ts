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
