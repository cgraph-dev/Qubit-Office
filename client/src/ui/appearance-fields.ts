// Peças do personagem (pele, cabelo e estilo, olhos, roupa, calça, sapato, acessório, barba) com a prévia de corpo
// inteiro: o miolo do editor de personagem, usado na gaveta do agente (character-editor.ts) e no personagem do Qubit Office
// World (world/settings-world.ts). Quem usa guarda o nome, salva e decide o que mandar; aqui só se escolhe a aparência.
import { studioCheeks, studioEyeStrip, studioSample, POSE_DURATION, POSE_FRAMES } from '../art/character/render';
import { PART_KEYS, finish, type PartKey } from '../../../shared/appearance';
import { characterSprite, editorConflict, editorOptions } from '../art';
import type { Appearance } from '../art/api';
import { EDITOR_GROUPS, rowVisible, styleLabel, type EditorRow } from './character-model';
import { h } from './dom';
import { tr } from '../../../shared/i18n';

/** Pixels de tela por pixel do personagem na prévia. */
const PREVIEW_SCALE = 4;
const directions=['down','left','up','right'] as const;

function drawPixels(ctx:CanvasRenderingContext2D,buf:ReturnType<typeof studioSample>,top:number,height:number){
  const width=ctx.canvas.width;
  const zoom=Math.floor(Math.min(width/buf.w,height/buf.h));
  if(!zoom)return;
  const w=buf.w*zoom,h=buf.h*zoom;
  const pixels=ctx.createImageData(w,h);
  const source=new Uint32Array(buf.data.buffer,buf.data.byteOffset,buf.data.byteLength/4);
  const out=new Uint32Array(pixels.data.buffer);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    out[y*w+x]=source[Math.floor(y/zoom)*buf.w+Math.floor(x/zoom)];
  }
  ctx.putImageData(pixels,Math.floor((width-w)/2),top+Math.floor((height-h)/2));
}

export class AppearanceFields {
  /** Prévia de corpo inteiro (canvas). */
  readonly preview: HTMLCanvasElement;
  /** Grupos de peças (pele, cabelo...), redesenhados a cada escolha. */
  readonly groups: HTMLElement;
  private draft: Appearance | null = null;

  constructor(private readonly onChange: (a: Appearance) => void = () => {}, private readonly world=false) {
    this.preview = h('canvas', { class: 'ui-char__preview', role: 'img', attrs: { 'aria-label': tr('Prévia do personagem') } });
    this.groups = h('div', { class: 'ui-char__groups' });
  }

  /** Aparência em edição (null antes do primeiro `set`). */
  get value(): Appearance | null {
    return this.draft;
  }

  /** Troca a aparência inteira (começo da edição, "Sortear") e redesenha. */
  set(a: Appearance): void {
    this.draft = a;
    this.trying=undefined;
    if(this.animation!==undefined)window.clearInterval(this.animation);
    this.animation=undefined;
    this.pose='stand';
    this.frame=0;
    this.paint();
  }

  readonly controls=h('div',{class:'studio-controls'});
  private section = 1;
  private refreshGallery?: () => void;
  private direction = 0;
  private detail=false;
  private redrawOutfits?: () => void;
  private animation?: number;
  private pose: 'stand'|'walk'|'run'|'sit'|'sulk'|'talk'|'laugh'='stand';
  private frame=0;
  private trying?: Appearance;

  private perform(pose:AppearanceFields['pose']){
    window.clearInterval(this.animation);
    this.pose=pose;
    this.frame=0;
    for(const button of this.controls.querySelectorAll<HTMLButtonElement>('[data-pose]'))
      button.setAttribute('aria-pressed',String(button.dataset.pose===pose));
    if(this.draft)this.drawPreview(this.draft);
    this.redrawOutfits?.();
    if(pose==='stand'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const end=POSE_FRAMES[pose]*(pose==='sit'||pose==='sulk'?2:4);
    this.animation=window.setInterval(()=>{
      if(!this.draft||!this.preview.isConnected||this.preview.closest('dialog:not([open])')||++this.frame>=end){
        this.perform('stand');
      }else{
        this.drawPreview(this.draft);
        this.redrawOutfits?.();
      }
    },POSE_DURATION[pose]);
  }

  private pick(key: PartKey, value: string): void {
    if (!this.draft) return;
    this.draft = { ...this.draft, [key]: value };
    this.paint(key);
    this.onChange(this.draft);
  }

  paint(focusKey?: PartKey): void {
    const a = this.draft;
    if (!a) return;
    this.trying=undefined;
    this.drawPreview(a);
    const options = editorOptions(a);
    const active = EDITOR_GROUPS[this.section];
    const tabs = h('div', {class:'studio-tabs'}, ...EDITOR_GROUPS.map((g,i) =>
      h('button',{type:'button', text:g.title, attrs:{'aria-pressed':String(g===active)},
        on:{click:()=>{
          this.section=i;
          this.paint();
          this.groups.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({preventScroll:true});
        }}})));
    const rotate = (by:number) => {
      this.direction = (this.direction + by + 4)%4;
      this.detail=false;
      this.refreshGallery?.();
      if(this.draft)this.drawPreview(this.draft);
    };
    const action=(pose:AppearanceFields['pose'],label:string)=>h('button',{
      type:'button',text:label,attrs:{'data-pose':pose,'aria-pressed':String(this.pose===pose)},
      on:{click:()=>this.perform(this.pose===pose?'stand':pose)},
    });
    this.controls.replaceChildren(
      h('button',{type:'button',text:'↶',title:tr('Girar à esquerda'),on:{click:()=>rotate(-1)}}),
      action('stand',tr('Em pé')),
      h('button',{type:'button',text:'↷',title:tr('Girar à direita'),on:{click:()=>rotate(1)}}),
      h('div',{class:'studio-poses'},action('walk',tr('Caminhar')),action('run',tr('Correr')),
        action('sit',tr('Sentar-se')),action('sulk',tr('Chorar')),
        action('talk',tr('Falar')),action('laugh',tr('Rir'))));
    this.refreshGallery=undefined;
    this.redrawOutfits=undefined;
    this.groups.replaceChildren(...(this.controls.parentElement && this.controls.parentElement!==this.groups ? [] : [this.controls]),tabs,
      h('fieldset',{class:'ui-char__group'},h('legend',{text:active.title}),
        ...active.rows.filter(r=>rowVisible(r,a) && (!this.world || PART_KEYS.some(k=>k===r.key))).map(r=>this.row(active.title,r,a,options[r.key]))));
    if(focusKey)this.groups.querySelector<HTMLElement>(
      `select[data-key="${focusKey}"],[data-key="${focusKey}"] [aria-checked=true]`)?.focus({preventScroll:true});
  }

  private row(group:string,r:EditorRow,a:Appearance,values:readonly string[]):HTMLElement {
    const current=a[r.key] ?? values[0];
    const label=group+' · '+r.label;
    const field=h('div',{class:'studio-field'},h('span',{class:'ui-char__row-label',text:r.label}));
    if(r.kind==='style'){
      const select=h('select',{attrs:{'aria-label':label,'data-key':r.key}});
      for(const value of values){
        if(this.world && finish(value))continue;
        const reason=editorConflict(a,r.key,value);
        const option=h('option',{text:styleLabel(r.key,value)+(reason?' — '+reason:'')});
        option.value=value;
        option.selected=value===current;
        option.disabled=!!reason;
        select.append(option);
      }
      select.onchange=()=>this.pick(r.key,select.value);
      field.append(select);
      if(!this.world && this.preview.getContext('2d'))field.append(this.gallery(r.key,select));
      return field;
    }
    const extra = r.key==='skin'
      ? 'fff1e0 ffdec2 fdd1ac fac7aa f9bea4 f0bc91 eeb396 e6a981 dba57d d49875 cc875e c98068 b67750 a56447 92553b 804831 713c30 573425 412821 301c18'
      : 'fff9dc fad08a f89b55 f16c6c d44a78 a13465 692967 9455d3 c3a6ff 5361cb 2c82bd 54d2fb 9af6f0 18b8a8 228776 79bd63 b5dd68 8598a7 38475f 17162c';
    const palette=[...new Set([...values,...extra.split(' ').map(v=>'#'+v)])];
    const picker=h('input',{type:'color',attrs:{'aria-label':label}});
    const hex=h('input',{type:'text',attrs:{maxlength:7,spellcheck:'false','aria-label':label+' HEX',pattern:'#[a-fA-F0-9]{6}'}});
    picker.value=hex.value=current;
    const buttons=palette.map(v=>h('button',{type:'button',class:'ui-char__swatch',role:'radio',
      tabIndex:v===current?0:-1,title:v,style:'--swatch:'+v,attrs:{'aria-label':v,'aria-checked':String(v===current)},
      on:{click:()=>this.pick(r.key,v)}}));
    if(!palette.includes(current))buttons[0].tabIndex=0;
    const list=h('div',{class:'ui-char__opts',role:'radiogroup',attrs:{'aria-label':label,'data-key':r.key}},...buttons);
    list.onkeydown=ev=>this.onRadioKey(ev,buttons,r.key,palette);
    const update=(v:string)=>{
      if(!this.draft||!/^#[0-9a-f]{6}$/i.test(v))return;
      const color=v.toLowerCase();
      picker.value=color;
      this.draft={...this.draft,[r.key]:color};
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-checked',String(palette[i]===color));
        b.tabIndex=palette[i]===color||(!i&&!palette.includes(color))?0:-1;
      });
      this.drawPreview(this.draft);
      this.refreshGallery?.();
      this.onChange(this.draft);
    };
    picker.oninput=()=>update(hex.value=picker.value);
    hex.oninput=()=>update(hex.value);
    hex.onblur=()=>{hex.value=picker.value};
    field.append(h('div',{class:'studio-color'},picker,hex),list);
    return field;
  }

  // The select remains the source of labels, conflicts and selection.
  // Only render one page, even for the full accessory catalogue.
  private gallery(key:PartKey,select:HTMLSelectElement){
    const size=8;
    const options=Array.from(select.options);
    const pages=Math.ceil(options.length/size);
    let page=Math.max(0,Math.floor(select.selectedIndex/size));
    const grid=h('div',{class:'studio-grid'});
    const count=h('span',{attrs:{'aria-live':'polite'}});
    const prev=h('button',{type:'button',text:'‹',attrs:{'aria-label':tr('Anterior')}});
    const next=h('button',{type:'button',text:'›',attrs:{'aria-label':tr('Próximo')}});
    const view=h('div',{class:'studio-gallery'},grid,h('div',{class:'studio-pages'},prev,count,next));
    const comparison=['eyeStyle','facialHair','skinDetail','accessory'].includes(key);
    const currentView=()=>{
      const direction=directions[this.direction];
      // The rear view has no facial features to compare.
      return this.detail||(comparison&&direction==='up')?'detail':direction;
    };
    const modes=[
      ['down',tr('De frente')],['left',tr('Esquerda')],['right',tr('Direita')],['up',tr('Costas')],['detail',tr('Detalhe')],
    ] as const;
    const switcher=h('div',{class:'studio-views',role:'group',attrs:{'aria-label':tr('Prévia do personagem')}});
    for(const [mode,label] of modes){
      if(comparison&&mode==='up')continue;
      switcher.append(h('button',{type:'button',text:label,attrs:{'data-view':mode},on:{click:()=>{
        this.detail=mode==='detail';
        if(mode!=='detail'){
          this.direction=directions.indexOf(mode);
          if(this.draft)this.drawPreview(this.draft);
        }
        draw();
      }}}));
    }
    view.prepend(switcher);
    const draw=()=>{
      const a=this.draft;
      if(!a)return;
      if(this.trying){
        this.trying=undefined;
        this.drawPreview(a);
      }
      for(const button of switcher.querySelectorAll('button')){
        button.setAttribute('aria-pressed',String(button.dataset.view===currentView()));
      }
      count.textContent=(page+1)+' / '+pages;
      const start=page*size;
      const frames:Array<()=>void>=[];
      grid.replaceChildren(...options.slice(start,start+size).map(option=>{
        const canvas=h('canvas',{attrs:{'aria-hidden':'true'}});
        // Keep the large live model fully dressed. Remove optical frames
        // only in the comparison portraits so shades cannot mask all cuts.
        const appearance={...a,[key]:option.value};
        if(key==='eyeStyle' && (a.accessory==='sunglasses'||a.accessory.startsWith('glasses'))){
          appearance.accessory='none';
        }
        const mode=option.disabled?'detail':currentView();
        const portraitHeight=comparison?66:102;
        canvas.width=comparison?96:72;
        canvas.height=portraitHeight;
        const ctx=canvas.getContext('2d');
        const item=key==='accessory';
        const sample=mode==='detail'||(comparison&&!item)?studioSample(appearance,key):undefined;
        const inset=comparison?h('canvas',{class:'studio-inset',attrs:{'aria-hidden':'true'}}):null;
        if(inset){
          inset.width=84;
          inset.height=54;
          const g=inset.getContext('2d');
          if(g&&item){
            const isolated=studioSample(appearance,key,true);
            const box=isolated.bounds();
            if(box){
              drawPixels(g,isolated.crop(box.x,box.y,box.w,box.h),0,inset.height);
            }else{
              // The unequipped option has no sprite.
              g.fillStyle='#ada6cc';
              g.fillRect(34,26,16,2);
            }
          }else if(g&&sample){
            const strip=key==='eyeStyle'?studioEyeStrip(sample):studioCheeks(sample,key==='facialHair');
            inset.height=strip.h*Math.floor(inset.width/strip.w);
            drawPixels(g,strip,0,inset.height);
          }
        }
        if(ctx&&mode==='detail'&&sample){
          const box=sample.bounds();
          if(box){
            const height=Math.min(portraitHeight,box.h*6);
            drawPixels(ctx,sample.crop(box.x,box.y,box.w,box.h),Math.floor((portraitHeight-height)/2),height);
          }
        }else if(ctx&&mode!=='detail'){
          // Keep the entire outfit visible during a stride. Only portraits
          // have a fixed head crop, independent of hair and hat bounds.
          ctx.imageSmoothingEnabled=false;
          const render=()=>{
            const expressive=this.pose==='talk'||this.pose==='laugh'||this.pose==='sulk';
            const sprite=characterSprite({appearance,dir:mode,
              pose:comparison&&!expressive?'stand':this.pose,frame:comparison&&!expressive?0:this.frame});
            ctx.clearRect(0,0,canvas.width,portraitHeight);
            const width=comparison?72:canvas.width;
            ctx.drawImage(sprite.canvas,0,0,24,comparison?22:34,(canvas.width-width)/2,0,width,portraitHeight);
          };
          render();
          frames.push(render);
        }
        const tile=h('button',{type:'button',title:option.text,attrs:{'aria-pressed':String(option.selected)}},
          canvas,inset,h('span',{text:styleLabel(key,option.value)}));
        tile.disabled=option.disabled;
        // Try the cut on the live model without changing the saved selection.
        const tryOn=()=>{
          if(!this.draft||tile.disabled)return;
          this.trying=option.value===this.draft[key]?undefined:{...this.draft,[key]:option.value};
          this.drawPreview(this.draft);
        };
        const restore=()=>{
          this.trying=undefined;
          if(this.draft)this.drawPreview(this.draft);
        };
        tile.onpointerenter=e=>{if(e.pointerType==='mouse')tryOn()};
        tile.onpointerleave=restore;
        tile.onfocus=tryOn;
        tile.onblur=restore;
        tile.onclick=()=>{
          this.pick(key,option.value);
          this.groups.querySelector<HTMLElement>('.studio-grid [aria-pressed=true]')?.focus({preventScroll:true});
        };
        return tile;
      }));
      // Reuse the pose clock. Discard old page callbacks on every redraw.
      // Head portraits only animate expressions. Repaint once on return
      // to idle, without rebuilding all eight previews every walk frame.
      this.redrawOutfits=frames.length?()=>{
        if(comparison&&this.frame>0&&this.pose!=='talk'&&this.pose!=='laugh'&&this.pose!=='sulk')return;
        for(const render of frames)render();
      }:undefined;
    };
    prev.onclick=()=>{page=(page+pages-1)%pages;draw()};
    next.onclick=()=>{page=(page+1)%pages;draw()};
    this.refreshGallery=draw;
    draw();
    return view;
  }

  /** Setas mudam a escolha dentro da linha (padrão de radiogroup), pulando opções desabilitadas. */
  private onRadioKey(ev: KeyboardEvent, buttons: HTMLButtonElement[], key: PartKey, values: readonly string[]): void {
    const step = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    ev.preventDefault();
    const n = buttons.length;
    const from = Math.max(0, buttons.indexOf(document.activeElement as HTMLButtonElement));
    for (let i = 1; i < n; i++) {
      const j = (((from + step * i) % n) + n) % n;
      if (buttons[j].getAttribute('aria-disabled') !== 'true') return this.pick(key, values[j]);
    }
  }

  private drawPreview(a: Appearance): void {
    try {
      const s = characterSprite({ appearance: this.trying??a, dir: directions[this.direction], pose: this.pose, frame:this.frame });
      const c = this.preview;
      if(c.width!==s.canvas.width * PREVIEW_SCALE)c.width = s.canvas.width * PREVIEW_SCALE;
      if(c.height!==s.canvas.height * PREVIEW_SCALE)c.height = s.canvas.height * PREVIEW_SCALE;
      const g = c.getContext('2d');
      if (!g) return;
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, c.width, c.height);
      if(this.pose==='sit'){
        // Chair is a preview prop. The same seated sprite fits in-game chairs.
        g.save();
        g.scale(PREVIEW_SCALE,PREVIEW_SCALE);
        g.fillStyle='#191932';g.fillRect(4,17,16,13);
        g.fillStyle='#547490';g.fillRect(5,18,14,9);
        g.fillStyle='#b78454';g.fillRect(4,27,16,2);
        for(const x of [5,17])g.fillRect(x,29,2,4);
        g.restore();
      }
      g.drawImage(s.canvas, 0, 0, c.width, c.height);
    } catch (err) {
      // A arte ainda pode estar em construção: o editor continua utilizável sem a prévia.
      console.warn('[ui] falha ao desenhar a prévia do personagem', err);
    }
  }
}
