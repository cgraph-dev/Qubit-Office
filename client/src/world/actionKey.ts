// Slot -1 opens the picker. Number shortcuts only claim a populated slot.
export function gearKey(e:KeyboardEvent,select:(slot:number)=>boolean){
  if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.defaultPrevented||e.isComposing||
     (e.target && e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]')))return false;
  // French keyboards type &, é, … on the physical number row.
  const digit=/^Digit[1-4]$/.test(e.code)?e.code.slice(-1):e.key;
  const slot=e.key.toLowerCase()==='b'?-1:/^[1-4]$/.test(digit)?Number(digit)-1:undefined;
  if(slot===undefined||e.repeat||!select(slot))return false;
  e.preventDefault();
  e.stopPropagation();
  return true;
}
