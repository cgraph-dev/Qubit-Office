import { mountCharacterPanel } from './character-panel';
import { NAME_MAX, LOCAL_PART_KEYS, PART_KEYS, parseAppearanceParts, parseCharacterName } from '../../../../shared/appearance';
import { tr } from '../../../../shared/i18n';
import { appearanceFromSeed } from '../../art';
import { AppearanceFields } from '../appearance-fields';
import { h } from '../dom';
import { fullParts } from '../world/world-model';

const key = 'qubit-city.visitor.v1';

// The mouse-controlled visitor is local to this browser. Never send its edits to
// the project character endpoint, even if a real session has the same name.
// Keep the editor near the player while leaving a tap through to each
// destination centre. Test both sides before moving the chevron sideways.
export function visitorOffset(width: number, height: number, foot: number,
  clear: (dx: number, top: number, width: number, height: number) => boolean) {
  for (const dx of [0, -5, 5, -10, 10, -15, 15, -20, 20]) {
    for (const below of [true, false]) {
      const top = below ? -foot : -height;
      if (clear(dx, top, width, height)) return { dx, below };
    }
  }
  return { dx: 0, below: true };
}

export function readVisitor(seed:number){
  const base=appearanceFromSeed(seed);
  let look = base;
  let name = '';
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    const parts = parseAppearanceParts(saved?.parts);
    if (parts) {
      const variant=saved.look==='m'||saved.look==='f'?saved.look:base.look;
      look = appearanceFromSeed(seed,{look:variant,parts});
      name = parseCharacterName(saved.name) ?? '';
    }
  } catch {
    /* Storage can be disabled. Keep in-memory edits. */
  }
  return {look,name};
}

export function visitorEditor(map: HTMLElement, seed: number, bag?:HTMLButtonElement) {
  const base = appearanceFromSeed(seed);
  let {look,name}=readVisitor(seed);
  function localParts(){
    const parts=fullParts(look);
    for(const k of LOCAL_PART_KEYS.slice(PART_KEYS.length)) {
      const value=look[k];
      if(value && value!=='none')Object.assign(parts,{[k]:value});
    }
    return parts;
  }
  const title = tr('Editar personagem');
  const pin = h(
    'button',
    { type: 'button', class: 'town-player', attrs: { 'aria-label': title } },
    h('span', { attrs: { 'aria-hidden': 'true' } }),
  );
  map.append(pin);
  function label() {
    pin.title = name ? name + ' · ' + title : title;
    pin.setAttribute('aria-label', pin.title);
  }
  label();
  let studio:AppearanceFields|undefined;
  pin.onclick = () => {
    const fields = new AppearanceFields();
    studio=fields;

    const input = h('input', {
      class: 'ui-char__name',
      type: 'text',
      attrs: { maxlength: NAME_MAX, autocomplete: 'off' },
    });
    input.value = name;
    const button = (text: string, click: () => void, primary = false) =>
      h('button', {
        type: 'button',
        class: primary ? 'ui-btn ui-btn--primary' : 'ui-btn',
        text,
        on: { click },
      });
    const save = () => {
      const draft = fields.value;
      if (!draft) return;
      name = parseCharacterName(input.value) ?? '';
      look = { ...draft };
      label();
      try {
        localStorage.setItem(key, JSON.stringify({ name, look:look.look, parts: localParts() }));
      } catch {
        /* session only */
      }
      editor.close();
    };
    const editor = h(
      'dialog',
      { class: 'town-character character-studio', attrs: { 'aria-label': title } },
      h(
        'section',
        { class: 'ui-char' },
        h(
          'div',
          { class: 'ui-char__top' },
          h('div',{class:'studio-stage'},fields.preview,fields.controls),
          h(
            'div',
            { class: 'ui-char__head' },
            h('label', { class: 'ui-char__label' }, h('span', { text: tr('Nome') }), input),
            bag,
            button(tr('Sortear'), () =>
              fields.set(appearanceFromSeed(crypto.getRandomValues(new Uint32Array(1))[0])),
            ),
          ),
        ),
        fields.groups,
        h(
          'div',
          { class: 'ui-char__actions' },
          button(tr('Salvar'), save, true),
          button(tr('Cancelar'), () => editor.close()),
          button(tr('Voltar ao sorteio'), () => fields.set({ ...base })),
        ),
      ),
    );
    editor.onkeydown = (event) => {
      event.stopPropagation();
      if (event.key === 'Enter' && event.target === input) save();
    };
    editor.onclose = () => {studio=undefined;editor.remove()};
    fields.set({ ...look });
    mountCharacterPanel(editor,title);
    editor.showModal();
  };
  return {
    onboard(active:boolean){ if(pin.hidden!==active)pin.hidden=active; },
    identity() {
      return { name: name || tr('Visitante'), look: look.look, parts: localParts() };
    },
    get previewLook() {return studio?.value ?? look},
    get look() {
      return look;
    },
    place(x: number, y: number, scale: number, quiet: boolean,
      clear: Parameters<typeof visitorOffset>[3], passing = false, inStand = false) {
      const width = Math.max(19, Math.round(19 * scale));
      const height = Math.round(31 * scale) + 22;
      // At overview scale a full chevron above the visitor covers HQ's click target.
      // Use the lower marker on the near passing lane, clear of the far walker and name.
      const { dx, below } = !inStand && (passing || scale < 0.32)
        ? visitorOffset(width, height, height - 22, clear)
        : { dx: 0, below: false };
      pin.classList.toggle('below', below);
      pin.classList.toggle('marker-only', passing || inStand);
      const transform = 'translate(' + Math.round(x + dx - width / 2) + 'px, ' + Math.round(y - height + (below ? 22 : 0)) + 'px)';
      if (pin.style.transform !== transform) pin.style.transform = transform;
      // Keep the edit chevron clickable without intercepting the chair underfoot.
      const hitHeight=(inStand ? 19 : height) + "px";
      if (pin.style.height !== hitHeight) pin.style.height = hitHeight;
      if (pin.style.width !== width + 'px') pin.style.width = width + 'px';
      pin.classList.toggle('still', quiet);
      return new DOMRect(Math.round(x + dx - width / 2), Math.round(y - height + (below ? 22 : 0)), width, height);
    },
  };
}
