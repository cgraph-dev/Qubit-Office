import { tr } from '../../../../shared/i18n';
import { h, iconButton } from '../dom';
import { ICONS } from '../icons';

// Native dialogs still enter the top layer. Mount under the HUD to share
// its typography, palette, drawer header and button states.
export function mountCharacterPanel(dialog:HTMLDialogElement,title:string){
  const close=iconButton(ICONS.close,tr('Fechar'),()=>dialog.close());
  dialog.prepend(h('div',{class:'ui-drawer__bar'},
    h('span',{class:'ui-drawer__kind',text:title}),close));
  (document.querySelector('.ui-root')??document.body).append(dialog);
}
