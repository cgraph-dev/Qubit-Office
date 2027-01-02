// Renderização procedural dos personagens chibi (puro: desenha num PixelBuf).
// Folha de 24x34 px com âncora (12, 31) no centro dos pés. Em pé: cabelo a partir de y≈5,
// cabeça y 7–17, tronco 18–23, calça 24–28, sapatos 29–30. Sentado: tronco/cabeça 4px abaixo.
import { coiffure, irisArt, modelLight, seams, clothEnd, legTrim, waistDetail, shoeProfile, sleeveStitch, lapArt, cheekArt, whiskerArt } from './studio';
import { cut, finish } from '../../../../shared/appearance';
import type { Appearance, CharacterFrameRequest, HeldItem, Pose } from '../api';
import { mix, ramp, shade, type Ramp } from '../core/color';
import { PixelBuf, type Palette } from '../core/pixbuf';
import type { BufSprite } from '../core/sprite';
import { HAIR, HEAD_BASE, TEXTURED, type HeadView, type Tpl } from './hair';

export const CHAR_W = 24;
export const CHAR_H = 34;
export const CHAR_AX = 12;
export const CHAR_AY = 31;
/** Origem da grade da cabeça (coluna 0, linha 0) em pé. */
const HX = 5;
const HY = 3;
/** Quanto o corpo desce quando sentado. */
export const SEAT_DROP = 4;

export const POSE_FRAMES: Readonly<Record<Pose, number>> = {
  stand: 2, walk: 8, run: 8, sit: 4, type: 4, sleep: 2, drink: 2, use: 2, raise_hand: 2, talk: 2, stretch: 2,
  read: 2, play: 2, wait: 2, cheer: 2, laugh: 2, game: 2, rps: 2, groom: 2, sulk: 2,
};

export const POSE_DURATION: Readonly<Record<Pose, number>> = {
  stand: 650, walk: 70, run: 48, sit: 510, type: 120, sleep: 1000, drink: 700, use: 380, raise_hand: 320, talk: 280,
  stretch: 800, read: 1100, play: 200, wait: 480, cheer: 260, laugh: 190, game: 150, rps: 300, groom: 420, sulk: 1300,
};

const SEATED_ONLY: ReadonlySet<Pose> = new Set<Pose>(['sit', 'type', 'sleep', 'wait']);
const NEVER_SEATED: ReadonlySet<Pose> = new Set<Pose>(['walk', 'run', 'stretch', 'play', 'groom']);
/** Poses que posicionam as mãos (e o item) por conta própria: a lógica genérica de itens não mexe nelas. */
const OWN_HANDS: ReadonlySet<Pose> = new Set<Pose>(['play', 'drink', 'raise_hand', 'stretch', 'cheer', 'laugh', 'game', 'rps', 'groom', 'sulk']);
/** Gestos do jokenpô (a mão vira pedra, papel ou tesoura). */
const GESTURES: ReadonlySet<HeldItem> = new Set<HeldItem>(['rock', 'paper', 'scissors']);

export function isSeated(pose: Pose, seated?: boolean): boolean {
  return SEATED_ONLY.has(pose) || (!!seated && !NEVER_SEATED.has(pose));
}

// ---------------------------------------------------------------- paleta

interface CharPal {
  skin: Ramp;
  hair: Ramp;
  top: Ramp;
  acc: Ramp;
  bottom: Ramp;
  shoes: Ramp;
  item: Ramp;
  blush: string;
  mouthOpen: string;
  shaved: string;
}

const palCache = new Map<Appearance, CharPal>();

function paletteOf(a: Appearance): CharPal {
  let p = palCache.get(a);
  if (p) return p;
  const skin = ramp(a.skin, 0.07);
  p = {
    skin,
    hair: ramp(a.hair, 0.09),
    top: ramp(a.top, 0.08),
    acc: ramp(a.topAccent, 0.08),
    bottom: ramp(a.bottom, 0.07),
    shoes: ramp(a.shoes, 0.08),
    item: ramp(a.accessoryColor, 0.1),
    blush: mix(a.skin, '#ff7a7a', 0.32),
    mouthOpen: '#7a2e35',
    shaved: mix(a.skin, a.hair, 0.42),
  };
  if (palCache.size > 4096) palCache.clear();
  palCache.set(a, p);
  return p;
}

// ---------------------------------------------------------------- rig (pose -> posições)

type Pt = readonly [number, number];

interface Arm {
  /** Caminho do pincel 2x2: ombro -> ... -> mão (coordenadas em pé, sem deslocamento). */
  pts: readonly Pt[];
}

interface Rig {
  view: HeadView;
  seated: boolean;
  /** Deslocamento vertical do tronco/braços/cabeça (sentado, respiração, quique). */
  ub: number;
  /** Deslocamento extra só da cabeça (cochilo). */
  hd: number;
  /** Inclinação para frente no perfil (corrida): desloca cabeça/tronco em x. */
  lean: number;
  /** Pés: deslocamento vertical (frente/costas) ou horizontal (perfil) de cada perna. */
  legA: { dx: number; dy: number };
  legB: { dx: number; dy: number };
  /** Braço A = esquerdo da tela (frente/costas) ou distante (perfil). B = direito/próximo. */
  armA: Arm;
  armB: Arm;
  /** 'half' = pálpebras a meio mastro (tédio/impaciência); 'happy' = olhos fechados em arco (^ ^), rindo. */
  eyes: 'open' | 'closed' | 'half' | 'happy';
  /** 'wide' = gargalhada (boca larga com a língua aparecendo); 'frown' = boca triste (cantos para baixo). */
  mouth: 'none' | 'open' | 'wide' | 'frown';
  held: HeldItem;
  /** Item atrás do corpo (costas). */
  itemBehind: boolean;
  /** Mãos que seguram o item com as duas mãos (desenhadas por cima do item). */
  twoHands: boolean;
  /**
   * Posição FIXA do item (coordenadas em pé, sem ub/lean), independente da mão — ex.: o balde de
   * pipoca no colo enquanto a mão vai do balde à boca. null = o item acompanha a mão do braço B.
   */
  itemAt: Pt | null;
  /** Sentado: a ponta do sapato direito sobe 1px (pé batendo, impaciência). */
  toeTap: boolean;
  forehand: boolean;
  /** Pontas dos dedos (2 px de pele) batendo sobre o braço — de costas, nos braços cruzados. */
  tapAt: Pt | null;
  /** Uma pipoca entre os dedos (2 px), a caminho da boca. */
  kernelAt: Pt | null;
  /** De frente: braços cruzados desenhados à mão (ver drawCrossedArms); 1 = dedos levantados. */
  crossFront: 0 | 1 | null;
}

/** Braços retos ao lado do corpo (frente/costas). */
const DOWN_A: Arm = { pts: [[6, 18], [6, 22]] };
const DOWN_B: Arm = { pts: [[16, 18], [16, 22]] };

function arm(...pts: Pt[]): Arm {
  return { pts };
}

const TWO_HANDED: ReadonlySet<HeldItem> = new Set<HeldItem>(['box', 'laptop', 'papers', 'book']);

// The sprite cache and the rig must agree about which requests can
// change eyelids. Leave authored expressions and rear views alone.
export function visibleBlink(req: CharacterFrameRequest, frame: number): boolean {
  if (!req.blink || req.dir === 'up' || req.appearance.accessory==='sunglasses') return false;
  switch (req.pose) {
    case 'stand':
    case 'walk':
    case 'run':
    case 'type':
    case 'talk':
      return true;
    case 'sit':
      return frame !== 2; // The relaxed half-lid has its own timing.
    default:
      return false;
  }
}

function makeRig(req: CharacterFrameRequest, view: HeadView): Rig {
  const pose = req.pose;
  const n = POSE_FRAMES[pose];
  const f = ((Math.floor(req.frame) % n) + n) % n;
  const seated = isSeated(pose, req.seated);
  const held: HeldItem = req.held ?? 'none';
  const rig: Rig = {
    view,
    seated,
    ub: seated ? SEAT_DROP : 0,
    hd: 0,
    lean: 0,
    legA: { dx: 0, dy: 0 },
    legB: { dx: 0, dy: 0 },
    armA: view === 'side' ? arm([12, 18], [12, 22]) : DOWN_A,
    armB: view === 'side' ? arm([10, 18], [10, 22]) : DOWN_B,
    eyes: visibleBlink(req, f) ? 'closed' : 'open',
    mouth: 'none',
    held,
    itemBehind: view === 'up',
    twoHands: false,
    itemAt: null,
    forehand: false,
    toeTap: false,
    tapAt: null,
    kernelAt: null,
    crossFront: null,
  };
  const side = view === 'side';

  switch (pose) {
    case 'stand':
      if (f === 1) rig.hd = 1;
      break;
    case 'sit':
      rig.hd=f===1?1:0;
      rig.toeTap=f===3;
      if(f===2)rig.eyes='half';
      if(view==='down'){
        rig.armA=arm([6,18],[6,21],[8,22]);
        rig.armB=arm([16,18],[17,21],[14,22+(f===1?1:0)]);
      }else if(side){
        rig.armA=arm([12,18],[12,21],[8,22]);
        rig.armB=arm([10,18],[9,21],[7,22]);
      }
      break;
    case 'walk':
    case 'run': {
      const run = pose === 'run';
      // Contact, compression, passing knee and lift, mirrored at half stride.
      // The leading arm opposes the leading foot. Side artwork faces left.
      const other=(f+4)%8;
      const swing=[-3,-2,0,2,3,2,0,-2];
      const lift=run?[0,0,-1,-2,-2,-3,-2,-1]:[0,0,0,0,0,-1,-2,-1];
      if(f%4===2||f%4===3)rig.ub--;
      if(f%4===1)rig.hd=1;
      if(side){
        const feet=run?[-4,-3,0,3,4,3,1,-2]:swing;
        rig.legA={dx:feet[f],dy:lift[f]};
        rig.legB={dx:feet[other],dy:lift[other]};
        const reach=(shoulder:number,k:number)=>{
          const dx=-swing[k], bend=Math.abs(dx)>1?1:0;
          return run?arm([shoulder,18],[shoulder+dx,21],[shoulder+dx-2,19-bend])
            :arm([shoulder,18],[shoulder+Math.sign(dx),20],[shoulder+dx,23-bend]);
        };
        rig.armA=reach(12,f);
        rig.armB=reach(10,other);
        if(run)rig.lean=-1;
      }else{
        const depth=run?[1,0,0,-1,-2,-3,-2,0]:[1,1,0,0,-1,-2,-1,0];
        rig.legA.dy=depth[f];
        rig.legB.dy=depth[other];
        const reach=(x:number,sign:number,k:number)=>{
          const forward=Math.round(swing[k]*(run?.85:.55));
          return arm([x,18],[x+sign,20],[x+(run?-sign:0),22-forward]);
        };
        rig.armA=reach(6,-1,f);
        rig.armB=reach(16,1,other);
      }
      break;
    }
    case 'type': {
      const up = f % 2 === 0;
      if (view === 'up') {
        rig.armA = arm([7, 19], [5, 21], [6, 18 + (up ? -1 : 0)]);
        rig.armB = arm([15, 19], [17, 21], [16, 18 + (up ? 0 : -1)]);
      } else if (view === 'down') {
        rig.armA = arm([6, 18], [6, 21], [8, 22 + (up ? 0 : 1)]);
        rig.armB = arm([16, 18], [16, 21], [14, 22 + (up ? 1 : 0)]);
      } else {
        rig.armB = arm([10, 18], [9, 21], [6, 21 + (up ? 0 : -1)]);
        rig.armA = arm([12, 18], [11, 21], [7, 21 + (up ? -1 : 0)]);
      }
      break;
    }
    case 'sleep':
      rig.hd = f === 0 ? 2 : 3;
      rig.eyes = 'closed';
      if (view === 'down') {
        rig.armA = arm([6, 18], [7, 21], [9, 22]);
        rig.armB = arm([16, 18], [15, 21], [13, 22]);
      }
      break;
    case 'raise_hand': {
      const wave = f === 1 ? 1 : 0;
      if (side) {
        rig.armB = arm([10, 18], [5, 17], [2, 14], [2 - wave, 6 + wave]);
      } else {
        rig.armB = arm([16, 18], [21, 16], [21, 11], [20 + wave, 6 + wave]);
      }
      rig.mouth = view === 'down' && f === 0 ? 'open' : 'none';
      break;
    }
    case 'talk':
      rig.mouth = f === 0 ? 'open' : 'none';
      // Settle the chin as the gesturing arm drops. Keep the speaking
      // frame aligned with held items and with the seated lip anchor.
      if(f===1)rig.hd++;
      if (side) {
        rig.armB = arm([10, 18], [9, 21], f === 0 ? [6, 19] : [7, 21]);
      } else if (f === 0) {
        rig.armB = arm([16, 18], [17, 21], [18, 19]);
      } else {
        rig.armA = arm([6, 18], [5, 21], [4, 19]);
      }
      break;
    case 'stretch':
      rig.eyes = 'closed';
      rig.mouth = view === 'down' ? 'open' : 'none';
      if (f === 1) rig.ub -= 1;
      if (side) {
        rig.armB = arm([10, 18], [5, 17], [2, 13], [2, f === 0 ? 4 : 3]);
        rig.armA = arm([12, 18], [20, 14], [20, f === 0 ? 4 : 3]);
      } else {
        rig.armA = arm([6, 18], [1, 16], [1, 10], f === 0 ? [2, 5] : [1, 4]);
        rig.armB = arm([16, 18], [21, 16], [21, 10], f === 0 ? [20, 5] : [21, 4]);
      }
      break;
    case 'read': {
      rig.held = held === 'none' ? 'book' : held;
      if (f === 1) rig.hd = 1;
      break;
    }
    case 'play':
      rig.held = 'paddle';
      rig.forehand = f === 1;
      if (side) {
        rig.armB = f === 0 ? arm([10, 18], [13, 22], [15, 23]) : arm([10, 18], [7, 21], [4, 20]);
      } else {
        rig.armB = f === 0 ? arm([16, 18], [18, 22], [19, 23]) : arm([16, 18], [17, 22], [13, 23]);
      }
      break;
    case 'use': {
      const p = f === 1 ? 1 : 0;
      if (view === 'up') rig.armB = arm([16, 18], [17, 15], [16, 12 - p]);
      else if (view === 'down') rig.armB = arm([16, 18], [16, 21], [14, 23 + p]);
      else rig.armB = arm([10, 18], [8, 20], [5 - p, 20]);
      break;
    }
    case 'wait':
      waitRig(rig, view, f, held);
      break;
    case 'drink': {
      if (held === 'none') rig.held = 'coffee';
      const up = f === 1;
      if (side) rig.armB = up ? arm([10, 18], [9, 21], [7, 19]) : arm([10, 18], [10, 21], [8, 21]);
      else if (view === 'down') rig.armB = up ? arm([16, 18], [17, 21], [14, 19]) : arm([16, 18], [17, 21], [16, 21]);
      else rig.armB = up ? arm([16, 18], [18, 17], [16, 14]) : arm([16, 18], [17, 21], [16, 21]);
      break;
    }
    case 'cheer':
      cheerRig(rig, view, f);
      break;
    case 'laugh':
      laughRig(rig, view, f);
      break;
    case 'game':
      gameRig(rig, view, f);
      break;
    case 'rps':
      rpsRig(rig, view, f, held);
      break;
    case 'groom':
      groomRig(rig, view, f, held);
      break;
    case 'sulk':
      sulkRig(rig, view, f);
      break;
  }

  // Itens segurados: braços e posição do item (exceto poses que já posicionam a mão).
  const h = rig.held;
  if (h !== 'none' && !rig.itemAt && !OWN_HANDS.has(pose)) {
    if (TWO_HANDED.has(h) || pose === 'read') {
      rig.twoHands = true;
      if (side) {
        rig.armB = arm([10, 18], [10, 21], [7, 21]);
        rig.armA = arm([12, 18], [12, 21], [8, 20]);
      } else {
        rig.armA = arm([6, 18], [6, 20], [8, 21]);
        rig.armB = arm([16, 18], [16, 20], [14, 21]);
      }
    } else if (pose !== 'type' && pose !== 'use' && pose !== 'sleep' && pose !== 'talk') {
      // Copo, garrafa ou raquete numa mão só, braço dobrado à frente.
      if (side) rig.armB = arm([10, 18], [10, 21], [8, 21]);
      else rig.armB = arm([16, 18], [17, 21], [16, 21]);
    }
  }
  if (h === 'paddle' && pose !== 'play') rig.held = pose === 'stand' || pose === 'walk' || pose === 'run' ? 'paddle' : 'none';
  // Longer standing legs without moving the feet, seat, or held item
  // relative to the hands. Leave headroom for tall headwear in motion.
  if(!seated && (pose==='stand'||pose==='walk'||pose==='run'||pose==='talk'||pose==='raise_hand')){
    const tall=finish(req.appearance.accessory)>=9||finish(req.appearance.hairStyle)>0||
      ['bun','mohawk','spiky','afro','pigtails'].includes(cut(req.appearance.hairStyle));
    rig.ub-=tall?1:2;
    if(tall)rig.ub=Math.max(-2,rig.ub);
  }
  return rig;
}

/**
 * Pose 'wait' (esperando um shell terminar): sentado e recostado 1px para trás — para cima de frente
 * (o encosto fica ao norte), para baixo de costas (encosto ao sul) e para trás no perfil.
 * - Com pipoca: balde no colo/abraçado e a mão alternando entre o balde (quadro 0) e a boca (1).
 *   De costas o balde fica apoiado ao lado do quadril (fora do encosto) para continuar legível.
 * - Sem item: braços cruzados, dedos batendo no braço e a ponta do pé batendo; olhar entediado.
 * - Outros itens: como 'sit' segurando o item (a lógica genérica de itens cuida dos braços).
 */
function waitRig(rig: Rig, view: HeadView, f: number, held: HeldItem): void {
  if (view === 'down') rig.ub -= 1;
  else if (view === 'up') rig.ub += 1;
  else rig.lean = 1;
  const eat = f === 1;
  if (held === 'popcorn') {
    rig.itemBehind = false;
    if (view === 'down') {
      // Balde abraçado colado ao queixo: a desk_back (verso do monitor) esconde o sprite a partir de
      // y≈26, então pipoca, aro e três listras precisam caber acima disso. A mão vai da lateral do
      // balde (mastigando, boca aberta) até a boca (cobrindo-a, com uma pipoca entre os dedos).
      rig.itemAt = [9, 17];
      rig.armA = arm([6, 18], [6, 21], [9, 21]);
      rig.armB = eat ? arm([16, 18], [17, 20], [12, 17]) : arm([16, 18], [16, 20], [15, 20]);
      rig.mouth = eat ? 'none' : 'open';
      if (eat) rig.kernelAt = [11, 16];
    } else if (view === 'up') {
      // De costas: balde ao lado do quadril esquerdo; o braço esquerdo mergulha nele e leva à boca
      // (a mão some atrás da cabeça, o cotovelo aparece para fora).
      rig.itemAt = [1, 18];
      rig.armB = arm([16, 18], [16, 22]);
      rig.armA = eat ? arm([6, 18], [3, 16], [6, 13]) : arm([6, 18], [4, 20], [3, 18]);
    } else {
      // Perfil (virado à esquerda): balde no colo, à frente da barriga.
      rig.itemAt = [3, 18];
      rig.armA = arm([12, 18], [12, 21], [8, 22]);
      rig.armB = eat ? arm([10, 18], [9, 21], [6, 17]) : arm([10, 18], [10, 21], [6, 19]);
      rig.mouth = eat ? 'none' : 'open';
      if (eat) rig.kernelAt = [6, 15];
    }
    return;
  }
  if (held !== 'none') return;
  // Braços cruzados, batendo os dedos (no 2º quadro a mão de cima sobe 1px) e o pé.
  const lifted = f === 1;
  rig.eyes = 'half';
  rig.toeTap = lifted;
  const tap = lifted ? -1 : 0;
  if (view === 'down') {
    rig.crossFront = lifted ? 1 : 0;
  } else if (view === 'up') {
    // De costas só aparecem os cotovelos para fora; a ponta dos dedos bate no braço esquerdo.
    rig.armA = arm([6, 18], [4, 20], [6, 22]);
    rig.armB = arm([16, 18], [18, 20], [16, 22]);
    rig.tapAt = [3, 19 + tap];
  } else {
    rig.armA = arm([12, 18], [12, 21], [9, 21]);
    rig.armB = arm([10, 18], [10, 21], [7, 20 + tap]);
  }
}

// ---------------------------------------------------------------- vida social

/**
 * 'cheer' (comemorando): os dois braços para o alto em V com os punhos fechados e a boca aberta.
 * No quadro 1, pulinho (o corpo inteiro sobe 2 px; sentado, só um quique) e olhos de alegria.
 * De perfil o braço de trás passa por trás da cabeça e aparece acima dela.
 */
function cheerRig(rig: Rig, view: HeadView, f: number): void {
  const jump = f === 1;
  rig.mouth = 'open';
  if (jump) rig.eyes = 'happy';
  if (jump) {
    if (rig.seated) rig.ub -= 1;
    else {
      rig.ub -= 2;
      rig.legA = { dx: 0, dy: -2 };
      rig.legB = { dx: 0, dy: -2 };
    }
  }
  // Punhos acima do topo da cabeça: sentado de costas (sofá diante da TV) só a cabeça e as mãos
  // passam do encosto.
  if (view === 'side') {
    rig.armB = arm([10, 18], [5, 17], [2, 13], jump ? [1, 3] : [2, 4]);
    rig.armA = jump ? arm([12, 18], [20, 14], [20, 3]) : arm([12, 18], [19, 14], [20, 5]);
    return;
  }
  rig.armA = arm([6, 18], [1, 15], [1, 10], jump ? [1, 3] : [2, 5]);
  rig.armB = arm([16, 18], [21, 15], [21, 10], jump ? [21, 3] : [20, 5]);
}

/**
 * 'laugh' (gargalhando): olhos fechados em arco, boca larga, uma mão na barriga e o corpo
 * sacudindo 1 px; no quadro 1 a outra mão bate na coxa e, de perfil, o corpo dobra para a frente.
 */
function laughRig(rig: Rig, view: HeadView, f: number): void {
  rig.eyes = 'happy';
  rig.mouth = f === 0 ? 'wide' : 'open';
  if (f === 0) rig.ub -= 1;
  if (view === 'side') {
    rig.lean = f === 0 ? 1 : -1;
    rig.armB = arm([10, 18], [10, 21], [7, 22]);
    rig.armA = f === 0 ? arm([12, 18], [12, 22]) : arm([12, 18], [11, 21], [9, 23]);
    return;
  }
  if (view === 'up') {
    // De costas: cotovelos para fora (as mãos estão na barriga, escondidas pelo corpo).
    rig.armA = arm([6, 18], [4, 21], [7, 22]);
    rig.armB = arm([16, 18], [18, 21], [15, 22]);
    return;
  }
  rig.armB = arm([16, 18], [17, 21], [14, 22]);
  rig.armA = f === 0 ? arm([6, 18], [6, 22]) : arm([6, 18], [5, 21], [4, 23]);
}

/**
 * 'game' (videogame): controle nas duas mãos à frente do peito, polegares alternando (uma mão sobe
 * 1 px a cada quadro). De perfil o corpo inclina para a tela; de costas só os cotovelos para fora,
 * mexendo — o controle fica escondido pelo corpo.
 */
function gameRig(rig: Rig, view: HeadView, f: number): void {
  rig.held = 'controller';
  rig.twoHands = true;
  const a = f === 0 ? 0 : 1;
  const b = 1 - a;
  if (view === 'down') {
    rig.itemAt = [9, 20];
    rig.armA = arm([6, 18], [6, 20], [8, 20 + a]);
    rig.armB = arm([16, 18], [16, 20], [15, 20 + b]);
    return;
  }
  if (view === 'side') {
    rig.lean = -1;
    rig.itemAt = [3, 19];
    rig.armA = arm([12, 18], [11, 21], [7, 20 + a]);
    rig.armB = arm([10, 18], [10, 21], [6, 20 + b]);
    return;
  }
  rig.held = 'none';
  rig.twoHands = false;
  rig.armA = arm([6, 18], [4, 20], [7, 21 + a]);
  rig.armB = arm([16, 18], [18, 20], [15, 21 + b]);
}

/**
 * 'rps' (pedra-papel-tesoura). Sem gesto: o punho sobe (quadro 0, gritando) e desce (1) na
 * contagem. Com gesto: braço estendido para o adversário mostrando a mão — de perfil para a frente,
 * de frente diante do peito e de costas para o lado (para continuar legível).
 */
function rpsRig(rig: Rig, view: HeadView, f: number, held: HeldItem): void {
  const reveal = GESTURES.has(held);
  rig.held = reveal ? held : 'rock';
  rig.itemBehind = false;
  if (!reveal) {
    const up = f === 0;
    if (view !== 'up') rig.mouth = up ? 'open' : 'none';
    if (view === 'side') {
      rig.armB = up ? arm([10, 18], [5, 17], [3, 12]) : arm([10, 18], [6, 18], [3, 16]);
      rig.armA = arm([12, 18], [12, 22]);
    } else if (view === 'down') {
      rig.armB = up ? arm([16, 18], [20, 16], [20, 11]) : arm([16, 18], [19, 19], [20, 16]);
      rig.armA = arm([6, 18], [5, 21], [6, 22]);
    } else {
      rig.armB = up ? arm([16, 18], [19, 15], [20, 11]) : arm([16, 18], [19, 18], [20, 15]);
      rig.armA = arm([6, 18], [6, 22]);
    }
    return;
  }
  // Reserve the entire fan of fingers plus one outline pixel at either edge.
  const bob = f === 1 ? -1 : 0;
  if (view === 'side') {
    rig.armB = arm([10, 18], [7, 19], [5, 20 + bob]);
    rig.armA = arm([12, 18], [12, 22]);
  } else if (view === 'down') {
    rig.armB = arm([16, 18], [16, 20], [13, 22 + bob]);
    rig.armA = arm([6, 18], [6, 22]);
  } else {
    rig.armB = arm([16, 18], [20, 20], [18, 17 + bob]);
    rig.armA = arm([6, 18], [6, 22]);
  }
}

/**
 * 'groom' (diante do espelho): uma mão perto do rosto/cabelo indo e voltando. De costas (o normal,
 * virado para o espelho) o cotovelo fica levantado para fora e a mão aparece na lateral da cabeça;
 * de frente a mão passa o batom/pente na altura da boca/cabelo.
 */
function groomRig(rig: Rig, view: HeadView, f: number, held: HeldItem): void {
  rig.itemBehind = false;
  const comb = held === 'comb';
  if (view === 'up') {
    rig.armB = f === 0 ? arm([16, 18], [20, 15], [18, 11]) : arm([16, 18], [20, 14], [17, 9]);
    return;
  }
  if (view === 'side') {
    // Approach the hair from outside the glasses, and the lips from below.
    rig.armB = comb
      ? arm([10, 18], [5, 17], [2, 13], f === 0 ? [3, 9] : [4, 7])
      : arm([10, 18], [8, 21], f === 0 ? [4, 17] : [3, 17]);
    return;
  }
  rig.armB = comb
    ? arm([16, 18], [20, 14], f === 0 ? [19, 9] : [18, 7])
    : arm([16, 18], [17, 20], f === 0 ? [14, 17] : [13, 17]);
}

/** 'sulk' (chateado): ombros caídos, cabeça baixa, olhos semicerrados e braços pendurados. */
function sulkRig(rig: Rig, view: HeadView, f: number): void {
  rig.eyes = f?'closed':'half';
  rig.mouth = 'frown';
  rig.hd = f === 0 ? 1 : 2;
  if (!rig.seated) rig.ub += 1;
  if (view === 'side') {
    rig.lean = -1;
    // The bowed head puts the near cheek at shoulder height.
    // Let the sleeve hang behind the tear instead of painting over it.
    rig.armB = f ? arm([12,18],[11,22],[9,21]) : arm([12,18],[12,20],[11,22]);
    rig.armA = arm([12, 18], [12, 22]);
    return;
  }
  rig.armA = f && view==='down'?arm([6,18],[4,21],[7,18]):arm([6, 18], [7, 22]);
  rig.armB = arm([16, 18], [15, 22]);
}

/**
 * Braços cruzados de frente (pixel a pixel: com mangas compridas o pincel 2x2 some na blusa).
 * O antebraço direito da tela passa por cima (linha clara + base), o outro aparece por baixo
 * (linha escura); a mão de cima segura o braço esquerdo e bate os dedos; a de baixo espia à direita.
 */
function drawCrossedArms(dc: Dc, sleeveCol: Ramp, sleeve: number, fingersUp: boolean): void {
  const { b, p, r } = dc;
  const y = r.ub;
  const sl = sleeveCol;
  const fa = sleeve < 4 ? p.skin : sl; // antebraço: pele em mangas curtas
  const sk = p.skin;
  // Tudo bem alto no peito: atrás da desk_back só ~4 px do tronco ficam à mostra.
  // Braços (ombro -> cotovelo) dos dois lados.
  for (let yy = 18; yy <= 20; yy++) {
    b.set(6, yy + y, yy === 20 ? sl.dk : sl.base);
    b.set(7, yy + y, sl.dk);
    b.set(16, yy + y, sl.base);
    b.set(17, yy + y, yy === 20 ? sl.dd : sl.dk);
  }
  // Antebraço de baixo (só a borda inferior aparece) e a mão escondida espiando à direita.
  b.hline(8, 15, 21 + y, fa.dk);
  b.set(16, 21 + y, sk.base);
  b.set(17, 21 + y, sk.dk);
  // Antebraço de cima, do cotovelo direito até a mão sobre o braço esquerdo.
  b.hline(8, 17, 19 + y, fa.lt);
  b.hline(8, 17, 20 + y, fa.base);
  b.set(17, 20 + y, fa.dk);
  b.set(12, 20 + y, fa.dk); // dobra onde os antebraços se cruzam
  // Mão sobre o braço esquerdo; nos quadros ímpares os dedos sobem (batendo).
  const hy = fingersUp ? 18 : 19;
  b.set(5, hy + y, sk.lt);
  b.set(6, hy + y, sk.base);
  b.set(5, hy + 1 + y, sk.base);
  b.set(6, hy + 1 + y, sk.dk);
  b.set(7, 19 + y, sk.base);
  b.set(7, 20 + y, sk.dk);
}

// ---------------------------------------------------------------- desenho

/** Contexto de desenho: buffer + paleta + rig. */
interface Dc {
  fineFrame?: boolean;
  design: Appearance;
  spark: boolean;
  covered: boolean;
  sway: number;
  b: PixelBuf;
  a: Appearance;
  p: CharPal;
  r: Rig;
}

function hairPalette(p: CharPal, buzz: boolean): Palette {
  const h = p.hair;
  if (buzz) {
    const b = mix(h.base, p.skin.base, 0.3);
    return { o: b, h: mix(h.lt, p.skin.base, 0.3), H: mix(h.hi, p.skin.base, 0.35), d: mix(h.dk, p.skin.base, 0.2), D: h.dd, z: p.shaved, k: p.skin.hi };
  }
  return { o: h.base, h: h.lt, H: h.hi, d: h.dk, D: h.dd, z: p.shaved, k: p.skin.hi };
}

function stampTpl(dc: Dc, tpl: Tpl, pal: Palette, dy: number, textured = false): void {
  const { b } = dc;
  const ox = HX + tpl.x + dc.r.lean;
  const oy = HY + tpl.y + dy;
  const first=dc.covered?Math.max(0,5-tpl.y):0;
  if (!textured) {
    b.stamp(first?tpl.rows.slice(first):tpl.rows, ox, oy+first, pal);
    return;
  }
  // Textura de cachos: pontilhado determinístico nas áreas de base.
  for (let r = first; r < tpl.rows.length; r++) {
    const row = tpl.rows[r];
    for (let i = 0; i < row.length; i++) {
      let ch = row[i];
      if (ch === '.' || ch === ' ') continue;
      if (ch === 'o') {
        const k = (i * 5 + (tpl.y + r) * 3) % 7;
        if (k === 0) ch = 'd';
        else if (k === 3 && r < tpl.rows.length / 2) ch = 'h';
      }
      b.set(ox + i, oy + r, pal[ch]);
    }
  }
}

// One head-local coordinate system for all directions, expressions and gear.
// The template owns only the skin silhouette. Ink the eyes once after the
// fringe, then fit open frames around the eyes. Mouth goes above the beard.
function lowerRims(dc:Dc,x:number,y:number,side:boolean){
  const {a,b,p}=dc;
  // The lens bottom shares the cheek row with whiskers and freckles.
  // Lay it under those marks so no beard or tear is erased.
  if(a.accessory==='glasses'){
    const edition=finish(dc.design.accessory);
    const metal=mix(p.item.base,edition===3||edition===7?'#ffc472':'#86b3ce',.55);
    for(const mid of side?[3]:[4,9])b.rect(x+mid-1,y+12,3,1,metal);
  }
}

function drawHead(dc:Dc, facingRight=false){
  const {b,p,r,a}=dc;
  const tpl=HEAD_BASE[r.view];
  const x=HX+r.lean,y=HY+r.ub+r.hd;
  const s=p.skin;
  b.stamp(tpl.rows,x+tpl.x,y+tpl.y,{s:s.base,S:s.dk,L:s.lt,r:s.dk});
  if(r.view==='up')return;
  const side=r.view==='side';
  const blush=mix(s.base,'#e87965',.33);
  const mid=mix(s.base,s.dk,.54);
  // Round the jaw, taper the cheeks and carry the light over the bridge.
  // Temple shade follows the face, independent of hair dye and headwear.
  const warm=mix(s.base,'#ffe0b6',.18);
  const temple=mix(s.dk,s.base,.46);
  b.rect(x+(side?2:4),y+6,side?3:5,2,warm);
  b.rect(x+(side?6:11),y+7,1,6,temple);
  b.rect(x+(side?1:2),y+8,1,4,warm);
  // HEAD_BASE ends one row below the lips, directly above the collar.
  // Shade that contour in place. Only authored beards extend past it.
  b.rect(x+(side?2:4),y+14,5,1,mix(s.base,s.dk,.22));
  if(side){
    b.rect(x+1,y+11,1,2,s.lt);
    b.set(x,y+11,s.lt);
    b.set(x+1,y+12,mid);
    b.rect(x+4,y+12,2,1,blush);
    b.stamp(['.h.','hds','.ds'],x+8,y+10,{h:s.lt,d:s.dk,s:s.base});
  }else{
    for(const i of [0,13])b.set(x+i,y+11,blush);
    b.rect(x+2,y+12,2,1,blush);
    b.rect(x+10,y+12,2,1,blush);
    for(const edge of [1,12]){
      b.set(x+edge,y+9,mid);
      b.set(x+edge,y+11,mid);
    }
    b.rect(x+5,y+12,3,1,warm);
    b.set(x+7,y+12,mid);
    b.set(x+9,y+13,temple);
    b.set(x+3,y+13,warm);
  }
  if(!dc.fineFrame)lowerRims(dc,x,y,side);
  const mark=finish(a.skinDetail);
  if(mark&&a.skinDetail)cheekArt(b,cut(a.skinDetail),mark,x,y,side?(facingRight?'right':'left'):'down',s);
  if(a.facialHair && a.facialHair!=='none'){
    whiskerArt(b,a.facialHair,finish(dc.design.facialHair),x,y,p.hair,s,side,r.hd);
  }
}

// Ink the lips after the fringe and beard. Reserve row 12 for moustaches
// and lens rims. Both open shapes stay inside the jaw in profile.
function drawMouth(dc:Dc,x:number,y:number,side:boolean){
  const {b,p,a,r}=dc;
  const u=x+(side?2:6),v=y+13;
  const lip=mix(p.skin.dd,a.look==='f'?'#8b2645':'#541f32',.69);
  const shadow=mix(lip,'#2c142b',.64);
  const pal={d:shadow,o:p.mouthOpen,t:'#dd7980',s:'#a44755',l:lip};
  // Paint only the mouth itself. A second skin strip below it would
  // erase the centre of the beard and read as another chin.
  if(r.mouth==='wide'){
    b.stamp(side?['doo','.ot']:['oooo','dtsd'],u-1,v,pal);
  }else if(r.mouth==='open'){
    if(r.eyes==='happy'){
      b.stamp(side?['oo','ts']:['dood','.ts.'],u-(side?0:1),v,pal);
    }else{
      b.stamp(side?['oo','s.']:['oo','sd'],u,v,pal);
    }
  }else if(r.mouth==='frown'){
    b.stamp(side?['.ld','d..']:['.dd.','l..l'],u-1,v,pal);
  }else{
    // Leave the lip line legible against a dark moustache.
    const closed=a.facialHair==='beard'||a.facialHair==='mustache'
      ? mix(lip,p.skin.base,.18) : lip;
    b.rect(u,v,side?1:2,1,closed);
    if(!a.facialHair||a.facialHair==='none'){
      // Keep the relaxed smile on one row, leaving the chin unbroken.
      b.set(u+(side?1:2),v,mix(lip,p.skin.base,.58));
      if(!side)b.set(u-1,v,mix(lip,p.skin.base,.78));
    }
  }
}

function drawTears(dc:Dc){
  const {b,r,a}=dc;
  if(r.view==='up')return;
  const side=r.view==='side';
  const rim=a.accessory==='glasses'||a.accessory==='sunglasses';
  const x=HX+r.lean,y=HY+r.ub+r.hd+(rim?13:12);
  const pal={h:'#e4faff',a:'#70d6ff',d:'#338bce'};
  for(const col of side?[5]:[3,10]){
    if(r.eyes==='half'){
      b.stamp(['h','a'],x+col,y,pal);
    }else if(side||col===10){
      // The drop separates from the lid and falls toward the collar.
      // Keep its glint off the mouth even in a turned profile.
      b.stamp(['a','h','d'],x+col,y,pal);
      b.stamp(['h','a'],x+col+1,y+4,pal);
    }
  }
}

function drawExpression(dc:Dc){
  const {b,p,r,a}=dc;
  if(r.view==='up')return;
  const side=r.view==='side',x=HX+r.lean,y=HY+r.ub+r.hd;
  drawMouth(dc,x,y,side);
  const ink=mix(p.hair.dd,'#241a31',.82);
  const brow=mix(p.hair.dk,p.skin.base,.52);
  const n=finish(a.eyeStyle);
  const framed=a.accessory==='glasses'||a.accessory==='sunglasses';
  const sad=r.mouth==='frown';
  // Fit the fringe above the brow, even with thick curls and dark frames.
  // Leave the temples intact so the arms still tuck behind the hair.
  if(framed){
    b.rect(x+2,y+7,side?4:10,1,p.skin.base);
  }
  // A continuous strip of skin separates the hairline from the lids.
  // Brows and the glasses brow bar are composited onto it afterwards.
  for(const mid of side?[3]:[4,9])b.rect(x+mid-1,y+8,3,1,p.skin.base);
  // Re-establish the nose and upper cheek after the fringe. A narrow
  // highlight stays between the eyes, above the moustache and mouth.
  if(!side){
    // Leave two skin columns between the eyes, even with swept fringes.
    b.rect(x+6,y+8,2,3,p.skin.base);
    b.set(x+6,y+11,mix(p.skin.base,'#ffe7c0',.18));
    b.set(x+7,y+11,mix(p.skin.dk,p.skin.base,.22));
  }
  for(const i of side?[3]:[4,9]){
    const u=x+i,dir=i===9?1:-1;
    if(n&&a.eyeStyle){
      irisArt(b,cut(a.eyeStyle),n,u,y+10,dir,a.eyes,p.hair,p.skin,r.eyes,side,framed,sad);
      continue;
    }
    // Clear the same aperture in every expression, including blinks.
    b.rect(u-1,y+9,3,3,p.skin.base);
    const top=y+(framed?7:8);
    b.set(u,top-Number(sad),brow);
    b.set(u+dir,top,brow);
    if(r.eyes==='happy')b.set(u-dir,top,brow);
    if(r.eyes==='happy'||r.eyes==='closed'){
      b.set(u,y+(r.eyes==='happy'?10:11),ink);
      b.set(u-1,y+11,ink);
      b.set(u+1,y+11,ink);
      continue;
    }
    // Keep a dark pupil even for dark skin. One catchlight sits beside
    // the pupil rather than replacing it with a bright rectangle.
    const half=r.eyes==='half';
    if(half)b.rect(u-1,y+10,3,1,ink);
    else{
      b.set(u,y+9,ink);
      b.set(u+dir,y+9,mix(ink,p.skin.base,.23));
      b.set(u-dir,y+9,mix(ink,p.skin.base,.81));
      b.set(u-dir,y+10,mix(p.skin.lt,'#ffefd9',.64));
      b.set(u+dir,y+10,mix(p.skin.lt,'#fff4de',.9));
      b.set(u,y+10,'#1d1826');
      b.set(u+dir,y+11,mix(a.eyes,ink,.56));
    }
    b.set(u,y+11,a.eyes);
  }
}

// Details use the same head, waist and foot anchors as the silhouette. They
// are baked once per cached sprite, beneath hands, hair and held objects.
const toppers=[
  ['...iii...','..iyyyi..','.ioyiyi..','..iyyyiyi','..iyywyi.','...iiii..'],
  ['...ii....','.iiwwii..','iwwwyywi.','iwwyyoywi','.iwwwwwi.','..iiiii..'],
  ['....r....','.iiiyiii.','ioyyyyyoi','.iiiiiii.','ioyyyyyoi','.iiiiiii.'],
  ['r.r...r.r','rrr.w.rrr','.riwiwir.','..rrrrr..','.rriirr..','r.r...r.r'],
  ['...iii...','..iwhhi..','.ihhhhai.','iiiaaaiii','wgwgwgwgw','.iiiiiii.'],
  ['.ooooooo.','oyyyyyyyo','oywyyywyo','.yyiyiyy.','.yyyiyyy.','.ooooooo.'],
  ['.ggg.....','gwhgg.ggg','.ggghghwg','....gggg.','....g....','....g....'],
  ['.i.....i.','.iaiiiai.','iaaawaaai','iaiawaiai','iwwwrwwwi','.iiiiiii.'],
  ['..y.y.y..','..yyyyy..','..iiiii..','.iwhhaai.','.ihhaaai.','iaaaaaaai'],
  ['.ooooooo.','.yyyyyyy.','..yryry..','..yyryy..','...yyy...','....y....'],
] as const;
// Device shells attach to the band. Pendants hang from the earlobe.
// Their highlights stay on the fittings and never touch a lens or pupil.
// Outer hinge to nose, mirrored for the other eye. The central 3x3
// opening belongs entirely to drawExpression, including during blinks.
// Columns 0–1 are the hinge and temple. Columns 2–4 sit over
// the eye, never inside it. The bridge joins the two upper rims.
const frames=[
  ['..hdd','.d...','ad...','.d...'],
  ['hdaaa','md...','.d...','.d...'],
  ['..hmm','am...','.d...','.d...'],
  ['ghhgg','.g...','gd...','.g...'],
  ['hdamm','.d...','.d...','.m...'],
  ['.hmdd','ad...','am...','.d...'],
  ['.haam','.d...','ad...','.d...'],
  ['..ghg','ag...','ad...','.g...'],
  ['ghamm','gm...','ad...','.d...'],
];
const cups=[
  ['.mm..','hhad.','hamd.','maad.','.dd..'],
  ['.aaa.','hmmad','hammd','haamd','mmmad','.ddd.'],
  ['..g..','.ghg.','ghdhg','.gag.','..m..'],
  ['mmmmm','ahhhd','amdmd','amdmd','ahhhd','.ddd.'],
  ['hhham','amgmd','amgmd','amgmd','amgmd','mmmmm'],
  ['....h','.hhha','hamm.','hagD.','mamd.','.dd..'],
  ['h...h','ah.ha','mahmm','mgagd','.amd.','..d..'],
  ['.ggg.','hmmmd','amhad','ammmd','.ggg.'],
  ['.hhh.','hgggd','gDhDg','maagd','.mgm.','..d..'],
];
// A cup seen edge-on has its own cushion, shell and outer highlight.
// The profile view shows the full five-column face of the driver.
const cupEdges=[
  ['.mm.','hha.','hamd','mam.','.dd.'],
  ['.aa.','hmad','hamd','haad','mmad','.dd.'],
  ['.g..','ghg.','gdhg','gag.','.m..'],
  ['mmmm','ahhd','ammd','ammd','ahhd','.dd.'],
  ['hhhm','agmd','agmd','agmd','agmd','mmmm'],
  ['...h','.hha','ham.','haD.','mad.','.d..'],
  ['h..h','ahha','mahm','mgad','.ad.','.d..'],
  ['.gg.','hmmd','ahad','ammd','.gg.'],
  ['.hh.','hggd','gDDg','maad','.mg.','.d..'],
];
const pendants=[
  ['..g..','..h..','..a..'],
  ['..g..','..m..','..h..','.gaa.','..m..'],
  ['..g..','..h..','.hDa.','..m..'],
  ['..h..','.g.g.','.g.g.','.ggg.'],
  ['..g..','..m..','..h..','.haa.','.aam.','..d..'],
  ['..h..','.ggg.','.h.a.','..m..'],
  ['..g..','..a..','..g..','.hDh.','..g..','..h..'],
  ['..g..','.hah.','..m..','.g.g.','.a.a.','.h.h.'],
  ['..h..','..g..','.aDa.','.dad.','..g..'],
];
// Each crown has a distinct cut. The lowest seam ends above the brow.
const crowns=[
  ['....hhhhhh....','..hhaaaaaamm..','.haaaaaaaaamd.','.haaaaaaaaamd.','maaaaaaaaaaamd'],
  ['...hhhhhhhh...','.hhaaaaaaaamm.','haaaaaaaaaaamd','aaaaaaaaaaaamd','mmmmmmmmmmmmmd'],
  ['.....hhh......','...hhaaaam....','..haaaaaaamm..','.haaaaaaaaamd.','.aaaaaaaaaaad.'],
  ['....gggggg....','..hhaaaaaamm..','.haaaaaaaaamd.','.agggggggggga.','maaaaaaaaaaamd'],
  ['.h..........m.','.ah..hhhh..am.','.aghhaaaammgd.','.aaaaaaaaaaad.','maaaaaaaaaaamd'],
  ['.hhhhhhhhhh...','haaaaaaaaaamm.','haaaaaaaaammmm','maaaaaaaaaammd','.mmaaaaaaaamd.'],
  ['......hh......','....hhaamm....','..hhaaaaaamm..','.haaaaaaaaaam.','maaaaaaaaaaamd'],
  ['...hhhhhhhh...','..hggggggggm..','.haaaaaaaaamd.','maaaaaaaaaaamd','mggggggggggggd'],
  ['h............h','ah..........ha','aahhhhhhhhhham','amgaaaaaaaagmd','maaaaaaaaaaamd'],
];
const patches=[
  ['.w.','www','.w.'],['.g.','ggg','g.g'],['w.w','www','.w.'],
  ['.m.','mgm','.m.'],['g.g','.g.','...'],['ww.','.ww','..w'],
  ['.g.','gwg','.g.'],['m.m','mgm','mmm'],['w.w','...','.g.'],
];
function drawHat(dc:Dc,n:number){
  const {b,p,r,a}=dc, it=p.item;
  const x=HX+r.lean,y=HY+r.ub+r.hd;
  const side=r.view==='side',back=r.view==='up';
  const pal={a:it.base,m:it.dk,d:mix(it.dd,'#211731',.55),h:it.lt,g:'#ffbb55',w:'#fff4dd'};
  const knit=a.accessory==='beanie';
  const ornament=toppers[n-9];
  // The novelty emblem sits on a fitted cap, not directly on the hair.
  b.stamp(ornament?crowns[0]:crowns[n],x,y+1,pal);
  if(ornament){
    b.stamp(['...h......m...','..h........m..','.h..........m.'],x,y+2,pal);
  }
  if(knit){
    if(n===0||n===2||n===6)b.stamp(['.h.','hah','.m.'],x+5,Math.max(1,y-1),pal);
    b.stamp(['hhhhhhhhhhhhhm','amamamamamammd','mmmmmmmmmmmmmd'],x,y+5,pal);
    if(n===1||n===5)for(const u of [0,12])b.stamp(['aa','am','mm'],x+u,y+6,pal);
    if(!back)b.stamp(['ww','wg'],x+(side?2:9),y+5,pal);
  }else if(back){
    b.stamp(['mmaam....maamd','...mggmmmm....'],x,y+5,pal);
  }else{
    b.stamp(side?['..hhhhhaaaaamd','haaaaaammmmmm.','mmmmmm........']:
      ['.mhhhhhaaaaam.','haaaaaaaaaaaam','.mmmmmmmmmmmd.'],x-(side?2:0),y+5,pal);
    if(side)b.rect(x+11,y+5,2,1,it.dk);
  }
  if(ornament){
    // Leave the rear fastening exposed. Keep the badge above the brim.
    const u=x+(side?0:3);
    const v=Math.max(1,y);
    b.stamp(ornament,u,v,{i:'#221c37',y:'#ffda56',r:'#ff6359',o:'#c77839',
      g:'#60da7d',w:'#fff8df',h:it.hi,a:it.base},back);
    b.set(x+(side?10:12),y+4,dc.spark?'#fff7da':it.lt);
  }else if(!back)b.stamp(patches[n],x+(side?2:5),y+2,pal);
}

function earwear(dc:Dc,n:number){
  const {b,p,r,a}=dc;
  const x=HX+r.lean,y=HY+r.ub+r.hd,side=r.view==='side';
  const it=p.item;
  const pal={a:it.base,h:mix(it.hi,'#e1faff',.45),m:it.dk,d:mix(it.dd,'#151326',.65),g:'#ffce73',D:dc.spark?'#fff6ca':it.lt};
  if(a.accessory==='headphones'){
    if(side){
      b.stamp(['.hham','hamm.','ma...'],x+6,y+2,pal);
      b.rect(x+7,y+4,2,5,it.dk);
      b.rect(x+7,y+4,1,4,it.lt);
    }else{
      b.stamp(['...hhhaaaaa...','..ammmmmmmmd..','.am........md.'],x,y+1,pal);
      for(const u of [x+1,x+12])b.rect(u,y+4,1,5,it.dk);
    }
    // Attach the yokes to the band. Keep the inner shell outside the cheek.
    const sockets=side?[8]:[1,12];
    for(const u of sockets){
      const outward=u===1?-1:1;
      const hinge=x+u;
      b.rect(hinge,y+6,1,3,n===2||n===7?pal.g:pal.m);
      if(n===1||n===4||n===6){
        b.rect(hinge+outward,y+5,1,4,pal.a);
        b.set(hinge+outward,y+5,pal.h);
      }
      const shell=(side?cups:cupEdges)[n];
      for(const [row,line] of shell.entries()){
        for(let i=0;i<line.length;i++){
          const key=line[i] as keyof typeof pal;
          if(!pal[key])continue;
          b.set(hinge+outward*i,y+8+row,pal[key]);
        }
      }
      if(n===4||n===7){
        for(let i=1;i<=3;i++)b.set(hinge+outward*i,y+11-(dc.spark?i%2:0),pal.D);
      }
    }
  }else{
    for(const u of side?[9]:[0,13]){
      const pendant=pendants[n];
      // Fixed stud with a moving lower link. The near side of a pendant
      // must not cross the jaw when the character changes direction.
      const outward=u===0?-1:1;
      for(const [row,line] of pendant.entries()){
        // The entire drop pivots from one fixed stud. With a one-pixel
        // sway and a one-pixel radius, the sprite still has outline space.
        const swing=row<2?0:Math.round(dc.sway*row/(pendant.length-1));
        const wide=line[1]!=='.'||line[3]!=='.';
        const reach=row?Math.max(wide?1:0,1+swing*outward):0;
        const cx=x+u+outward*reach;
        for(let i=0;i<line.length;i++){
          const key=line[i] as keyof typeof pal;
          if(!pal[key])continue;
          // Only the stud meets the lobe. The drop stays outside the jaw,
          // including the inward half of its swing.
          const px=cx+i-2;
          b.set(px,y+13+row,pal.d);
          b.set(px,y+12+row,pal[key]);
        }
      }
      if(dc.spark&&pendant.length>3)b.set(x+u,y+12,'#fff7dd');
    }
  }
}

function tailorWaist(dc:Dc) {
  const {a,b,p,r,design}=dc;
  const side=r.view==='side', back=r.view==='up';
  const n=finish(design.bottomStyle), u=side?9:8, v=24+r.ub;
  if(r.seated){
    lapArt(b,a.bottomStyle??'pants',n,side?8:u,side?v-1:v,p.bottom,p.acc,side);
    // Finish both shoes after lap trim, keeping the far foot behind
    // the near foot. The back view is hidden by the chair.
    const roll=r.toeTap?'toeUp':'flat';
    if(side){
      footwear(dc,6,30,true);
      footwear(dc,5,30,false,roll);
    }else if(!back){
      footwear(dc,8,30);
      footwear(dc,13,30,false,roll);
    }
    return;
  }
  waistDetail(b,a.bottomStyle??'pants',n,u,v,p.bottom,p.acc,r.view,dc.sway);
}

function drawHair(dc: Dc, layer: 'front' | 'back'): void {
  const style = cut(dc.a.hairStyle);
  const n=finish(dc.design.hairStyle);
  if(n){
    const {r}=dc;
    coiffure(dc.b,style,n,HX+r.lean,HY+r.ub+r.hd,dc.p.hair,r.view==='side',r.view==='up',
      dc.sway,layer,dc.covered);
    return;
  }
  const tpl=HAIR[style]?.[dc.r.view]?.[layer];
  if(!tpl)return;
  const pal=hairPalette(dc.p,style==='buzz');
  stampTpl(dc,tpl,{...pal,a:dc.a.accessory==='bow'?dc.p.item.base:shade(dc.a.top,.05)},
    dc.r.ub+dc.r.hd,TEXTURED.has(style));
}

function drawAccessory(dc: Dc): void {
  const { b, p, r, a } = dc;
  const ox = HX + r.lean;
  const oy = HY + r.ub + r.hd;
  const put = (cx: number, cy: number, col: string) => b.set(ox + cx, oy + cy, col);
  const it = p.item;
  const v = r.view;
  const edition=finish(dc.design.accessory);
  switch (a.accessory) {
    case 'glasses': {
      if(v==='up'){put(0,10,it.dk);put(13,10,it.dk);break}
      const alloy=mix(it.base,'#a8c9df',.63);
      const rim=mix(it.dk,'#212b42',.68);
      const brass=mix(it.base,'#ffce82',.74);
      const pal={d:rim,m:alloy,a:it.base,g:brass,h:dc.spark?'#fff5d8':'#c6f4ff'};
      const frame=frames[edition];
      const side=v==='side';
      for(const mid of side?[3]:[4,9]){
        const direction=mid>6?-1:1;
        for(let j=0;j<frame.length;j++)for(let i=0;i<5;i++){
          const key=frame[j][i] as keyof typeof pal;
          if(pal[key])put(mid+direction*(i-3),8+j,pal[key]);
        }
      }
      if(side){
        const metal=edition===3||edition===7?brass:alloy;
        b.rect(ox+5,oy+9,1,3,metal);
        b.rect(ox+6,oy+10,3,1,rim);
        put(6,10,metal);
      }else{
        // A two-pixel bridge leaves the skin between both eyes open.
        // Match the nose pads to the alloy, with a lighter half-rim.
        const post=edition===3||edition===7?brass:rim;
        put(6,8,alloy);
        put(7,8,post);
        const pad=mix(post,p.skin.base,edition===5||edition===6 ? .75 : .48);
        put(6,11,pad);
        put(7,11,pad);
      }
      break;
    }
    case 'sunglasses': {
      if(v==='up'){put(0,10,it.dd);put(13,10,it.dd);break}
      const pal={r:it.dd,d:mix(it.dd,'#151931',.68),m:mix(it.base,'#5180a7',.38),
        h:mix(it.lt,'#c7eaff',.6),s:mix(it.base,'#679ac2',.63)};
      for(const mid of v==='down'?[4,9]:[3]){
        b.stamp(['rrrrr','dhssm','dsmmd','.ddd.'],ox+mid-2,oy+8,pal);
      }
      if(v==='side')b.rect(ox+6,oy+9,3,1,it.dk);
      else for(const i of [1,12])put(i,9,it.dk);
      break;
    }
    case 'headphones':
    case 'earrings':
      earwear(dc,edition);
      break;
    case 'cap':
    case 'beanie':
      drawHat(dc,edition);
      break;
    case 'bow': {
      const side=v==='side';
      const knot=ox+(v==='up'?3:side?11:10);
      const top=oy+(side?3:2);
      const pal={a:it.base,h:it.hi,d:it.dd,m:it.dk,g:dc.spark?'#fff9cf':'#f9be55'};
      b.stamp(['.hh..ha.','haaddaaa','damggmad','.dd..dd.'],knot-3,top,pal,v==='up');
      const drift=side?0:dc.sway;
      b.stamp(['.ha..am.','am....md'],knot-3+drift,top+4,pal);
      break;
    }
    case 'none':
      break;
  }
}

// ----- corpo

/** Pincel 2x2 ao longo do caminho do braço: manga até `sleeve` pontos, depois pele; mão no fim. */
function drawArm(dc: Dc, a: Arm, sleeveCol: Ramp, sleeve: number, dim = 0, backShadow = false): void {
  const { b, p, r } = dc;
  const pts: [number, number][] = [];
  for (let i = 0; i < a.pts.length - 1; i++) {
    const [x0, y0] = a.pts[i];
    const [x1, y1] = a.pts[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = i === 0 ? 0 : 1; s <= steps; s++) {
      pts.push([Math.round(x0 + ((x1 - x0) * s) / Math.max(1, steps)), Math.round(y0 + ((y1 - y0) * s) / Math.max(1, steps))]);
    }
  }
  if (a.pts.length === 1) pts.push([a.pts[0][0], a.pts[0][1]]);
  const dy = r.ub;
  const lean = r.lean;
  const sk = dim ? ramp(shade(p.skin.base, -dim), 0.07) : p.skin;
  const sl = dim ? ramp(shade(sleeveCol.base, -dim), 0.08) : sleeveCol;
  if (backShadow) {
    // Linha de sombra atrás do braço (sobre o tronco) para separá-lo do corpo no perfil.
    const sep = shade(sleeveCol.dd, -0.06);
    for (const [x, y] of pts) {
      if (b.alpha(x + 2 + lean, y + dy) > 0) b.set(x + 2 + lean, y + dy, sep);
    }
  }
  const finishId=finish(dc.design.topStyle);
  pts.forEach(([x, y], i) => {
    const last = i === pts.length - 1;
    const isSleeve = i < sleeve && !last;
    const c = isSleeve ? sl : sk;
    b.set(x + lean, y + dy, c.base);
    b.set(x + 1 + lean, y + dy, c.dk);
    b.set(x + lean, y + 1 + dy, isSleeve && i === sleeve - 1 ? c.dk : c.base);
    b.set(x + 1 + lean, y + 1 + dy, c.dk);
    if(isSleeve)sleeveStitch(b,finishId,i,Math.min(sleeve,pts.length-1),x+lean,y+dy,sl,p.acc);
  });
  const [hx, hy] = pts[pts.length - 1];
  b.set(hx + lean, hy + dy, sk.lt);
  b.set(hx + 1 + lean, hy + dy, sk.base);
  b.set(hx + lean, hy + 1 + dy, sk.base);
  b.set(hx + 1 + lean, hy + 1 + dy, sk.dk);
}

function sleeveLength(a: Appearance): number {
  switch (a.topStyle) {
    case 'tshirt':
    case 'polo':
      return 2;
    case 'blouse':
      return 3;
    default:
      return 99;
  }
}

// Foot coordinates are supplied by the gait (including lift and side stride).
function footwear(dc:Dc,x:number,sole:number,dim=false,roll:'flat'|'toeUp'|'heelUp'='flat') {
  const {a,p,b,r}=dc;
  const n=finish(a.shoeStyle);
  const trim=n?mix(p.shoes.base,['#f9e3ae','#62e1b5','#aac5ff','#fa789c','#4ee5eb','#ff914e','#ce87ff','#bfef73'][n-1],dim?.44:.78):p.shoes.base;
  const right=r.view!=='side'&&x>=12;
  shoeProfile(b,cut(a.shoeStyle??'none'),n,right?x:x-1,sole,dim?ramp(p.shoes.dk,.08):p.shoes,trim,right,r.view,r.seated,roll);
}

function drawLegs(dc: Dc, garmentOnly = false): void {
  const { b, p, r, a } = dc;
  const pants = p.bottom;
  const style = a.bottomStyle ?? 'pants';
  const skinLeg = style !== 'pants';
  if (r.view === 'side') {
    drawLegsSide(dc, pants, skinLeg);
    return;
  }
  if (r.seated) {
    if (r.view === 'down') {
      // Colo (coxas em direção à câmera) e pontas dos sapatos.
      const y0 = 24 + r.ub;
      const lapTop = style === 'skirt' ? p.bottom : pants;
      b.rect(8, y0, 8, 1, lapTop.lt);
      b.rect(8, y0 + 1, 8, 1, lapTop.base);
      b.set(15, y0, lapTop.base);
      b.set(15, y0 + 1, lapTop.dk);
      b.set(11, y0 + 1, lapTop.dk);
    } else {
      const y0 = 24 + r.ub;
      b.rect(8, y0, 8, 2, pants.base);
      b.rect(8, y0 + 1, 8, 1, pants.dk);
      b.set(11, y0, pants.dk);
      b.set(12, y0, pants.dk);
    }
    return;
  }
  // Em pé (frente/costas). Quadril/cintura.
  const top = 24 + r.ub;
  b.rect(8, top, 8, 2, pants.base);
  b.set(15, top, pants.dk);
  b.set(15, top + 1, pants.dk);
  const edition=finish(dc.design.bottomStyle);
  const end=clothEnd(style,edition);
  const leg = (x: number, dyFoot: number, shadeRight: boolean) => {
    const y1 = 28 + dyFoot;
    for (let y = top + 2; y <= y1; y++) {
      const isSkin = y-top>end;
      if (garmentOnly && isSkin) break;
      const c = isSkin ? p.skin : pants;
      b.set(x, y, c.base);
      b.set(x + 1, y, c.base);
      b.set(x + 2, y, shadeRight ? c.dk : c.base);
      if(!isSkin&&style!=='skirt')legTrim(b,x,y,y-top,y1-y,end,edition,pants,p.acc,x===13);
    }
    if (garmentOnly) return;
    footwear(dc,x,y1+2);
  };
  const a1 = r.view === 'up' ? r.legB.dy : r.legA.dy;
  const b1 = r.view === 'up' ? r.legA.dy : r.legB.dy;
  leg(8, a1, true);
  leg(13, b1, true);

}

function drawLegsSide(dc: Dc, pants: Ramp, skinLeg: boolean): void {
  const { b, p, r, a } = dc;
  const style = a.bottomStyle ?? 'pants';
  if (r.seated) {
    const y0 = 24 + r.ub; // linha do quadril
    // Coxa horizontal para a frente (esquerda) e canela para baixo.
    b.rect(7, y0 - 1, 7, 2, pants.base);
    b.rect(7, y0 - 1, 6, 1, pants.lt);
    b.set(13, y0, pants.dk);
    const shin = skinLeg ? p.skin : pants;
    b.rect(7, y0 + 1, 2, 30 - (y0 + 1), shin.base);
    b.set(8, y0 + 1, shin.dk);
    return;
  }
  const top = 24 + r.ub;
  b.rect(9, top, 5, 2, pants.base);
  b.set(9, top, pants.lt);
  b.set(13, top, pants.dk);
  b.set(13, top + 1, pants.dk);
  const edition=finish(dc.design.bottomStyle);
  const end=clothEnd(style,edition);
  const leg = (dx: number, lift: number, dim: boolean) => {
    // Perna de 3px do quadril (x≈11) ao pé deslocado `dx`.
    const pc = dim ? ramp(pants.dk, 0.07) : pants;
    const sc = dim ? ramp(p.skin.dk, 0.07) : p.skin;
    const y0 = top + 2;
    const y1 = 28 - lift;
    for (let y = y0; y <= y1; y++) {
      const tt = (y - y0) / Math.max(1, y1 - y0);
      const x = Math.round(10 + dx * tt - (lift>0 ? 1.5*4*tt*(1-tt) : 0));
      const c = y-top>end ? sc : pc;
      b.set(x, y, c.lt);
      b.set(x + 1, y, c.base);
      b.set(x + 2, y, c.dk);
      if(y-top<=end&&style!=='skirt')legTrim(b,x,y,y-top,y1-y,end,edition,pc,p.acc,true,dim);
    }
    const fx = Math.round(10 + dx);
    const roll=lift>0&&dx>0?'heelUp':dx<=-3&&lift===0?'toeUp':'flat';
    footwear(dc,fx-1,y1+2,dim,roll);
  };
  leg(r.legA.dx, -r.legA.dy, true);
  leg(r.legB.dx, -r.legB.dy, false);
}

function drawTorso(dc: Dc): void {
  const {b,p,r,a}=dc;
  seams(b,a.topStyle,finish(dc.design.topStyle),8+r.lean,18+r.ub,p.top,p.acc,r.view);
  drawLanyard(dc);
}

function drawLanyard(dc: Dc): void {
  const col = dc.a.lanyard;
  if (!col) return;
  const { b, r } = dc;
  const y = 18 + r.ub;
  const card = '#f6f4ee';
  const lx = r.lean;
  if (r.view === 'down') {
    b.set(10, y, col);
    b.set(13, y, col);
    b.set(10, y + 1, col);
    b.set(13, y + 1, col);
    b.set(11, y + 2, col);
    b.set(12, y + 2, col);
    b.rect(10, y + 3, 4, 3, card);
    b.rect(10, y + 3, 4, 1, shade(col, -0.05));
    b.set(11, y + 4, '#7f93b3');
    b.set(12, y + 4, '#c9d2e0');
    b.set(13, y + 5, '#d6d3cb');
  } else if (r.view === 'up') {
    b.hline(9, 14, y, col);
    b.set(9, y + 1, shade(col, -0.1));
    b.set(14, y + 1, shade(col, -0.1));
  } else {
    b.set(11 + lx, y, col);
    b.set(10 + lx, y + 1, col);
    b.set(9 + lx, y + 2, col);
    b.rect(8 + lx, y + 3, 2, 3, card);
    b.set(8 + lx, y + 3, shade(col, -0.05));
    b.set(9 + lx, y + 3, shade(col, -0.05));
  }
}

// ----- itens segurados

const MUG: readonly string[] = ['wccw', 'wwhh', 'rrdh', 'wwh.', 'hhb.'];
const CUP: readonly string[] = ['www', 'wbd', 'wbd', '.d.'];

function drawItem(dc: Dc, x: number, y: number): void {
  const { b, r } = dc;
  const it = r.held;
  const side = r.view === 'side';
  switch (it) {
    case 'coffee':
      b.stamp(MUG, x, y, { w: '#f4f2ee', c: '#6b4226', r: '#e2604f', h: '#cfcac0', d: '#af4643', b: '#9e938c' });
      break;
    case 'water':
      b.stamp(CUP, x, y, { b: '#9ad4f5', w: '#eef6fb', d: '#429dcf' });
      break;
    case 'papers':
      if (side) {
        b.stamp(['.ww','wws','wis','wws','wis','ss.'], x, y, { w: '#f6f4ee', s: '#d9d5cb', i: '#a6b0c0' });
      } else {
        b.rect(x + 1, y - 1, 6, 6, '#e7e3d8');
        b.rect(x, y, 6, 6, '#f8f6f0');
        for (let i = 0; i < 3; i++) b.hline(x + 1, x + 3 + (i % 2), y + 1 + i * 2, '#a6b0c0');
      }
      break;
    case 'book':
      if (side) {
        b.stamp(['bbb','gpw','bpw','bpw','gpw','bbb'], x, y, { b: '#3f63a8', g: '#f2c14e', p: '#cfc8b8', w: '#f2efe6' });
      } else if (r.view === 'down' && r.twoHands) {
        // Livro aberto diante do peito.
        b.rect(x, y, 8, 5, '#f6f3ea');
        b.vline(x + 3, y, y + 4, '#cfc8b8');
        b.vline(x + 4, y, y + 4, '#e2dccd');
        for (let i = 0; i < 2; i++) {
          b.hline(x + 1, x + 2, y + 1 + i * 2, '#a8b0bf');
          b.hline(x + 5, x + 6, y + 1 + i * 2, '#a8b0bf');
        }
        b.hline(x, x + 7, y + 5, '#3f63a8');
      } else {
        b.rect(x, y, 5, 6, '#3f63a8');
        b.rect(x + 1, y + 1, 3, 1, '#f2c14e');
        b.vline(x + 4, y, y + 5, '#2d4a85');
      }
      break;
    case 'laptop':
      if (side) {
        b.stamp(['.ww','wmd','wmd','wld','wmd','wmd','ddd'], x, y, { w: '#d3d8df', m: '#aeb6c2', l: '#eef1f5', d: '#68778b' });
      } else {
        b.rect(x, y, 8, 5, '#b9c0cb');
        b.hline(x, x + 7, y, '#d9dee5');
        b.rect(x + 3, y + 2, 2, 1, '#eef1f5');
        b.hline(x, x + 7, y + 4, '#8d96a5');
      }
      break;
    case 'box': {
      const w = side ? 6 : 10;
      b.rect(x, y, w, 7, '#c99a5e');
      b.hline(x, x + w - 1, y, '#dcb27a');
      b.hline(x, x + w - 1, y + 6, '#a87b45');
      b.rect(x + Math.floor(w / 2) - 1, y, 2, 7, '#e8d3a8');
      b.vline(x + w - 1, y + 1, y + 5, '#b3854d');
      b.rect(x + (side ? 0 : 1), y + 1, 2, 2, '#fff0d6');
      b.set(x + (side ? 1 : 2), y + 2, '#685041');
      break;
    }
    case 'paddle':
      // Swing away from the head. The narrow end remains at the grip.
      if(r.forehand && (side || r.view==='down')){
        b.stamp(['.rr.', 'rRrr', 'rrrd', '.rdd', '...h', '...h'], x-(side?1:2), y+1,
          {r:'#d64545',R:'#ef7a6a',d:'#a83232',h:'#6b4a32'});
        break;
      }
      b.stamp(['.rr.', 'rRrr', 'rrrd', '.rd.', '.h..', '.h..'], x, y, { r: '#d64545', R: '#ef7a6a', d: '#a83232', h: '#6b4a32' }, side);
      break;
    case 'popcorn':
      b.stamp(POPCORN, x, y, POPCORN_PAL);
      break;
    case 'controller':
      b.stamp(side ? CONTROLLER_SIDE : CONTROLLER, x, y, CONTROLLER_PAL);
      break;
    case 'phone':
      b.stamp(side ? PHONE_SIDE : PHONE, x, y, PHONE_PAL);
      if (r.hd > 0) {
        b.set(x + 1, y + 2, '#c8eaff');
        b.set(x + 1, y + 3, '#6fbdf0');
      }
      break;
    case 'lipstick':
      // Batom deitado, ponta vermelha para o lado da boca (de costas não aparece).
      if (r.view !== 'up') b.stamp(['rgGD', '.gDD'], x, y,
        { r: '#d8365a', g: '#f0c75a', G: '#b38a2e', D: '#412840' }, side);
      break;
    case 'comb':
      b.stamp(['hHHHcc', 'cccccc', 'c.c.c.'], x, y,
        { c: '#3d4252', h: '#ffcb65', H: '#8ccbd3' }, side);
      break;
    case 'rock':
    case 'paper':
    case 'scissors':
      drawGesture(dc, it, x, y);
      break;
    case 'none':
      break;
  }
}

/** Controle de videogame (7x4): corpo grafite com brilho, direcional escuro e dois botões. */
const CONTROLLER: readonly string[] = ['.hhLhh.', 'LdLtrbL', 'cdc.ccc', 'c.....c'];
const CONTROLLER_SIDE: readonly string[] = ['.rL.', 'hLLc', 'cd.c'];
const CONTROLLER_PAL: Palette = { t: '#75e7df', L: '#4c5263', h: '#98a7be', d: '#1d2029', r: '#e8545a', b: '#4f8fe6', c: '#363b48' };
/** Celular (4x6) com a tela azul acesa; de perfil (2x5), a borda com a tela virada para o rosto. */
const PHONE: readonly string[] = ['dDDd', 'dBBd', 'dbbd', 'dBbd', 'dttd', 'dDdd'];
const PHONE_SIDE: readonly string[] = ['DB', 'db', 'dB', 'dt', 'dd'];
const PHONE_PAL: Palette = { t: '#4085c5', d: '#2b2f3a', D: '#838da7', b: '#6fbdf0', B: '#c8eaff' };

/**
 * Gestos do jokenpô em pele (L = luz, s = base, S = sombra), relativos à mão (canto do pincel 2x2).
 * De perfil apontam para a frente (esquerda); de costas usam o mesmo desenho espelhado (para a
 * direita, braço aberto para o lado); de frente aparecem diante do peito.
 */
interface GestureTpl {
  rows: readonly string[];
  dx: number;
  dy: number;
}
const GESTURE_SIDE: Readonly<Record<'rock' | 'paper' | 'scissors', GestureTpl>> = {
  // Punho redondo, maior que a mão parada.
  rock: { rows: ['.LLs', 'LsLs', 'sssS', '.SS.'], dx: -2, dy: -1 },
  // Mão aberta em leque: quatro dedos separados e o polegar para cima.
  paper: { rows: ['..L.L.', 'L.L.Ls', '.LsLss', 'LsssSS', '.SSSS.'], dx: -4, dy: -3 },
  // Indicador e médio abertos em V para a frente.
  scissors: { rows: ['L....', '.L...', '..Lss', '.SsSS', 'S....'], dx: -3, dy: -2 },
};
const GESTURE_FRONT: Readonly<Record<'rock' | 'paper' | 'scissors', GestureTpl>> = {
  rock: { rows: ['.LL.', 'LsLs', 'sSsS', '.SS.'], dx: -1, dy: -1 },
  paper: { rows: ['L.L.L', 'L.L.s', 'sLsLs', 'sssss', 'SsssS', '.SSS.'], dx: -2, dy: -4 },
  scissors: { rows: ['L...s', 'L...s', '.L.s.', '.LsS.', '.sSS.', '..S..'], dx: -2, dy: -4 },
};

function drawGesture(dc: Dc, kind: 'rock' | 'paper' | 'scissors', hx: number, hy: number): void {
  const { b, p, r } = dc;
  const pal: Palette = { L: p.skin.lt, s: p.skin.base, S: p.skin.dk };
  let rows: readonly string[];
  let x0: number;
  let flip = false;
  if (r.view === 'down') {
    const g = GESTURE_FRONT[kind];
    rows = g.rows;
    x0 = hx + g.dx;
    hy += g.dy;
  } else {
    const g = GESTURE_SIDE[kind];
    rows = g.rows;
    flip = r.view === 'up';
    // Espelhado em torno do centro da mão (o pincel ocupa hx..hx+1).
    x0 = flip ? hx - g.dx - rows[0].length + 2 : hx + g.dx;
    hy += g.dy;
  }
  b.stamp(rows, x0, hy, pal, flip);
  // Contorno próprio onde o gesto passa por cima da roupa (o contorno geral só pega o lado de fora).
  const ink = mix(p.skin.dd, '#1d2433', 0.45);
  const w = rows[0].length;
  const on = (cx: number, cy: number) => {
    if (cy < 0 || cy >= rows.length || cx < 0 || cx >= w) return false;
    const ch = rows[cy][flip ? w - 1 - cx : cx];
    return ch !== '.' && ch !== ' ';
  };
  const skins = [p.skin.lt, p.skin.base, p.skin.dk, p.skin.hi].map(hexKey);
  for (let cy = -1; cy <= rows.length; cy++) {
    for (let cx = -1; cx <= w; cx++) {
      if (on(cx, cy)) continue;
      if (!(on(cx - 1, cy) || on(cx + 1, cy) || on(cx, cy - 1) || on(cx, cy + 1))) continue;
      const X = x0 + cx;
      const Y = hy + cy;
      if (b.alpha(X, Y) < 160 || skins.includes(pixelKey(b, X, Y))) continue;
      b.set(X, Y, ink);
    }
  }
}

function hexKey(c: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  return m ? parseInt(m[1], 16) : -1;
}

function pixelKey(b: PixelBuf, x: number, y: number): number {
  const xi = x + b.ox;
  const yi = y + b.oy;
  if (!b.inside(xi, yi)) return -1;
  const i = (yi * b.w + xi) * 4;
  return (b.data[i] << 16) | (b.data[i + 1] << 8) | b.data[i + 2];
}

/**
 * Balde de pipoca (6x7, canto superior esquerdo = início da pipoca): pipocas transbordando por cima,
 * aro claro e listras verticais vermelho/branco que afinam para baixo. Luz do alto-esquerda.
 */
const POPCORN: readonly string[] = ['.pk.p.', 'kpypkK', 'aAAAAa', 'lwrwrW', 'lwrwrW', 'lwrwrW', '.wrwr.'];
const POPCORN_PAL: Palette = {
  p: '#fff9e6', // pipoca (luz)
  k: '#f3e3b8', // pipoca (sombra)
  K: '#e2cc92',
  y: '#ffd75e', // manteiga
  a: '#e9e3d6', // aro (bordas)
  A: '#fbf8f1', // aro
  l: '#ef6457', // listra vermelha iluminada (borda esquerda)
  r: '#d8413f', // listra vermelha
  w: '#f6f1e6', // listra branca
  W: '#cfc6b6', // listra branca na sombra (borda direita)
};

/** Posição do item em relação à mão (mão = último ponto do braço B, em coordenadas desenhadas). */
function itemPos(dc: Dc): Pt | null {
  const { r } = dc;
  const it = r.held;
  if (it === 'none') return null;
  if (r.itemAt) return [r.itemAt[0] + r.lean, r.itemAt[1] + r.ub];
  const hand = r.armB.pts[r.armB.pts.length - 1];
  const hx = hand[0] + r.lean;
  const hy = hand[1] + r.ub;
  if (GESTURES.has(it)) return [hx, hy];
  if (r.twoHands) {
    if (r.view === 'side') {
      // The near hand grips the trailing edge, so deeper objects project forward.
      const reach = it === 'box' ? 5 : it === 'phone' ? 2 : 3;
      return [hx - reach, hy - 3];
    }
    const y = 18 + r.ub + 1;
    if (it === 'phone') return [10, y];
    if (it === 'box') return [7, y];
    if (it === 'laptop') return [8, y + 1];
    if (it === 'book' && r.view === 'down') return [8, y + 1];
    return [9, y];
  }
  switch (it) {
    case 'coffee':
      // The handle meets the thumb. Keep the rim at lip height during a sip.
      return [hx - 3, hy - 3];
    case 'water':
      return [hx - 2, hy - 3];
    case 'paddle':
      return r.view === 'side' ? [hx - 2, hy - 5] : [hx - 1, hy - 5];
    case 'popcorn':
      // Segurado pela lateral do balde (a mão fica na borda de trás/esquerda).
      return r.view === 'side' ? [hx - 5, hy - 4] : [hx + 1, hy - 4];
    case 'controller':
      return r.view === 'side' ? [hx - 2, hy] : [hx - 2, hy];
    case 'phone':
      return r.view === 'side' ? [hx - 2, hy - 3] : [hx, hy - 4];
    case 'lipstick':
      return [r.view === 'side' ? hx : hx - 2, hy - 1];
    case 'comb':
      return [r.view === 'side' ? hx : hx - 4, hy - 2];
    default:
      return [hx, hy - 2];
  }
}

// ---------------------------------------------------------------- composição

/** Usa o mesmo rig da cabeça para acompanhar quique, cochilo e poses sentadas. */
// Each seasonal hat occupies the same seven rows above the eyebrows.
// The brim follows the head, leaving the full eye aperture available.
const holidayHats={
  santa:[
    '....rrrrrr....','...rhhrrrrdww.','..rhrrrrrddwww','.rhrrrrrrdd.ww',
    '.rrrrrrrrrddd.','wwwwwwwwwwwwww','wssssssssssssw',
  ],
  witch:[
    '......ppp.....','.....php......','....phppp.....','...phppppd....',
    '..ppggggggd...','.dddddddddddd.','dddddddddddddd',
  ],
  pumpkin:[
    '......gg......','.....oggoo....','...ohoooood...','..ohoodohood..',
    '.ohooodoohood.','.ooooddoooood.','..dddddddddd..',
  ],
};
const holidayColors={
  santa:{r:'#cf3948',d:'#8e2239',h:'#fa6a61',w:'#fff6e2',s:'#d9d4db'},
  witch:{p:'#533474',h:'#9166ab',d:'#30213f',g:'#f0af52'},
  pumpkin:{o:'#e27b27',h:'#ffb95a',d:'#98402b',g:'#47754b'},
};
function drawCostume(dc: Dc, costume: CharacterFrameRequest['costume']): void {
  if(!costume)return;
  const {b,r}=dc;
  const x=HX+r.lean,y=HY+r.ub+r.hd;
  if(costume==='vampire'){
    // Keep the collar below the jaw, including the speaking side profile.
    for(const i of [0,12])b.stamp(['.h','ar','ar','dr'],x+i,y+14,{h:'#ce5665',a:'#902c4e',d:'#411933',r:'#702743'});
    return;
  }
  const top=Math.max(1,y);
  b.stamp(holidayHats[costume],x,top,holidayColors[costume]);
  if(costume==='witch'){
    b.rect(x-1,top+6,16,1,'#30213f');
    if(r.view!=='up')b.set(x+(r.view==='side'?4:7),top+4,'#fff1b1');
  }
}

// At portrait scale each rim is one display pixel wide. Draw it once on
// the enlarged face using the same rig offsets as the walking sprite.
function portraitFrame(dc:Dc,k:number,foreground?:number[],face?:Uint32Array){
  const {r,b,p,design}=dc;
  const out=new PixelBuf(b.w*k,b.h*k);
  const source=new Uint32Array(b.data.buffer),pixels=new Uint32Array(out.data.buffer);
  function magnify(index:number,color=source[index]){
    const at=Math.floor(index/b.w)*k*out.w+(index%b.w)*k;
    for(let j=0;j<k;j++)pixels.fill(color,at+j*out.w,at+j*out.w+k);
  }
  for(let i=0;i<source.length;i++)magnify(i);
  // Remove foreground pixels before lifting the eyes so a raised hand
  // cannot leave a displaced copy in the glass. Restore them last.
  if(face && foreground){
    const start=(HY+r.ub+r.hd+7)*b.w;
    for(const i of foreground)magnify(i,face[i-start]);
  }
  const n=finish(design.accessory),side=r.view==='side';
  const base=n===3||n===7?mix(p.item.base,'#e7b658',.7):p.item.base;
  const dark=mix(base,'#13162c',.48),metal=mix(base,'#bcdcef',.43);
  // One four-row band between brows and whiskers. Reserve the full
  // three-row eye inside the rims even at 2x, where a line costs half
  // a source pixel. The isolated inventory version has no eye underneath.
  const x=(HX+r.lean)*k,top=(HY+r.ub+r.hd+8)*k;
  const unit=Math.max(1,Math.floor(k/3));
  const pad=Math.floor(k/2);
  const width=3*k+2*pad,height=4*k;
  const cap=[k,unit,unit,k,unit,0,k,unit,0][n];
  const toe=[k,unit,k,k,unit*2,unit,unit,k,0][n];
  const bridgeY=top+k+unit;
  for(const mid of side?[3]:[4,9]){
    const eye=x+(mid-1)*k;
    const left=eye-pad;
    const outer=mid<6?left:left+width-1;
    // Shift the aperture up within the lens, without scaling the iris.
    // Later layers are restored at their original coordinates below.
    for(let j=0;j<3*k;j++){
      const from=(top+k+j)*out.w+eye;
      pixels.copyWithin(from-unit*out.w,from,from+3*k);
    }
    for(let j=0;j<height;j++){
      const corner=j<height/2?cap:toe;
      const gap=Math.max(0,corner-Math.min(j,height-1-j));
      const row=top+j;
      if(j<unit||j>=height-unit){
        out.rect(left+gap,row,width-2*gap,1,j<unit?dark:metal);
      }else{
        out.rect(left+gap,row,unit,1,dark);
        out.rect(left+width-unit-gap,row,unit,1,j>height*.7?metal:dark);
      }
    }
    if(k>2&&(n===1||n===4||n===8))out.rect(left+cap,top+unit,width-cap*2,unit,base);
    out.rect(left+cap,top,2*unit,unit,'#e3faff');
    if(n===4||n===8)out.rect(left-unit,top-unit,width+2*unit,unit,dark);
    if(n===5||n===7){
      for(let j=0;j<k;j++){
        const wing=k-j;
        out.rect(mid<6?outer-wing:outer,top+j-unit,wing+1,1,base);
      }
    }
    out.rect(mid<6?outer-unit:outer,bridgeY,unit+1,unit,dark);
    out.rect(outer,bridgeY,unit,unit,'#ffdb93');
    if(side)out.rect(left+width-1,bridgeY,4*k,unit,dark);
  }
  if(!side){
    const nose=x+6*k+pad;
    const span=2*(k-pad);
    out.rect(nose,bridgeY,span,unit,dark);
    out.rect(nose,bridgeY-unit,span,unit,metal);
    if(n===2||n===8)out.rect(nose,top,span,unit,base);
  }
  // Rims belong to the head layer, behind cups, hands and costumes.
  foreground?.forEach(i=>magnify(i));
  return out;
}

export function renderCharacter(req: CharacterFrameRequest,portraitScale=1): BufSprite {
  // Keep the original direction through face composition. Only mirror
  // the finished buffer so one-sided skin details stay on the same cheek.
  const facingRight = req.dir === 'right';
  if(facingRight)req={...req,dir:'left'};
  const view: HeadView = req.dir === 'up' ? 'up' : req.dir === 'down' ? 'down' : 'side';
  const b = new PixelBuf(CHAR_W, CHAR_H);
  const design = req.appearance;
  const a = { ...design, hairStyle:cut(design.hairStyle), accessory:cut(design.accessory),
    facialHair:cut(design.facialHair ?? 'none'), bottomStyle:cut(design.bottomStyle ?? 'pants'), topStyle:cut(design.topStyle) };
  // Locks follow the stride one frame after contact. In profile they trail
  // the head instead of swinging into the face.
  const moving=req.pose==='walk'||req.pose==='run';
  const sway=moving?(view==='side'?[0,0,1,1,0,0,1,1]:[0,1,1,0,0,-1,-1,0])[req.frame&7]:0;
  const seasonal=!!req.costume&&req.costume!=='vampire';
  const hat=a.accessory==='cap'||a.accessory==='beanie';
  const hideAccessory=seasonal&&(hat||a.accessory==='bow');
  const dc: Dc = { b, a, design, sway, covered:seasonal||hat, spark: (req.pose==='walk'||req.pose==='run') ? (req.frame&2)!==0 : !!(req.frame % 2), p: paletteOf(design), r: makeRig(req, view) };
  dc.fineFrame=portraitScale>=2 && a.accessory==='glasses' && view!=='up';
  const r = dc.r;
  const sleeve = sleeveLength(a);
  const sr = dc.p.top;
  const ip = itemPos(dc);

  // 1) Atrás de tudo: cabelo longo (frente), item nas costas.
  if (req.costume === 'vampire') {
    b.rect(5 + r.lean, 18 + r.ub, 14, 8, '#35283e');
    b.rect(6 + r.lean, 19 + r.ub, 12, 6, '#702743');
  }
  drawHair(dc, 'back');
  if (ip && r.itemBehind) drawItem(dc, ip[0], ip[1]);

  const layers=dc.fineFrame ? new Uint32Array(b.data.buffer) : undefined;
  const rimStart=(HY+r.ub+r.hd+7)*b.w;
  let face:Uint32Array|undefined;
  const headStack = () => {
    drawHead(dc,facingRight);
    drawHair(dc, 'front');
    drawExpression(dc);
    face=layers?.slice(rimStart,rimStart+6*b.w);
    if(req.pose==='sulk')drawTears(dc);
    if(!hideAccessory && !dc.fineFrame){
      drawAccessory(dc);
    }
    drawCostume(dc, req.costume);
  };

  if (view !== 'side' && r.itemAt) {
    // Item em posição fixa (pipoca na pose 'wait'). De costas: balde e braços antes da cabeça (a mão
    // que vai à boca some atrás dela). De frente: cabeça, balde, braço que abraça e a mão por cima.
    drawLegs(dc);
    tailorWaist(dc);
    drawTorso(dc);
    if (view === 'up') {
      if (ip) drawItem(dc, ip[0], ip[1]);
      drawArm(dc, r.armA, sr, sleeve);
      drawArm(dc, r.armB, sr, sleeve);
      headStack();
    } else {
      headStack();
      if (ip) drawItem(dc, ip[0], ip[1]);
      drawArm(dc, r.armA, sr, sleeve);
      drawArm(dc, r.armB, sr, sleeve);
    }
  } else if (view === 'side') {
    drawArm(dc, r.armA, sr, sleeve, 0.08);
    drawLegs(dc);
    tailorWaist(dc);
    drawTorso(dc);
    // A nodding head rests in front of the upper sleeve. Drawing the
    // shoulder last would cut through the jaw and earring during sleep.
    if(req.pose==='sleep')drawArm(dc, r.armB, sr, sleeve, 0, true);
    headStack();
    if (ip && !r.itemBehind) drawItem(dc, ip[0], ip[1]);
    if(req.pose!=='sleep')drawArm(dc, r.armB, sr, sleeve, 0, true);
  } else {
    drawLegs(dc);
    tailorWaist(dc);
    const overhead=req.pose==='raise_hand'||req.pose==='stretch'||req.pose==='cheer';
    const armsBehindHead = overhead || (r.view === 'up' && (req.pose === 'type' || req.pose === 'use' || req.pose === 'drink'));
    drawTorso(dc);
    if (armsBehindHead) {
      drawArm(dc, r.armA, sr, sleeve);
      drawArm(dc, r.armB, sr, sleeve);
    }
    // On the wipe frame the fingertips meet the cheek below the lens.
    const wiping=req.pose==='sulk'&&view==='down'&&r.eyes==='closed';
    const raisedHigh = (arm: Arm) => arm.pts[arm.pts.length - 1][1] < 16;
    if (r.crossFront === null && !armsBehindHead) {
      const gripping = ip && !r.itemBehind && r.twoHands;
      if (!wiping && !raisedHigh(r.armA) && !gripping) drawArm(dc, r.armA, sr, sleeve);
      if (!raisedHigh(r.armB) && !gripping) drawArm(dc, r.armB, sr, sleeve);
    }
    headStack();
    // Braços cruzados por cima do cabelo comprido que cai no peito (a mão que bate fica visível).
    if (r.crossFront !== null) drawCrossedArms(dc, sr, sleeve, r.crossFront === 1);
    if (ip && !r.itemBehind) {
      drawItem(dc, ip[0], ip[1]);
      if (r.twoHands) {
        // Mãos por cima das bordas do item.
        drawArm(dc, r.armA, sr, sleeve);
        drawArm(dc, r.armB, sr, sleeve);
      }
    }
    if (!armsBehindHead && r.crossFront === null) {
      if (wiping || raisedHigh(r.armA)) drawArm(dc, r.armA, sr, sleeve);
      if (raisedHigh(r.armB)) drawArm(dc, r.armB, sr, sleeve);
    }
  }
  if (r.tapAt) {
    const [tx, ty] = r.tapAt;
    b.set(tx + r.lean, ty + r.ub, dc.p.skin.base);
    b.set(tx + r.lean, ty + 1 + r.ub, dc.p.skin.dk);
  }
  if (r.kernelAt) {
    const [kx, ky] = r.kernelAt;
    b.set(kx + r.lean, ky + r.ub, POPCORN_PAL.p);
    b.set(kx + 1 + r.lean, ky + r.ub, POPCORN_PAL.y);
  }

  // Compare before lighting and outline change the underlying skin.
  let foreground:number[]|undefined;
  if(face && layers){
    foreground=[];
    for(let i=0;i<face.length;i++)if(face[i]!==layers[rimStart+i])foreground.push(rimStart+i);
  }
  // Keep the hand-painted colours on tiny props and expressive mouths.
  if(!ip && req.pose!=='groom')modelLight(b);
  b.outline();
  if (!r.seated) b.shadow(CHAR_AX, CHAR_AY - 0.5, 6, 2, '#1c2034', 0.2);
  if(dc.fineFrame){
    const fine=portraitFrame(dc,portraitScale,foreground,face);
    return {buf:facingRight?fine.flipped():fine,ax:CHAR_AX*portraitScale,ay:CHAR_AY*portraitScale};
  }
  if(facingRight)return {buf:b.flipped(),ax:CHAR_W-CHAR_AX,ay:CHAR_AY};
  return { buf: b, ax: CHAR_AX, ay: CHAR_AY };
}

// Compose a dressing-room sample from the same parts as the rig. No fixed
// crop of an equipped character, so hair, glasses and held props cannot
// conceal the selected feature. The large preview retains the entire outfit.
export function studioSample(design:Appearance,key:string,isolatedItem=false){
  const b=new PixelBuf(CHAR_W,CHAR_H);
  const a={...design,hairStyle:cut(design.hairStyle),accessory:cut(design.accessory),
    facialHair:cut(design.facialHair??'none'),bottomStyle:cut(design.bottomStyle??'pants'),topStyle:cut(design.topStyle)};
  const r=makeRig({appearance:design,dir:'down',pose:'stand',frame:0},'down');
  r.ub=0;
  const p=paletteOf(a);
  const covered=key==='accessory'&&(a.accessory==='cap'||a.accessory==='beanie');
  const dc:Dc={a,b,design,p,r,sway:0,spark:false,covered};
  if(isolatedItem&&key==='accessory'){
    if(a.accessory==='glasses')return portraitFrame(dc,6);
    a.facialHair='none';
    a.skinDetail='none';
    lowerRims(dc,HX+r.lean,HY+r.ub+r.hd,false);
    drawAccessory({...dc,p:{...p,skin:p.item}});
  }else if(key==='topStyle'){
    drawTorso({...dc,a:{...a,lanyard:null}});
    for(const side of [0,1]){
      const x=side?16:6,y=17+r.ub;
      const len=Math.min(5,sleeveLength(a));
      b.rect(x,y+1,2,len,p.top.base);
      b.rect(x,y+len,2,1,p.acc.lt);
      b.set(x,y+1,p.top.hi);
      for(let j=0;j<len;j++)sleeveStitch(b,finish(design.topStyle),j,len,x,y+j+1,p.top,p.acc);
    }
  }else if(key==='shoeStyle'){
    // Show the fastenings and the side silhouette at the same scale.
    for(const x of [8,13])footwear(dc,x,12);
    footwear({...dc,r:{...r,view:'side'}},10,19);
  }else if(key==='bottomStyle'){
    drawLegs(dc, true);
    tailorWaist(dc);
  }else{
    if(key!=='accessory')a.accessory='none';
    if(key!=='facialHair')a.facialHair='none';
    if(key!=='skinDetail')a.skinDetail='none';
    if(key!=='eyeStyle')a.eyeStyle='none';
    const portrait={...dc,design:{...design,accessory:key==='accessory'?design.accessory:'none',
      facialHair:key==='facialHair'?design.facialHair:'none'}};
    portrait.fineFrame=key==='accessory'&&a.accessory==='glasses';
    if(key==='hairStyle')drawHair(portrait,'back');
    drawHead(portrait);
    if(key==='hairStyle')drawHair(portrait,'front');
    else if(key==='accessory'){
      drawHair({...portrait,a:{...a,hairStyle:'short'},design:{...portrait.design,hairStyle:'short'}},'front');

    }else{
      // Frame the face with a swept-back hairline, clear of the brows.
      const y=HY+r.ub;
      b.stamp(['...hhhooo...','.hhoooooood.','hooodddooood','od........dd','d..........d'],HX+1,y+2,
        {o:p.hair.base,h:p.hair.lt,d:p.hair.dk});
    }
    drawExpression(portrait);
    if(portrait.fineFrame){
      modelLight(b);b.outline();
      return portraitFrame(portrait,4);
    }
    if(key==='accessory')drawAccessory(portrait);
  }
  modelLight(b);b.outline();
  return b;
}

// Fixed front view with the same brow and iris anchors as studioSample.
// The wearer above the strip can turn or wear shades without hiding the cut.
export function studioEyeStrip(sample:PixelBuf):PixelBuf{
  return sample.crop(HX+1,HY+6,12,7);
}

// Keep the entire jaw including the longest forked beard and its outline.
// Skin marks have their own smaller region, aligned to the same cheeks.
export function studioCheeks(sample:PixelBuf,beard:boolean):PixelBuf{
  return sample.crop(HX,HY+7,14,beard?12:10);
}
