// Renderização procedural dos personagens chibi (puro: desenha num PixelBuf).
// Folha de 24x34 px com âncora (12, 31) no centro dos pés. Em pé: cabelo a partir de y≈5,
// cabeça y 7–17, tronco 18–23, calça 24–28, sapatos 29–30. Sentado: tronco/cabeça 4px abaixo.
import { coiffure, irisArt, modelLight, seams, waistDetail, shoeProfile, sleeveStitch, lapArt, cheekArt, whiskerArt } from './studio';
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
  stubble: string;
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
    stubble: mix(a.skin, a.hair, 0.3),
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
    eyes: 'open',
    mouth: 'none',
    held,
    itemBehind: view === 'up',
    twoHands: false,
    itemAt: null,
    toeTap: false,
    tapAt: null,
    kernelAt: null,
    crossFront: null,
  };
  const side = view === 'side';

  switch (pose) {
    case 'stand':
      if (req.blink) rig.eyes = 'closed';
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
        rig.armB = arm([16, 18], [19, 14], [19 + wave, 7 + wave]);
      }
      rig.mouth = view === 'down' && f === 0 ? 'open' : 'none';
      break;
    }
    case 'talk':
      rig.mouth = f === 0 ? 'open' : 'none';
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
        rig.armA = arm([12, 18], [17, 12], [16, f === 0 ? 4 : 3]);
      } else {
        rig.armA = arm([6, 18], [3, 14], f === 0 ? [3, 5] : [2, 4]);
        rig.armB = arm([16, 18], [19, 14], f === 0 ? [19, 5] : [20, 4]);
      }
      break;
    case 'read': {
      rig.held = held === 'none' ? 'book' : held;
      if (f === 1) rig.hd = 1;
      break;
    }
    case 'play':
      rig.held = 'paddle';
      if (side) {
        rig.armB = f === 0 ? arm([10, 18], [13, 21], [15, 20]) : arm([10, 18], [6, 20], [3, 18]);
      } else {
        rig.armB = f === 0 ? arm([16, 18], [18, 20], [19, 18]) : arm([16, 18], [18, 17], [19, 14]);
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
      rig.itemAt = [0, 18];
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
    rig.armA = jump ? arm([12, 18], [17, 12], [18, 2]) : arm([12, 18], [16, 12], [17, 3]);
    return;
  }
  rig.armA = jump ? arm([6, 18], [3, 12], [2, 3]) : arm([6, 18], [4, 12], [3, 4]);
  rig.armB = jump ? arm([16, 18], [19, 12], [20, 3]) : arm([16, 18], [18, 12], [19, 4]);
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
    rig.armB = arm([10, 18], [10, 22]);
    rig.armA = arm([12, 18], [12, 22]);
    return;
  }
  rig.armA = f && view==='down'?arm([6,18],[5,20],[8,16]):arm([6, 18], [7, 22]);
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
function drawHead(dc:Dc){
  const {b,p,r,a}=dc;
  const tpl=HEAD_BASE[r.view];
  const x=HX+r.lean,y=HY+r.ub+r.hd;
  const s=p.skin;
  b.stamp(tpl.rows,x+tpl.x,y+tpl.y,{s:s.base,S:s.dk,L:s.lt,r:s.dk});
  if(r.view==='up')return;
  const side=r.view==='side';
  const blush=mix(s.base,p.blush,.68);
  const mid=mix(s.base,s.dk,.54);
  // Round the jaw, taper the cheeks and carry the light over the bridge.
  b.rect(x+(side?3:4),y+5,4,1,mix(s.base,s.lt,.55));
  b.rect(x+(side?3:4),y+14,side?6:5,1,mid);
  if(side){
    b.rect(x+1,y+11,1,2,s.lt);
    b.set(x,y+11,s.lt);
    b.rect(x+4,y+12,2,1,blush);
    b.stamp(['.h.','hds','.ds'],x+8,y+10,{h:s.lt,d:s.dk,s:s.base});
  }else{
    for(const i of [0,13])b.set(x+i,y+11,blush);
    b.rect(x+2,y+12,2,1,blush);
    b.rect(x+10,y+12,2,1,blush);
    b.set(x+6,y+11,s.lt);
    b.set(x+7,y+12,mid);
  }
  const mark=finish(a.skinDetail);
  if(mark&&a.skinDetail)cheekArt(b,cut(a.skinDetail),mark,x,y,side,s);
  drawFacialHair(dc);
  tailor(dc,'face');
  const mouth=x+(side?2:6);
  const lip=mix(s.dd,a.look==='f'?'#942e44':'#582939',.5);
  // The lip owns row 13. Preserve the moustache above it and the
  // chin below it unless an open mouth actually occupies that pixel.
  const gap=r.mouth==='wide'?4:side?1:2;
  const start=mouth-(gap===4?1:0);
  if(r.mouth==='wide'||r.mouth==='open'){
    b.rect(start,y+13,side?2:gap,1,p.mouthOpen);
    b.rect(mouth,y+14,side?1:2,1,'#da7773');
  }else{
    b.rect(mouth,y+13,gap,1,lip);
    if(r.mouth==='frown'){
      if(!side)b.set(mouth-1,y+14,lip);
      b.set(mouth+gap,y+14,lip);
    }
  }
}

function drawExpression(dc:Dc){
  const {b,p,r,a}=dc;
  if(r.view==='up')return;
  const side=r.view==='side',x=HX+r.lean,y=HY+r.ub+r.hd;
  const ink=mix(p.hair.dd,'#241a31',.65);
  const brow=mix(p.skin.dk,p.hair.dk,.64);
  const n=finish(a.eyeStyle);
  for(const i of side?[3]:[4,9]){
    const u=x+i,dir=i===9?1:-1;
    if(n&&a.eyeStyle){
      irisArt(b,cut(a.eyeStyle),n,u,y+10,dir,a.eyes,p.hair,p.skin,r.eyes,side);
      continue;
    }
    // Clear the same aperture in every expression, including blinks.
    b.rect(u-1,y+9,3,3,p.skin.base);
    b.set(u,y+8,brow);
    b.set(u+dir,y+(r.mouth==='frown'?9:8),brow);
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
      b.rect(u-1,y+9,3,1,brow);
      b.set(u+(side?1:dir),y+10,'#fff6e2');
      b.set(u+(side?-1:-dir),y+10,mix(p.skin.base,p.skin.dk,.25));
      b.set(u,y+10,'#1d1826');
      b.set(u+(side?1:dir),y+11,mix(p.skin.lt,'#ffffff',.36));
    }
    b.set(u,y+11,half?ink:a.eyes);
  }
}

function drawFacialHair(dc: Dc): void {
  const style = dc.a.facialHair ?? 'none';
  if (style === 'none' || dc.r.view === 'up') return;
  if(finish(dc.design.facialHair))return;
  const { b, p, r } = dc;
  const ox = HX + r.lean;
  const oy = HY + r.ub + r.hd;
  const c = style === 'stubble' ? p.stubble : p.hair.base;
  const cd = style === 'stubble' ? shade(p.stubble, -0.04) : p.hair.dk;
  const put = (cx: number, cy: number, col = c) => b.set(ox + cx, oy + cy, col);
  if (r.view === 'down') {
    if (style === 'beard' || style === 'stubble') {
      for (const cx of [1, 12]) for (const cy of [10, 11]) put(cx, cy, cd);
      for (let cx = 1; cx <= 12; cx++) put(cx, 12, cx > 9 ? cd : c);
      for (let cx = 2; cx <= 11; cx++) if (cx < 6 || cx > 7) put(cx, 13, cx > 9 ? cd : c);
      for (let cx = 3; cx <= 10; cx++) put(cx, 14, cd);
      if (style === 'beard') {
        put(5, 12, p.hair.dk);
        put(8, 12, p.hair.dk);
      }
    } else if (style === 'mustache') {
      for (let cx = 5; cx <= 8; cx++) put(cx, 12, cx === 8 ? cd : c);
    } else if (style === 'goatee') {
      put(5, 13, c);
      put(8, 13, cd);
      for (let cx = 5; cx <= 8; cx++) put(cx, 14, cx > 6 ? cd : c);
    }
  } else {
    if (style === 'beard' || style === 'stubble') {
      for (const cy of [10, 11]) put(7, cy, cd);
      for (let cx = 1; cx <= 8; cx++) put(cx, 12, c);
      for (let cx = 1; cx <= 8; cx++) if (cx !== 2) put(cx, 13, cx > 5 ? cd : c);
      for (let cx = 2; cx <= 8; cx++) put(cx, 14, cd);
    } else if (style === 'mustache') {
      put(1, 12, c);
      put(2, 12, c);
      put(3, 12, cd);
    } else if (style === 'goatee') {
      put(1, 13, c);
      put(2, 14, c);
      put(3, 14, cd);
    }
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
const cups=[
  ['.mm.','hham','haad','maad','.dd.'],
  ['.gg.','mhhd','hada','mggd','.dd.'],
  ['.ma.','ahhm','hddm','ahhm','.dd.'],
  ['hham','hggd','mgad','maad','mggd'],
  ['.hm.','hamd','hagD','mamd','.dd.'],
  ['h..h','ahha','mgad','mgad','.dd.'],
  ['.gg.','hham','mgmd','hham','.dd.'],
  ['.mm.','hggd','ghhg','maad','.gg.'],
];
const pendants=[
  ['.g.','.h.','.a.','.d.'],['.g.','hah','.d.'],
  ['.h.','g.g','g.g','.g.'],['.g.','.a.','hah','dad','.d.'],
  ['.h.','ghg','a.a'],['.g.','.a.','ghg','.g.','.d.'],
  ['.g.','hah','.d.','a.a','.h.'],['.h.','hah','aga','dad','.g.'],
];
function earwear(dc:Dc,n:number){
  const {b,p,r,a}=dc;
  const x=HX+r.lean,y=HY+r.ub+r.hd,side=r.view==='side';
  const it=p.item;
  const pal={a:it.base,h:it.hi,m:it.dk,d:it.dd,g:'#ffce73',D:dc.spark?'#fff6ca':it.lt};
  if(a.accessory==='headphones'){
    if(side){
      b.stamp(['.hham','hamm.','ma...'],x+6,y+2,pal);
      b.rect(x+7,y+4,2,5,it.dk);
      b.rect(x+7,y+4,1,4,it.lt);
    }else{
      b.stamp(['...hhhaaaaa...','..ammmmmmmmd..','.am........md.'],x,y+1,pal);
      for(const u of [x+1,x+12])b.rect(u,y+4,1,5,it.dk);
    }
    for(const u of side?[7]:[-2,12]){
      b.stamp(cups[n-1],x+u,y+8,pal);
      if(n===5||n===8)b.set(x+u+1,y+10,pal.D);
    }
  }else{
    for(const u of side?[9]:[0,13]){
      const pendant=pendants[n-1];
      b.stamp(pendant,x+u-1,y+12,pal);
      if(dc.spark&&pendant.length>3)b.set(x+u,y+12,'#fff7dd');
    }
  }
}

function tailor(dc:Dc, part:'head'|'face'|'chest'|'waist') {
  const {a,b,p,r,design}=dc;
  const side=r.view==='side', back=r.view==='up';
  const x=HX+r.lean, y=HY+r.ub+r.hd;
  const glint=dc.spark ? '#fff7da' : '#aadced';
  if(part==='face'){
    const n=finish(design.facialHair);
    if(n&&!back)whiskerArt(b,a.facialHair!,n,x,y,p.hair,p.skin,side);
    return;
  }
  if(part==='head'){
    const n=finish(design.accessory), it=p.item;
    if(back&&a.accessory==='cap'){
      b.stamp(['.mmmmmm.','aaagaaaa'],x+3,y+5,{m:it.dk,a:it.base,g:'#ffce73'});
      if(n<9)return;
    }
    if(n>=9 && toppers[n-9]){
      const u=x+(side?1:3),v=Math.max(1,y);
      if(!back)b.rect(u+1,v+6,7,1,it.dd);
      b.stamp(toppers[n-9],u,v,{i:'#221c37',y:'#ffda56',r:'#ff6359',o:'#c77839',g:'#60da7d',w:'#fff8df',h:it.hi,a:it.base});
      b.set(u+(dc.spark?10:-2),v+2,glint);
      if(dc.spark)b.set(u+10,v+3,it.lt);
      return;
    }
    if(n>=5){
      const hat=!back&&(a.accessory==='cap'||a.accessory==='beanie');
      const motif=[['.h.','hah','.d.'],['hhh','.d.','a.a'],['h.h','aaa','d.d'],['..h','.a.','d..']][n-5];
      if(hat)b.stamp(motif,x+(side?2:5),y+3,{a:it.base,h:it.hi,d:it.dk});
    }
    if(a.accessory==='glasses' || a.accessory==='sunglasses'){
      if(!back)for(const i of side?[1]:[2,11]){
        b.set(x+i,y+9,glint);
        if(n>=5)b.set(x+i,y+8,n===5||n===8?'#ffbf65':it.lt);
      }
    } else if(a.accessory==='cap'||a.accessory==='beanie'){
      if(n===1 || n===4)b.rect(x+2,y+5,10,1,p.acc.base);
      if(n===2 || n===4)b.rect(x+6,y+2,2,4,p.acc.hi);
      if(n===3)b.stamp(['.o.','ooo','.d.'],x+(side?3:6),y+3,{o:'#ffcf69',d:'#ab6433'});
      b.set(x+3,y+4,it.hi);
      if(n){
        const edge=n===2||n===6?1:0;
        if(n===4||n===8)for(const i of [0,11])b.stamp(['.h.','hah','ada'],x+i,y,{h:it.hi,a:it.base,d:it.dd});
        if(n===1||n===5)b.rect(x+edge,y+6,14-edge*2,1,it.lt);
        if(n===2||n===6)for(const i of [1,11])b.rect(x+i,y+4,2,4,it.dk);
        const crown=[['..h..','.hah.','addda'],['..g..','.ggg.','hgagh'],['h...h','ah.ha','dadad'],['hhh..','ahhh.','daaaa'],
          ['.hhh.','hhghh','.ddd.'],['.h.h.','hahag','ddddd'],['h...g','hh.gg','ahgga'],['..h..','ahgha','ddddd']];
        const mid=side?3:5;
        b.stamp(crown[n-1],x+mid,y,{h:it.hi,a:it.base,d:it.dk,g:'#ffc865'});
        if(a.accessory==='cap')b.rect(x+(side?-2:1),y+7,side?6:12,1,n%2?it.dd:p.acc.base);
        else for(let j=1;j<14;j+=2)b.set(x+j,y+5,it.dd);
      }
    }
    return;
  }
  if(part==='chest'){
    const u=8+r.lean, v=18+r.ub, w=side?7:8;
    b.rect(u,v+1,1,3,p.top.hi);
    b.rect(u+w-2,v+4,2,1,p.top.dk);
    b.set(u+1,v+4,p.top.lt);
    b.rect(u+1,v+5,w-2,1,mix(p.top.base,p.top.dk,.48));
    b.set(u+w-2,v+2,p.top.lt);
    return;
  }
  const n=finish(design.bottomStyle), u=side?9:8, v=24+r.ub, w=side?5:8;
  if(r.seated){
    lapArt(b,a.bottomStyle??'pants',n,side?8:u,side?v-1:v,p.bottom,p.acc,side);
    // Only the lifted toe sits in front of the lap.
    if(r.toeTap&&r.view==='down'){
      b.rect(13,29,3,1,p.shoes.base);
      b.set(13,29,p.shoes.lt);
      footwear(dc,13,29,3);
    }
    return;
  }
  if(n){
    waistDetail(b,a.bottomStyle??'pants',n,u,v,p.bottom,p.acc,r.view);
    return;
  }
  b.set(u+1,v,p.bottom.hi);
  b.rect(u+w-2,v+1,1,2,p.bottom.dk);
  b.set(u+w-3,v+1,p.bottom.lt);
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
  if(edition&&(a.accessory==='earrings'||a.accessory==='headphones')){
    earwear(dc,edition);
    return;
  }
  switch (a.accessory) {
    case 'glasses': {
      // Open lenses leave both iris pixels visible, even with a pale dye.
      if(v==='up'){put(0,10,it.dk);put(13,10,it.dk);break}
      const kind=finish(dc.design.accessory);
      const frame=mix(it.base,'#161225',.56);
      for(const mid of v==='down'?[4,9]:[3]){
        const left=mid-2,right=mid+2;
        if(kind===3||kind===7)b.rect(ox+left,oy+8,5,1,kind===3?it.dk:'#ffcf73');
        if(kind===4||kind===8)put(mid+(mid>6?2:-2),8,it.base);
        const temple=mid>6?right:left;
        for(let i=left+1;i<right;i++){
          put(i,9,frame);
          if(kind!==2 && kind!==6)put(i,12,mix(frame,p.skin.base,.34));
        }
        for(const i of [left,right]){
          put(i,10,frame);
          if(v==='side'||i===2||i===11)put(i,11,frame);
          if(kind===1||kind===5)put(i,9,it.lt);
        }
        // Keep specular pixels on the bevel, clear of the entire lens.
        put(left+1,9,it.lt);
        if(kind===5||kind===6){
          put(temple,10,mix(it.lt,'#9dedff',.52));
          put(temple,11,it.dk);
        }
        if(kind===3||kind===7)put(left,9,'#ffd372');
        if(kind>=4)put(mid+(mid>6?2:-2),12,it.hi);
      }
      if(v==='side')b.rect(ox+5,oy+10,4,1,frame);
      else for(const i of [1,6,7,12])put(i,10,frame);
      break;
    }
    case 'sunglasses': {
      if(v==='up'){
        put(0,10,it.dd);
        put(13,10,it.dd);
        break;
      }
      const lens=mix(it.dd,'#151931',.68);
      const sky=mix(it.base,'#679ac2',.46);
      for(const mid of v==='down'?[4,9]:[3]){
        b.rect(ox+mid-2,oy+9,5,1,it.dd);
        b.rect(ox+mid-2,oy+10,5,2,lens);
        b.rect(ox+mid-1,oy+12,3,1,it.dd);
        b.rect(ox+mid-1,oy+10,3,1,sky);
        put(mid,10,it.hi);
        put(mid-1,11,sky);
      }
      if(v==='side')b.rect(ox+5,oy+10,4,1,it.dk);
      else for(const i of [0,1,6,7,12,13])put(i,10,it.dk);
      break;
    }
    case 'headphones': {
      if (v === 'side') {
        for (let cx = 5; cx <= 9; cx++) put(cx, 2, cx === 7 ? it.lt : it.base);
        put(4, 3, it.base);
        put(10, 3, it.dk);
        for (let cy = 4; cy <= 8; cy++) put(7, cy, it.dk);
        for (let cy = 9; cy <= 12; cy++) for (let cx = 6; cx <= 9; cx++) put(cx, cy, cy === 9 || cx === 6 ? it.lt : it.base);
        put(9, 12, it.dk);
      } else {
        for (let cx = 3; cx <= 10; cx++) put(cx, 1, cx < 6 ? it.lt : it.base);
        put(2, 2, it.base);
        put(11, 2, it.dk);
        for (let cy = 3; cy <= 8; cy++) {
          put(1, cy, it.base);
          put(12, cy, it.dk);
        }
        for (let cy = 9; cy <= 12; cy++) {
          put(0, cy, it.base);
          put(1, cy, cy === 9 ? it.lt : it.base);
          put(12, cy, it.dk);
          put(13, cy, it.dk);
        }
      }
      break;
    }
    case 'cap': {
      const brim = it.dk;
      if (v === 'down') {
        const rows = ['....oooooo....', '..oohhhhoooo..', '.ohhHhhhooood.', '.oohhhooooood.', 'bbbbbbbbbbbbbb'];
        b.stamp(rows, ox, oy + 2, { o: it.base, h: it.lt, H: it.hi, d: it.dk, b: brim });
        put(6, 3, '#f4f2ee');
        put(7, 3, '#f4f2ee');
      } else if (v === 'up') {
        const rows = ['....oooooo....', '..oohhhhoooo..', '.ohhHhhhooood.', '.oohhhooooood.', '.oooo....oodd.', '.....d..d.....'];
        b.stamp(rows, ox, oy + 2, { o: it.base, h: it.lt, H: it.hi, d: it.dk });
      } else {
        const rows = ['.....oooooo...', '...oohhhhooo..', '..ohHhhhoooood', '..ohhhooooooo.', 'bbbbbboooood..'];
        b.stamp(rows, ox - 1, oy + 2, { o: it.base, h: it.lt, H: it.hi, d: it.dk, b: brim });
      }
      break;
    }
    case 'beanie': {
      const rib = it.dk;
      const rows =
        v === 'side'
          ? ['.....ww.......', '....oooooo....', '..oohhhooooo..', '.ohhHhhoooood.', '.ohhhhooooood.', '.rrrrrrrrrrrr.']
          : ['......ww......', '....oooooo....', '..oohhhooooo..', '.ohhHhhoooood.', '.ohhhhooooood.', 'rrrrrrrrrrrrrr'];
      b.stamp(rows, ox, oy + 1, { o: it.base, h: it.lt, H: it.hi, d: it.dk, r: rib, w: '#f4f2ee' });
      for (let cx = 1; cx <= 12; cx += 2) put(cx, 6, shade(rib, -0.06));
      break;
    }
    case 'earrings': {
      if (v === 'down') {
        put(0, 12, it.base);
        put(13, 12, it.dk);
      } else if (v === 'side') put(8, 12, it.base);
      break;
    }
    case 'bow': {
      const rows = ['oo.oo', 'ohdho', '.o.o.'];
      const pal = { o: it.base, h: it.lt, d: it.dd };
      if (v === 'down') b.stamp(rows, ox + 8, oy + 2, pal);
      else if (v === 'up') b.stamp(rows, ox + 1, oy + 2, pal);
      else b.stamp(rows, ox + 7, oy + 1, pal);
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
function footwear(dc:Dc,x:number,y:number,width:number,dim=false) {
  const {a,p,b}=dc;
  const n=finish(a.shoeStyle);
  b.set(x+1,y,dim?p.shoes.base:p.shoes.lt);
  if(!n||!a.shoeStyle)return;
  const trim=mix(p.shoes.base,['#f9e3ae','#62e1b5','#aac5ff','#fa789c','#4ee5eb','#ff914e','#ce87ff','#bfef73'][n-1],dim ? .44 : .78);
  const right=dc.r.view!=='side'&&x>=12;
  if(dc.r.seated){
    const kind=cut(a.shoeStyle);
    const toe=right?x+width-1:x;
    b.set(toe,y,kind==='loafer'?'#ffcd79':trim);
    b.set(x+1,y,n%2?p.shoes.hi:p.shoes.dk);
    if(kind==='boot'||kind==='sneaker')b.set(toe,y-1,kind==='boot'?p.shoes.dk:trim);
    if(kind==='skate'||kind==='runner')b.set(toe+(right?1:-1),y,kind==='skate'?p.shoes.base:trim);
    return;
  }
  shoeProfile(b,cut(a.shoeStyle),n,right?x:x-1,y,dim?ramp(p.shoes.dk,.08):p.shoes,trim,right,dc.r.view);
}

function drawLegs(dc: Dc, garmentOnly = false): void {
  const { b, p, r, a } = dc;
  const pants = p.bottom;
  const sh = p.shoes;
  const style = a.bottomStyle ?? 'pants';
  const skinLeg = style !== 'pants';
  if (r.view === 'side') {
    drawLegsSide(dc, pants, sh, skinLeg);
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
      if (skinLeg) {
        b.rect(9, y0 + 2, 2, 1, p.skin.base);
        b.rect(13, y0 + 2, 2, 1, p.skin.dk);
      } else {
        b.rect(8, y0 + 2, 3, 1, pants.dk);
        b.rect(13, y0 + 2, 3, 1, pants.dk);
      }
      b.rect(8, 30, 3, 1, sh.base);
      b.set(8, 30, sh.lt);
      if (r.toeTap) {
        b.set(14, 30, sh.dk);
      } else {
        b.rect(13, 30, 3, 1, sh.base);
        b.set(13, 30, sh.lt);
      }
      footwear(dc,8,30,3);
      if(!r.toeTap)footwear(dc,13,30,3);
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
  if (style === 'skirt') {
    b.rect(7, top + 2, 10, 1, pants.base);
    b.set(16, top + 2, pants.dk);
    b.rect(8, top + 2, 1, 1, pants.lt);
    b.set(11, top + 1, pants.dk);
    b.set(12, top + 2, pants.dk);
  }
  const leg = (x: number, dyFoot: number, shadeRight: boolean) => {
    const y1 = 28 + dyFoot;
    for (let y = top + 2; y <= y1; y++) {
      const isSkin = skinLeg && y >= top + 3;
      if (garmentOnly && isSkin) break;
      const c = isSkin ? p.skin : pants;
      b.set(x, y, c.base);
      b.set(x + 1, y, c.base);
      b.set(x + 2, y, shadeRight ? c.dk : c.base);
    }
    if (garmentOnly) return;
    // Sapato: duas linhas, ponta clara, sola escura.
    b.rect(x, y1 + 1, 3, 1, sh.base);
    b.set(x, y1 + 1, sh.hi);
    b.set(x+1,y1+2,sh.dd);
    b.rect(x, y1 + 2, 3, 1, sh.dk);
    footwear(dc,x,y1+1,3);
  };
  const a1 = r.view === 'up' ? r.legB.dy : r.legA.dy;
  const b1 = r.view === 'up' ? r.legA.dy : r.legB.dy;
  leg(8, a1, true);
  leg(13, b1, true);
  if (!skinLeg || style === 'shorts') {
    b.set(10, top + 2, pants.dk);
    b.set(13, top + 2, pants.base);
  }
}

function drawLegsSide(dc: Dc, pants: Ramp, sh: Ramp, skinLeg: boolean): void {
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
    if (r.toeTap) {
      // Ponta do pé levantada, calcanhar apoiado.
      b.rect(5, 29, 2, 1, sh.base);
      b.set(5, 29, sh.lt);
      b.rect(7, 30, 2, 1, sh.base);
    } else {
      b.rect(5, 30, 4, 1, sh.base);
      b.set(5, 30, sh.lt);
    }
    footwear(dc,5,r.toeTap?29:30,r.toeTap?2:4);
    return;
  }
  const top = 24 + r.ub;
  b.rect(9, top, 5, 2, pants.base);
  b.set(9, top, pants.lt);
  b.set(13, top, pants.dk);
  b.set(13, top + 1, pants.dk);
  if (style === 'skirt') {
    b.rect(8, top + 1, 7, 2, pants.base);
    b.set(8, top + 1, pants.lt);
    b.set(14, top + 2, pants.dk);
  }
  const leg = (dx: number, lift: number, dim: boolean) => {
    // Perna de 3px do quadril (x≈11) ao pé deslocado `dx`.
    const pc = dim ? ramp(pants.dk, 0.07) : pants;
    const sc = dim ? ramp(p.skin.dk, 0.07) : p.skin;
    const shc = dim ? ramp(sh.dk, 0.08) : sh;
    const y0 = top + 2;
    const y1 = 28 - lift;
    for (let y = y0; y <= y1; y++) {
      const tt = (y - y0) / Math.max(1, y1 - y0);
      const x = Math.round(10 + dx * tt - (lift>0 ? 1.5*4*tt*(1-tt) : 0));
      const c = skinLeg && y >= top + 3 ? sc : pc;
      b.set(x, y, c.lt);
      b.set(x + 1, y, c.base);
      b.set(x + 2, y, c.dk);
    }
    const fx = Math.round(10 + dx);
    b.rect(fx - 1, y1 + 1, 4, 1, shc.base);
    b.set(fx - 1, y1 + 1, shc.hi);
    b.set(fx+1,y1+1,shc.lt);
    b.rect(fx - 1, y1 + 2, 4, 1, shc.dk);
    footwear(dc,fx-1,y1+1,4,dim);
  };
  leg(r.legA.dx, -r.legA.dy, true);
  leg(r.legB.dx, -r.legB.dy, false);
}

function drawTorso(dc: Dc): void {
  const { b, p, r, a } = dc;
  const y = 18 + r.ub;
  const t = p.top;
  const ac = p.acc;
  const lx = r.lean;
  const edition=finish(dc.design.topStyle);
  if(edition){
    seams(b,a.topStyle,edition,8+lx,y,t,ac,r.view);
    drawLanyard(dc);
    return;
  }
  if (r.view === 'side') {
    // Tronco de perfil (x 8..14), frente à esquerda.
    b.rect(8 + lx, y, 7, 6, t.base);
    for (let yy = y; yy < y + 6; yy++) {
      b.set(8 + lx, yy, t.lt);
      b.set(14 + lx, yy, t.dk);
    }
    b.rect(8 + lx, y + 5, 7, 1, t.dk);
    switch (a.topStyle) {
      case 'hoodie':
        b.rect(12 + lx, y - 1, 3, 2, t.dk);
        b.set(13 + lx, y - 1, t.base);
        b.set(9 + lx, y + 1, ac.base);
        b.set(9 + lx, y + 2, ac.base);
        b.rect(9 + lx, y + 4, 4, 1, t.dk);
        break;
      case 'shirt_tie':
        b.set(9 + lx, y, t.hi);
        b.set(10 + lx, y, t.hi);
        for (let yy = y + 1; yy <= y + 4; yy++) b.set(9 + lx, yy, ac.base);
        b.set(9 + lx, y, ac.dk);
        break;
      case 'jacket':
        b.set(9 + lx, y + 1, ac.base);
        b.set(9 + lx, y + 2, ac.base);
        b.set(9 + lx, y + 3, ac.base);
        b.set(10 + lx, y, t.hi);
        break;
      case 'sweater':
        b.rect(9 + lx, y + 2, 6, 1, ac.base);
        b.rect(9 + lx, y + 5, 6, 1, t.dd);
        break;
      case 'polo':
        b.set(10 + lx, y, ac.base);
        b.set(11 + lx, y, ac.base);
        break;
      case 'blouse':
        b.set(9 + lx, y, ac.lt);
        b.set(10 + lx, y, ac.lt);
        b.set(9 + lx, y + 2, ac.base);
        b.rect(8 + lx, y + 5, 7, 1, t.dk);
        break;
      case 'tshirt':
        b.set(9 + lx, y + 2, ac.base);
        break;
    }
    tailor(dc,'chest');
    drawLanyard(dc);
    return;
  }
  // Frente / costas: x 8..15.
  b.rect(8, y, 8, 6, t.base);
  for (let yy = y; yy < y + 6; yy++) {
    b.set(8, yy, t.lt);
    b.set(15, yy, t.dk);
  }
  b.rect(8, y + 5, 8, 1, t.dk);
  b.set(8, y + 5, t.base);
  const front = r.view === 'down';
  switch (a.topStyle) {
    case 'tshirt':
      b.rect(10, y, 4, 1, t.dk);
      if (front) {
        b.rect(10, y + 2, 2, 2, ac.base);
        b.set(11, y + 3, ac.dk);
      }
      break;
    case 'hoodie':
      if (front) {
        b.rect(9, y, 6, 1, t.dk);
        b.set(9, y, t.lt);
        b.set(10, y + 1, ac.lt);
        b.set(10, y + 2, ac.base);
        b.set(13, y + 1, ac.lt);
        b.set(13, y + 2, ac.base);
        b.rect(9, y + 3, 6, 2, t.dk);
        b.rect(10, y + 3, 4, 1, t.base);
      } else {
        b.rect(9, y, 6, 3, t.dk);
        b.rect(10, y, 4, 2, t.dd);
        b.rect(10, y, 4, 1, t.dk);
      }
      b.rect(8, y + 5, 8, 1, t.dd);
      break;
    case 'shirt_tie':
      if (front) {
        b.set(9, y, t.hi);
        b.set(10, y, t.hi);
        b.set(13, y, t.hi);
        b.set(14, y, t.hi);
        b.set(11, y, ac.lt);
        b.set(12, y, ac.base);
        for (let yy = y + 1; yy <= y + 4; yy++) {
          b.set(11, yy, ac.base);
          b.set(12, yy, ac.dk);
        }
        b.set(11, y + 5, ac.dk);
      } else {
        b.rect(9, y, 6, 1, t.hi);
      }
      break;
    case 'sweater':
      if (front) b.rect(10, y, 4, 1, t.dd);
      b.rect(8, y + 2, 8, 1, ac.base);
      b.set(15, y + 2, ac.dk);
      b.rect(8, y + 5, 8, 1, t.dd);
      break;
    case 'jacket':
      if (front) {
        b.rect(10, y, 4, 6, ac.base);
        b.set(13, y, ac.dk);
        for (let yy = y; yy < y + 6; yy++) b.set(13, yy, ac.dk);
        b.set(10, y, t.hi);
        b.set(13, y, t.lt);
        b.set(10, y + 1, t.lt);
        b.set(13, y + 1, t.base);
      } else {
        b.vline(11, y + 1, y + 5, t.dk);
        b.rect(9, y, 6, 1, t.lt);
      }
      break;
    case 'blouse':
      if (front) {
        b.rect(9, y, 6, 1, ac.lt);
        b.set(11, y + 1, ac.lt);
        b.set(12, y + 1, ac.base);
        b.set(11, y + 3, ac.dk);
      } else b.rect(9, y, 6, 1, ac.base);
      b.rect(7, y + 5, 10, 1, t.dk);
      b.set(7, y + 5, t.base);
      break;
    case 'polo':
      if (front) {
        b.set(9, y, ac.lt);
        b.set(10, y, ac.base);
        b.set(13, y, ac.base);
        b.set(14, y, ac.dk);
        b.set(11, y, t.dk);
        b.set(12, y, t.dk);
        b.set(11, y + 1, t.dk);
        b.set(11, y + 2, ac.lt);
      } else b.rect(9, y, 6, 1, ac.base);
      break;
  }
  tailor(dc,'chest');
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

export function renderCharacter(req: CharacterFrameRequest): BufSprite {
  if (req.dir === 'right') {
    const left = renderCharacter({ ...req, dir: 'left' });
    return { buf: left.buf.flipped(), ax: CHAR_W - left.ax, ay: left.ay };
  }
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

  const headStack = () => {
    drawHead(dc);
    drawHair(dc, 'front');
    drawExpression(dc);
    if(req.pose==='sulk'&&view!=='up'){
      for(const i of view==='side'?[3]:[3,10]){
        const x=HX+r.lean+i,y=HY+r.ub+r.hd+(a.accessory==='glasses'?13:12);
        b.rect(x,y,1,req.frame%2?3:1,'#61c5ed');
        b.set(x,y+(req.frame%2?2:0),'#e4faff');
        if(req.frame%2&&i!==3)b.set(x+1,y+4,'#80e2ff');
      }
    }
    if(!hideAccessory){
      drawAccessory(dc);
      tailor(dc,'head');
    }
    drawCostume(dc, req.costume);
  };

  if (view !== 'side' && r.itemAt) {
    // Item em posição fixa (pipoca na pose 'wait'). De costas: balde e braços antes da cabeça (a mão
    // que vai à boca some atrás dela). De frente: cabeça, balde, braço que abraça e a mão por cima.
    drawLegs(dc);
    tailor(dc,'waist');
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
    tailor(dc,'waist');
    drawTorso(dc);
    headStack();
    if (ip && !r.itemBehind) drawItem(dc, ip[0], ip[1]);
    drawArm(dc, r.armB, sr, sleeve, 0, true);
  } else {
    drawLegs(dc);
    tailor(dc,'waist');
    const armsBehindHead = r.view === 'up' && (req.pose === 'type' || req.pose === 'use' || req.pose === 'drink');
    drawTorso(dc);
    if (armsBehindHead) {
      drawArm(dc, r.armA, sr, sleeve);
      drawArm(dc, r.armB, sr, sleeve);
    }
    const raisedHigh = (arm: Arm) => arm.pts[arm.pts.length - 1][1] < 16;
    if (r.crossFront === null && !armsBehindHead) {
      const gripping = ip && !r.itemBehind && r.twoHands;
      if (!raisedHigh(r.armA) && !gripping) drawArm(dc, r.armA, sr, sleeve);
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
      if (raisedHigh(r.armA)) drawArm(dc, r.armA, sr, sleeve);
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

  // Keep the hand-painted colours on tiny props and expressive mouths.
  if(!ip && r.mouth!=='wide' && req.pose!=='groom')modelLight(b);
  b.outline();
  if (!r.seated) b.shadow(CHAR_AX, CHAR_AY - 0.5, 6, 2, '#1c2034', 0.2);
  return { buf: b, ax: CHAR_AX, ay: CHAR_AY };
}

// Compose a dressing-room sample from the same parts as the rig. No fixed
// crop of an equipped character, so hair, glasses and held props cannot
// conceal the selected feature. The large preview retains the entire outfit.
export function studioSample(design:Appearance,key:string){
  const b=new PixelBuf(CHAR_W,CHAR_H);
  const a={...design,hairStyle:cut(design.hairStyle),accessory:cut(design.accessory),
    facialHair:cut(design.facialHair??'none'),bottomStyle:cut(design.bottomStyle??'pants'),topStyle:cut(design.topStyle)};
  const r=makeRig({appearance:design,dir:'down',pose:'stand',frame:0},'down');
  r.ub=0;
  const p=paletteOf(a);
  const covered=key==='accessory'&&(a.accessory==='cap'||a.accessory==='beanie');
  const dc:Dc={a,b,design,p,r,sway:0,spark:false,covered};
  if(key==='topStyle'){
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
    for(const x of [8,13]){
      b.rect(x,16,3,1,p.shoes.base);
      b.rect(x,17,3,1,p.shoes.dk);
      footwear(dc,x,16,3);
    }
  }else if(key==='bottomStyle'){
    drawLegs(dc, true);
    tailor(dc,'waist');
  }else{
    if(key!=='accessory')a.accessory='none';
    if(key!=='facialHair')a.facialHair='none';
    if(key!=='skinDetail')a.skinDetail='none';
    if(key!=='eyeStyle')a.eyeStyle='none';
    const portrait={...dc,design:{...design,accessory:key==='accessory'?design.accessory:'none',
      facialHair:key==='facialHair'?design.facialHair:'none'}};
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
    if(key==='accessory'){drawAccessory(portrait);tailor(portrait,'head')}
  }
  modelLight(b);b.outline();
  return b;
}
