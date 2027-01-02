// Testes das partes puras do módulo de arte (sem DOM): aparência, templates, personagens, móveis,
// pisos, paredes, ícones, temas e os desenhos por quadro (com um contexto falso).
import { describe, expect, it, vi } from 'vitest';
import {avatarCanvas,characterSprite,paintCharacter} from './index';
import { shoeStyles, skinDetails, eyeStyles, ACCESSORIES, BOTTOM_STYLES, FACIAL_HAIR, HAIR_STYLES, PART_KEYS, TOP_STYLES } from '../../../shared/appearance';
import { FURNITURE, TILE, type Accessory, type Appearance, type Dir, type FloorKind, type FurnitureKind, type HairStyle, type HeldItem, type Pose, type ScreenMode, type TopStyle, type WallPattern } from './api';
import { appearanceFromSeed, appearanceKey, editorConflict, editorOptions, fitToOptions } from './character/appearance';
import { HAIR, HEAD_BASE } from './character/hair';
import { studioEyeStrip, studioSample, CHAR_AX, CHAR_AY, CHAR_H, CHAR_W, POSE_DURATION, POSE_FRAMES, isSeated, renderCharacter } from './character/render';
import { PixelBuf } from './core/pixbuf';
import type { BufSprite } from './core/sprite';
import { drawBoard, drawClock, drawScreen, drawWindowView } from './dynamic';
import { normalizeFurniture, renderFurniture } from './furniture/index';
import { ICON_NAMES, iconTemplates, renderIcon } from './icons';
import { CHUNK_PX, floorChunk } from './surfaces/floor';
import { southWallTile, wallFaceTile } from './surfaces/walls';
import { THEME_COUNT, roomTheme } from './theme';

const DIRS: Dir[] = ['down', 'left', 'up', 'right'];

/** Resumo FNV-1a dos bytes (para comparar imagens sem depender de Buffer/Node). */
function digest(data: Uint8ClampedArray): string {
  let h = 0x811c9dc5;
  let g = 0x01000193;
  for (let i = 0; i < data.length; i++) {
    h = Math.imul(h ^ data[i], 0x01000193);
    g = Math.imul(g ^ data[i], 0x5bd1e995) + i;
  }
  return `${h >>> 0}:${g >>> 0}`;
}
/** Quantos pixels opacos do buffer têm exatamente a cor `hex` (#rrggbb). */
function countColor(buf: PixelBuf, hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16;
  const g = (n >> 8) & 255;
  const b = n & 255;
  let c = 0;
  for (let i = 0; i < buf.data.length; i += 4) if (buf.data[i + 3] > 200 && buf.data[i] === r && buf.data[i + 1] === g && buf.data[i + 2] === b) c++;
  return c;
}

/** Desenha sprites (âncora no ponto dado) num buffer grande, na ordem — como o mundo compõe. */
function compose(...layers: [BufSprite, number, number][]): PixelBuf {
  const out = new PixelBuf(96, 96);
  for (const [s, x, y] of layers) out.draw(s.buf, x - s.ax, y - s.ay);
  return out;
}
const POSES = Object.keys(POSE_FRAMES) as Pose[];
const HELD: HeldItem[] = [
  'none', 'coffee', 'water', 'papers', 'laptop', 'book', 'box', 'paddle', 'popcorn',
  'controller', 'rock', 'paper', 'scissors', 'phone', 'lipstick', 'comb',
];
const SCREEN_MODES: ScreenMode[] = ['off', 'standby', 'idle', 'code', 'terminal', 'browser', 'search', 'chat', 'docs', 'tasks', 'alert', 'progress', 'show', 'game'];

describe('appearanceFromSeed', () => {
  it('é determinística', () => {
    for (const seed of [0, 1, 42, 123456, 0xffffffff]) {
      expect(appearanceFromSeed(seed)).toEqual(appearanceFromSeed(seed));
      expect(appearanceFromSeed(seed, { look: 'f', sub: true })).toEqual(appearanceFromSeed(seed, { look: 'f', sub: true }));
    }
  });

  it('gera grande variedade em 40 sementes', () => {
    const list = Array.from({ length: 40 }, (_, i) => appearanceFromSeed(i + 1));
    const distinct = (f: (a: (typeof list)[number]) => string) => new Set(list.map(f)).size;
    expect(new Set(list.map(appearanceKey)).size).toBe(40);
    expect(distinct((a) => a.hairStyle)).toBeGreaterThanOrEqual(10);
    expect(distinct((a) => a.topStyle)).toBeGreaterThanOrEqual(6);
    expect(distinct((a) => a.skin)).toBeGreaterThanOrEqual(6);
    expect(distinct((a) => a.hair)).toBeGreaterThanOrEqual(6);
    expect(distinct((a) => a.accessory)).toBeGreaterThanOrEqual(5);
  });

  it('cobre todos os estilos de cabelo e roupa ao longo de muitas sementes', () => {
    const hair = new Set<string>();
    const tops = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const a = appearanceFromSeed(i);
      hair.add(a.hairStyle);
      tops.add(a.topStyle);
    }
    expect(hair.size).toBe(14);
    expect(tops.size).toBe(7);
  });

  it('respeita look (sem barba para f) e crachá para subagentes', () => {
    for (let i = 0; i < 300; i++) {
      const f = appearanceFromSeed(i, { look: 'f' });
      expect(f.look).toBe('f');
      expect(f.facialHair ?? 'none').toBe('none');
      expect(appearanceFromSeed(i, { look: 'm' }).look).toBe('m');
      expect(appearanceFromSeed(i, { sub: true }).lanyard).toMatch(/^#/);
      expect(appearanceFromSeed(i).lanyard).toBeNull();
    }
  });
});

describe('templates de cabeça e cabelo', () => {
  const allowedHair = new Set('.ohHdDzka');
  const allowedHead = new Set('.sSLeEbmr');
  it('têm linhas de mesmo comprimento e só caracteres conhecidos', () => {
    for (const tpl of Object.values(HEAD_BASE)) {
      for (const row of tpl.rows) {
        expect(row.length).toBe(14);
        for (const ch of row) expect(allowedHead.has(ch)).toBe(true);
      }
    }
    for (const [style, views] of Object.entries(HAIR)) {
      for (const [view, layers] of Object.entries(views)) {
        for (const tpl of [layers.front, layers.back]) {
          if (!tpl) continue;
          const w = tpl.rows[0].length;
          for (const row of tpl.rows) {
            expect(row.length, `${style}/${view}`).toBe(w);
            for (const ch of row) expect(allowedHair.has(ch), `${style}/${view} '${ch}'`).toBe(true);
          }
        }
      }
    }
  });
});

describe('personagens', () => {
  const a = appearanceFromSeed(7, { sub: true });
  it('renderizam todas as poses × direções × quadros × itens', () => {
    for (const pose of POSES) {
      for (const dir of DIRS) {
        for (let frame = 0; frame < POSE_FRAMES[pose]; frame++) {
          for (const held of HELD) {
            const s = renderCharacter({ appearance: a, dir, pose, frame, held });
            expect(s.buf.w).toBe(CHAR_W);
            expect(s.buf.h).toBe(CHAR_H);
            expect(s.ax).toBe(CHAR_AX);
            expect(s.ay).toBe(CHAR_AY);
            expect(s.buf.countOpaque()).toBeGreaterThan(150);
          }
        }
      }
    }
  });

  it('em pé, os pés tocam a âncora', () => {
    for (const dir of DIRS) {
      const s = renderCharacter({ appearance: a, dir, pose: 'stand', frame: 0 });
      let feet = 0;
      for (let x = CHAR_AX - 4; x < CHAR_AX + 4; x++) if (s.buf.alpha(x, CHAR_AY - 1) > 200) feet++;
      expect(feet, dir).toBeGreaterThan(2);
    }
  });

  it('a direção direita espelha a esquerda', () => {
    const l = renderCharacter({ appearance: a, dir: 'left', pose: 'walk', frame: 1 });
    const r = renderCharacter({ appearance: a, dir: 'right', pose: 'walk', frame: 1 });
    expect(r.buf.flipped().data).toEqual(l.buf.data);
  });

  it('variações de estilo geram sprites diferentes', () => {
    const keys = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const s = renderCharacter({ appearance: appearanceFromSeed(i), dir: 'down', pose: 'stand', frame: 0 });
      keys.add(digest(s.buf.data));
    }
    expect(keys.size).toBe(40);
  });
});

describe("pose 'wait' (esperando o shell) e o balde de pipoca", () => {
  /** Listras vermelhas do balde (iluminada e base). */
  const red = (b: PixelBuf) => countColor(b, '#d8413f') + countColor(b, '#ef6457');
  const KERNEL = '#fff9e6';
  const cast = [
    appearanceFromSeed(77, { look: 'm' }),
    appearanceFromSeed(2024, { look: 'f', sub: true }),
    appearanceFromSeed(5150, { look: 'f' }),
    { ...appearanceFromSeed(31), topStyle: 'hoodie' as const, hairStyle: 'long' as const },
  ];
  /** Pés de quem senta ficam 3 px acima da base do assento (igual ao mundo). */
  const FOOT = 3;
  const X = 48;
  const Y = 56;
  const wait = (a: (typeof cast)[number], dir: Dir, frame: number, held: HeldItem) =>
    renderCharacter({ appearance: a, dir, pose: 'wait', frame, held, seated: true });

  it('é sentada, com 2 quadros e duração própria', () => {
    expect(POSE_FRAMES.wait).toBe(2);
    expect(POSE_DURATION.wait).toBeGreaterThanOrEqual(300);
    expect(POSE_DURATION.wait).toBeLessThanOrEqual(800);
    expect(isSeated('wait')).toBe(true);
    expect(isSeated('wait', false)).toBe(true);
  });

  it('anima (os 2 quadros diferem) e é determinística em todas as direções, com e sem pipoca', () => {
    for (const a of cast) {
      for (const dir of DIRS) {
        for (const held of ['popcorn', 'none'] as const) {
          const f0 = digest(wait(a, dir, 0, held).buf.data);
          const f1 = digest(wait(a, dir, 1, held).buf.data);
          expect(f0, `${dir}/${held}`).not.toBe(f1);
          expect(digest(wait(a, dir, 0, held).buf.data)).toBe(f0);
        }
      }
    }
  });

  it('recosta 1 px para trás: de frente sobe, de costas desce, de perfil vai para trás', () => {
    const a = { ...cast[0], hairStyle: 'buzz' as const, accessory: 'none' as const };
    const top = (dir: Dir, pose: Pose) => renderCharacter({ appearance: a, dir, pose, frame: 0, seated: true }).buf.bounds()?.y ?? -1;
    expect(top('down', 'wait')).toBe(top('down', 'sit') - 1);
    expect(top('up', 'wait')).toBe(top('up', 'sit') + 1);
    // Perfil virado à esquerda: a cabeça (linhas de cima) anda 1 px para a direita.
    const headX = (pose: Pose) => renderCharacter({ appearance: a, dir: 'left', pose, frame: 0, seated: true }).buf.crop(0, 0, CHAR_W, 20).bounds()?.x ?? -1;
    expect(headX('wait')).toBe(headX('sit') + 1);
  });

  it('pipoca legível na mesa: de frente acima da desk_back e de costas fora do encosto', () => {
    for (const a of cast) {
      for (const frame of [0, 1]) {
        // De frente: office_chair_front, a pessoa e, 1 tile ao sul, a desk_back por cima (todas as variações).
        for (let seed = 0; seed < 4; seed++) {
          const scene = compose(
            [renderFurniture('office_chair_front', 'blue').base, X, Y],
            [wait(a, 'down', frame, 'popcorn'), X, Y - FOOT],
            [renderFurniture('desk_back', 'white', 0, seed).base, X, Y + TILE],
          );
          expect(red(scene), `frente seed ${seed} q${frame}`).toBeGreaterThanOrEqual(6);
        }
        // De costas: office_chair com o encosto (front) desenhado por cima.
        const chair = renderFurniture('office_chair', 'blue');
        const back = compose([chair.base, X, Y], [wait(a, 'up', frame, 'popcorn'), X, Y - FOOT], [chair.front as BufSprite, X, Y]);
        expect(red(back), `costas q${frame}`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it('pipoca também no sofá, na poltrona e na banqueta', () => {
    const a = cast[0];
    const sofa = renderFurniture('sofa', 'down');
    expect(red(compose([sofa.base, X, Y], [wait(a, 'down', 0, 'popcorn'), X, Y - FOOT]))).toBeGreaterThanOrEqual(8);
    for (const dir of ['left', 'right'] as const) {
      const arm = renderFurniture('armchair', dir);
      expect(red(compose([arm.base, X, Y], [wait(a, dir, 1, 'popcorn'), X, Y - FOOT])), dir).toBeGreaterThanOrEqual(8);
    }
    expect(red(compose([renderFurniture('stool').base, X, Y], [wait(a, 'down', 1, 'popcorn'), X, Y - FOOT]))).toBeGreaterThanOrEqual(8);
  });

  it('comendo: no quadro 1 a mão leva uma pipoca até a boca (de frente e de perfil)', () => {
    for (const a of cast) {
      for (const dir of ['down', 'left'] as const) {
        // A coroa de pipoca do balde começa na linha 20; acima dela só a pipoca na mão.
        const above = (frame: number) => countColor(wait(a, dir, frame, 'popcorn').buf.crop(0, 0, CHAR_W, 20), KERNEL);
        expect(above(1), dir).toBeGreaterThan(0);
        expect(above(0), dir).toBe(0);
      }
    }
  });

  it('o balde aparece na mão em pé e andando, nas 4 direções', () => {
    for (const pose of ['stand', 'walk'] as const) {
      for (const dir of DIRS) {
        for (let frame = 0; frame < POSE_FRAMES[pose]; frame++) {
          const s = renderCharacter({ appearance: cast[1], dir, pose, frame, held: 'popcorn' });
          expect(red(s.buf), `${pose}/${dir}/${frame}`).toBeGreaterThanOrEqual(4);
          expect(countColor(s.buf, KERNEL), `${pose}/${dir}/${frame}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('sem item: braços cruzados acima do tampo da desk_back, com a mão batendo os dedos', () => {
    for (const a of cast) {
      const skin = (frame: number) => countColor(wait(a, 'down', frame, 'none').buf.crop(5, 20, 3, 6), a.skin);
      // A mão sobre o braço esquerdo aparece nos dois quadros e muda de altura (dedos batendo).
      expect(skin(0)).toBeGreaterThan(0);
      expect(skin(1)).toBeGreaterThan(0);
      const rowsWithSkin = (frame: number) => {
        const b = wait(a, 'down', frame, 'none').buf;
        return [20, 21, 22, 23, 24].filter((y) => countColor(b.crop(5, y, 2, 1), a.skin) > 0).join(',');
      };
      expect(rowsWithSkin(0)).not.toBe(rowsWithSkin(1));
      // Visível com a desk_back na frente: braços (manga ou pele) acima da linha de corte.
      const plain = compose([wait(a, 'down', 0, 'none'), X, Y - FOOT], [renderFurniture('desk_back', 'white', 0, 0).base, X, Y + TILE]);
      const sit = compose([renderCharacter({ appearance: a, dir: 'down', pose: 'sit', frame: 0, seated: true }), X, Y - FOOT], [renderFurniture('desk_back', 'white', 0, 0).base, X, Y + TILE]);
      expect(digest(plain.data)).not.toBe(digest(sit.data));
    }
  });
});

describe('vida social: poses, itens e gestos', () => {
  /** Aparência fixa (pele clara, sem acessório): cores previsíveis para contar pixels. */
  const A: Appearance = {
    skin: '#f6cfb0',
    hair: '#5f3c28',
    hairStyle: 'short',
    eyes: '#2b2236',
    top: '#4a86d8',
    topAccent: '#f4f4f0',
    topStyle: 'tshirt',
    bottom: '#3f5f8c',
    shoes: '#2b2b33',
    accessory: 'none',
    accessoryColor: '#2b2b33',
    lanyard: null,
    look: 'm',
    facialHair: 'none',
    bottomStyle: 'pants',
  };
  const SOCIAL: Pose[] = ['cheer', 'laugh', 'game', 'rps', 'groom', 'sulk'];
  const draw = (pose: Pose, dir: Dir, frame: number, held: HeldItem = 'none', seated = false) =>
    renderCharacter({ appearance: A, dir, pose, frame, held, seated }).buf;
  /** Pixels opacos numa região [x0, x1) × [y0, y1). */
  const opaqueIn = (b: PixelBuf, x0: number, x1: number, y0: number, y1: number) => {
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (b.alpha(x, y) > 200) n++;
    return n;
  };
  /** Pixels com cor próxima da pele (luz, base e sombra do ramp). */
  const skinIn = (b: PixelBuf, x0: number, x1: number, y0: number, y1: number) => {
    const n = parseInt(A.skin.slice(1), 16);
    const [sr, sg, sb] = [n >> 16, (n >> 8) & 255, n & 255];
    let c = 0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * b.w + x) * 4;
        if (b.data[i + 3] < 200) continue;
        if (Math.abs(b.data[i] - sr) + Math.abs(b.data[i + 1] - sg) + Math.abs(b.data[i + 2] - sb) < 70) c++;
      }
    }
    return c;
  };

  it('2 quadros cada, com duração própria; groom é sempre em pé, as demais sentam quando pedido', () => {
    for (const pose of SOCIAL) {
      expect(POSE_FRAMES[pose], pose).toBe(2);
      expect(POSE_DURATION[pose], pose).toBeGreaterThan(100);
      expect(isSeated(pose, false), pose).toBe(false);
      expect(isSeated(pose, true), pose).toBe(pose !== 'groom');
    }
  });

  it('animam (os 2 quadros diferem) em todas as direções, em pé e sentado, e são determinísticas', () => {
    const cases: [Pose, HeldItem][] = [['cheer', 'none'], ['laugh', 'none'], ['game', 'controller'], ['rps', 'none'], ['rps', 'paper'], ['groom', 'lipstick'], ['groom', 'comb'], ['sulk', 'none']];
    for (const [pose, held] of cases) {
      for (const dir of DIRS) {
        for (const seated of pose === 'groom' ? [false] : [false, true]) {
          const f0 = digest(draw(pose, dir, 0, held, seated).data);
          expect(digest(draw(pose, dir, 1, held, seated).data), `${pose}/${held}/${dir}/${seated}`).not.toBe(f0);
          expect(digest(draw(pose, dir, 0, held, seated).data)).toBe(f0);
        }
      }
    }
  });

  it("'cheer': punhos acima da cabeça dos dois lados e, em pé, pulinho no quadro 1 (pés saem do chão)", () => {
    for (const dir of ['down', 'up'] as const) {
      const b = draw('cheer', dir, 0);
      expect(skinIn(b, 0, 5, 0, 12), dir).toBeGreaterThan(0);
      expect(skinIn(b, 19, CHAR_W, 0, 12), dir).toBeGreaterThan(0);
    }
    for (const dir of DIRS) {
      expect(opaqueIn(draw('cheer', dir, 0), CHAR_AX - 6, CHAR_AX + 6, CHAR_AY - 1, CHAR_AY), dir).toBeGreaterThan(2);
      expect(opaqueIn(draw('cheer', dir, 1), CHAR_AX - 6, CHAR_AX + 6, CHAR_AY - 1, CHAR_AY), dir).toBe(0);
    }
    // De perfil, os dois braços sobem (o de trás aparece acima/atrás da cabeça).
    expect(skinIn(draw('cheer', 'left', 0), 0, 6, 0, 12)).toBeGreaterThan(0);
    expect(skinIn(draw('cheer', 'left', 0), 17, CHAR_W, 0, 12)).toBeGreaterThan(0);
  });

  it("'laugh': olhos de riso (sem pupila) e boca larga no quadro 0", () => {
    const pupil = '#1d1826';
    const open = '#7a2e35';
    expect(countColor(draw('stand', 'down', 0), pupil)).toBeGreaterThanOrEqual(2);
    for (const f of [0, 1]) expect(countColor(draw('laugh', 'down', f), pupil), `f${f}`).toBe(0);
    expect(countColor(draw('laugh', 'down', 0), open)).toBeGreaterThanOrEqual(4);
    expect(countColor(draw('laugh', 'left', 0), open)).toBeGreaterThanOrEqual(2);
  });

  it("'game': controle visível de frente e de perfil; de costas fica escondido pelo corpo", () => {
    const red = '#e8545a';
    expect(countColor(draw('game', 'down', 0, 'controller'), red)).toBeGreaterThan(0);
    expect(countColor(draw('game', 'left', 0, 'controller'), red)).toBeGreaterThan(0);
    expect(countColor(draw('game', 'up', 0, 'controller'), red)).toBe(0);
    // Sentado também (no sofá diante da TV).
    expect(countColor(draw('game', 'down', 1, 'controller', true), red)).toBeGreaterThan(0);
  });

  it("'rps': pedra, papel e tesoura são diferentes em todas as direções; papel é a mão maior", () => {
    for (const dir of DIRS) {
      const d = (['rock', 'paper', 'scissors'] as const).map((g) => digest(draw('rps', dir, 0, g).data));
      expect(new Set(d).size, dir).toBe(3);
      expect(d).not.toContain(digest(draw('rps', dir, 0).data));
    }
    expect(skinIn(draw('rps', 'left', 0, 'paper'), 0, 8, 12, 26)).toBeGreaterThan(skinIn(draw('rps', 'left', 0, 'rock'), 0, 8, 12, 26));
    // De costas o braço abre para o lado: o gesto aparece à direita do corpo.
    for (const g of ['rock', 'paper', 'scissors'] as const) expect(skinIn(draw('rps', 'up', 0, g), 20, CHAR_W, 10, 24), g).toBeGreaterThan(0);
    // Na contagem (sem gesto) o punho sobe acima do ombro no quadro 0 e desce no 1.
    expect(skinIn(draw('rps', 'down', 0), 17, CHAR_W, 8, 15)).toBeGreaterThan(skinIn(draw('rps', 'down', 1), 17, CHAR_W, 8, 15));
  });

  it("'groom': de costas o cotovelo sobe para fora e a mão fica na lateral da cabeça; batom e pente aparecem", () => {
    expect(opaqueIn(draw('stand', 'up', 0), 20, CHAR_W, 8, 17)).toBe(0);
    expect(opaqueIn(draw('groom', 'up', 0), 20, CHAR_W, 8, 17)).toBeGreaterThan(0);
    expect(countColor(draw('groom', 'down', 0, 'lipstick'), '#d8365a')).toBeGreaterThan(0);
    expect(countColor(draw('groom', 'left', 0, 'lipstick'), '#d8365a')).toBeGreaterThan(0);
    expect(countColor(draw('groom', 'up', 0, 'comb'), '#3d4252')).toBeGreaterThan(0);
  });

  it("'sulk': cabeça mais baixa que em pé parado", () => {
    for (const dir of DIRS) {
      const top = (b: PixelBuf) => b.bounds()!.y;
      expect(top(draw('sulk', dir, 0)), dir).toBeGreaterThan(top(draw('stand', dir, 0)));
    }
  });

  it('celular com a tela acesa: lendo em pé e sentado', () => {
    for (const [pose, seated] of [['read', false], ['read', true], ['sit', true]] as const) {
      expect(countColor(draw(pose, 'down', 0, 'phone', seated), '#6fbdf0'), `${pose}/${seated}`).toBeGreaterThan(0);
    }
  });
});

describe('móveis', () => {
  const kinds = Object.keys(FURNITURE) as FurnitureKind[];
  it('todos os kinds/variantes/estados renderizam com âncora e regiões coerentes', () => {
    for (const kind of kinds) {
      const def = FURNITURE[kind];
      for (const v of def.variants ?? [undefined]) {
        for (let st = 0; st < (def.states ?? 1); st++) {
          const f = renderFurniture(kind, v, st);
          for (const s of [f.base, f.front]) {
            if (!s) continue;
            expect(s.buf.countOpaque(), `${kind}/${v}/${st}`).toBeGreaterThan(8);
            // Âncora horizontal dentro do sprite; regiões dentro do buffer.
            expect(s.ax).toBeGreaterThanOrEqual(0);
            expect(s.ax).toBeLessThanOrEqual(s.buf.w);
            for (const r of Object.values(s.rects ?? {})) {
              if (!r) continue;
              expect(r.x).toBeGreaterThanOrEqual(0);
              expect(r.y).toBeGreaterThanOrEqual(0);
              expect(r.x + r.w).toBeLessThanOrEqual(s.buf.w);
              expect(r.y + r.h).toBeLessThanOrEqual(s.buf.h);
            }
          }
          if (def.mount === 'floor') {
            // O sprite não desce mais que a sombra abaixo da base nem flutua acima do footprint.
            for (const s of [f.base, f.front]) {
              if (!s) continue;
              expect(s.buf.h - s.ay, `${kind}/${v}`).toBeLessThanOrEqual(5);
              expect(s.ay - s.buf.h, `${kind}/${v}`).toBeLessThan(def.footprint.h * TILE);
            }
          } else {
            // Itens de parede ficam acima do rodapé, dentro da face (2 tiles).
            expect(f.base.ay).toBeGreaterThan(0);
            expect(f.base.ay - f.base.buf.h).toBeLessThanOrEqual(2 * TILE);
          }
        }
      }
    }
  });

  it('preenche as regiões dinâmicas pedidas pelo contrato', () => {
    expect(renderFurniture('desk', 'wood').base.rects?.screen).toBeDefined();
    expect(renderFurniture('whiteboard').base.rects?.board).toBeDefined();
    expect(renderFurniture('window').base.rects?.glass).toBeDefined();
    expect(renderFurniture('clock').base.rects?.face).toBeDefined();
    expect(renderFurniture('tv').base.rects?.tv).toBeDefined();
    expect(renderFurniture('sign').base.rects?.sign).toBeDefined();
    expect(renderFurniture('painting').base.rects?.art).toBeDefined();
    expect(renderFurniture('floor_lamp').base.rects?.glow).toBeDefined();
    expect(renderFurniture('arcade').base.rects?.screen).toBeDefined();
    expect(renderFurniture('mirror').base.rects?.glass).toBeDefined();
    const scr = renderFurniture('desk', 'white').base.rects?.screen;
    expect(scr?.w).toBe(14);
    expect(scr?.h).toBe(9);
  });

  it('assentos com encosto ao sul têm sprite `front`', () => {
    expect(renderFurniture('office_chair').front).toBeDefined();
    expect(renderFurniture('cafe_chair', 'up').front).toBeDefined();
    expect(renderFurniture('sofa', 'up').front).toBeDefined();
    expect(renderFurniture('toilet_stall', undefined, 1).front).toBeDefined();
    expect(renderFurniture('office_chair_front').front).toBeUndefined();
  });

  it('normaliza variantes, estados e sementes', () => {
    expect(normalizeFurniture('desk', 'xyz').variant).toBe('wood');
    expect(normalizeFurniture('elevator', undefined, 99).state).toBe(4);
    expect(normalizeFurniture('elevator', undefined, -3).state).toBe(0);
    expect(normalizeFurniture('desk', 'wood', 0, 13).vseed).toBe(1);
    expect(normalizeFurniture('stool', undefined, 0, 13).vseed).toBe(0);
  });
});

describe('legibilidade das mesas, sofá e olhos', () => {
  /** Luminância (0–1) do pixel (x, y) do buffer, em coordenadas do footprint do móvel. */
  function lumAt(s: { buf: { w: number; data: Uint8ClampedArray }; ax: number; ay: number }, fw: number, fh: number, fx: number, fy: number): number {
    const x = s.ax - (fw * TILE) / 2 + fx;
    const y = s.ay - fh * TILE + fy;
    const i = (y * s.buf.w + x) * 4;
    return (0.2126 * s.buf.data[i] + 0.7152 * s.buf.data[i + 1] + 0.0722 * s.buf.data[i + 2]) / 255;
  }

  it('o verso do monitor (desk_back) é plástico claro/médio, nunca escuro como tela', () => {
    for (const v of ['white', 'wood', 'dark']) {
      for (let seed = 0; seed < 4; seed++) {
        const f = renderFurniture('desk_back', v, 0, seed);
        // Centro da carcaça do monitor (x 8..23 ou 2..16 na variação 1; y -7..2).
        const cx = seed % 4 === 1 ? 6 : 13;
        const l = lumAt(f.base, 2, 1, cx, -4);
        expect(l, `${v}/${seed}`).toBeGreaterThan(v === 'dark' ? 0.45 : 0.7);
      }
    }
  });

  it('a 2ª tela (monitor/notebook) vem ligada com conteúdo e é exposta em rects.screen2', () => {
    for (const seed of [1, 2, 4]) {
      const f = renderFurniture('desk', 'wood', 0, seed);
      const r = f.base.rects?.screen2;
      expect(r, `seed ${seed}`).toBeDefined();
      if (!r) continue;
      let sum = 0;
      const colors = new Set<number>();
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          const i = (y * f.base.buf.w + x) * 4;
          const d = f.base.buf.data;
          sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
          colors.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
        }
      }
      expect(sum / (r.w * r.h), `seed ${seed}`).toBeGreaterThan(0.13);
      expect(colors.size, `seed ${seed}`).toBeGreaterThan(2);
    }
    expect(renderFurniture('desk', 'wood', 0, 0).base.rects?.screen2).toBeUndefined();
  });

  it('teclado e papéis não somem na mesa branca', () => {
    // Variação 0: teclado em x 11..20, y -1..1 sobre o tampo branco.
    const f = renderFurniture('desk', 'white', 0, 0);
    const top = lumAt(f.base, 2, 1, 4, -3);
    const kb = lumAt(f.base, 2, 1, 15, 1);
    expect(top - kb).toBeGreaterThan(0.12);
  });

  it("sofá 'up' (de costas): encosto contínuo, sem as divisões de assento da frente", () => {
    const f = renderFurniture('sofa', 'up');
    const front = f.front;
    expect(front).toBeDefined();
    if (!front) return;
    // Linha no meio da face traseira: uma cor só de ponta a ponta (fora as bordas).
    const row = new Set<number>();
    for (let fx = 2; fx <= 45; fx++) row.add(Math.round(lumAt(front, 3, 1, fx, 8) * 1000));
    expect(row.size).toBe(1);
    // Os braços sobem acima do encosto (lê como "visto de trás").
    expect(lumAt(f.base, 3, 1, 2, -4)).toBeGreaterThan(0);
    expect(f.base.buf.alpha(f.base.ax - 24 + 2, f.base.ay - 16 - 4)).toBeGreaterThan(200);
  });

  it('olhos mantêm contraste com a pele em todos os tons (brilho nos tons escuros)', () => {
    const base = appearanceFromSeed(11);
    for (const skin of ['#ffe2cc', '#d69f78', '#9a6444', '#7a4a31', '#5a3623']) {
      const a = { ...base, skin, hairStyle: 'buzz' as const, accessory: 'none' as const, eyes: '#4a2f22' };
      const s = renderCharacter({ appearance: a, dir: 'down', pose: 'stand', frame: 0 });
      const d = s.buf.data;
      const lum = (x: number, y: number) => {
        const i = (y * s.buf.w + x) * 4;
        return (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      };
      // The taller standing torso raises the buzz-cut head two rows.
      const skinL = lum(8, 11);
      const contrast = Math.max(Math.abs(lum(9, 11) - skinL), Math.abs(lum(9, 12) - skinL));
      expect(contrast, skin).toBeGreaterThan(0.25);
    }
  });
});

describe('pisos e paredes', () => {
  const floors: FloorKind[] = ['carpet', 'wood', 'tile_check', 'tile_white', 'concrete', 'marble', 'grass', 'sidewalk', 'street'];
  it('blocos de piso são opacos e determinísticos', () => {
    for (const k of floors) {
      const a = floorChunk(k, 2, -1, { seed: 3, tint: '#c9d1dc', tint2: '#bdc6d3' });
      expect(a.countOpaque(), k).toBe(CHUNK_PX * CHUNK_PX);
      expect(floorChunk(k, 2, -1, { seed: 3, tint: '#c9d1dc', tint2: '#bdc6d3' }).data).toEqual(a.data);
    }
    // Nove pisos, cada um desenhado duas vezes: no Windows, com a suíte inteira em paralelo, passa dos 5 s padrão.
  }, 30_000);

  it('a madeira continua entre blocos vizinhos (sem emenda na borda)', () => {
    const left = floorChunk('wood', 0, 0, { seed: 1 });
    const right = floorChunk('wood', 1, 0, { seed: 1 });
    let differ = 0;
    for (let y = 0; y < CHUNK_PX; y++) {
      const i = (y * CHUNK_PX + CHUNK_PX - 1) * 4;
      const j = (y * CHUNK_PX) * 4;
      if (left.data[i] !== right.data[j]) differ++;
    }
    // Só as emendas reais das tábuas (poucas linhas) podem diferir.
    expect(differ).toBeLessThan(CHUNK_PX / 3);
  });

  it('paredes renderizam todos os padrões', () => {
    const patterns: WallPattern[] = ['plain', 'stripes', 'tiles', 'wood_panel', 'brick', 'glass', 'marble'];
    for (const p of patterns) {
      const face = wallFaceTile({ base: '#eef1f4', trim: '#9fb0c4', pattern: p }, 1, 0);
      expect(face.w).toBe(TILE);
      expect(face.h).toBe(2 * TILE);
      expect(face.countOpaque()).toBeGreaterThan(TILE * 10);
      expect(southWallTile({ base: '#eef1f4', pattern: p, exterior: true }, 2).countOpaque()).toBe(TILE * TILE);
    }
  });
});

describe('ícones e temas', () => {
  it('os 24 ícones existem com contorno', () => {
    expect(ICON_NAMES.length).toBe(24);
    for (const n of ['hourglass', 'hourglass_flip', 'cobweb', 'storm', 'coin', 'sparkle', 'trophy', 'hand_rock', 'hand_paper', 'hand_scissors'] as const) {
      expect(ICON_NAMES).toContain(n);
    }
    for (const n of ICON_NAMES) {
      const s = renderIcon(n);
      expect(s.buf.w, n).toBeGreaterThanOrEqual(8);
      // A teia de canto tem 12 px + contorno; os demais cabem em 13.
      expect(s.buf.w, n).toBeLessThanOrEqual(n === 'cobweb' ? 14 : 13);
      expect(s.buf.h, n).toBeLessThanOrEqual(14);
      expect(s.buf.countOpaque(), n).toBeGreaterThan(20);
      // Âncora no centro inferior.
      expect(s.ay).toBe(s.buf.h);
      expect(Math.abs(s.ax - s.buf.w / 2)).toBeLessThanOrEqual(1);
      // Templates só com caracteres da paleta e linhas de mesma largura.
      const def = iconTemplates()[n];
      for (const row of def.rows) {
        expect(row.length, n).toBe(def.rows[0].length);
        for (const ch of row) if (ch !== '.') expect(def.pal[ch], `${n} '${ch}'`).toBeDefined();
      }
    }
  });

  it('ícones são determinísticos', () => {
    for (const n of ICON_NAMES) expect(digest(renderIcon(n).buf.data), n).toBe(digest(renderIcon(n).buf.data));
  });

  it('ampulheta: em pé e deitada (para alternar e parecer girando), mesma areia e madeira', () => {
    const up = renderIcon('hourglass');
    const flip = renderIcon('hourglass_flip');
    // Em pé é mais alta que larga; deitada, mais larga que alta.
    expect(up.buf.h).toBeGreaterThan(up.buf.w);
    expect(flip.buf.w).toBeGreaterThan(flip.buf.h);
    const sand = '#f5c451';
    expect(countColor(up.buf, sand)).toBeGreaterThan(4);
    expect(countColor(flip.buf, sand)).toBeGreaterThan(4);
    // Areia em cima (bulbo superior) na versão em pé.
    const top = countColor(up.buf.crop(0, 0, up.buf.w, Math.floor(up.buf.h / 2)), sand);
    expect(top).toBeGreaterThan(countColor(up.buf, sand) / 2);
  });

  it('teia: contorno translúcido (quase nada nas células) e uma aranha escura', () => {
    const s = renderIcon('cobweb');
    const d = s.buf.data;
    let soft = 0;
    let faint = 0;
    for (let i = 3; i < d.length; i += 4) {
      if (d[i] > 0 && d[i] < 200) soft++;
      if (d[i] > 0 && d[i] < 60) faint++;
    }
    expect(soft).toBeGreaterThan(20);
    expect(faint).toBeGreaterThan(5);
    expect(countColor(s.buf, '#3a3346')).toBeGreaterThan(2);
    expect(countColor(s.buf, '#ffffff')).toBeGreaterThan(30);
  });

  it('tempestade: nuvem escura, gotas azuis e raio amarelo', () => {
    const s = renderIcon('storm');
    expect(countColor(s.buf, '#ffd84d')).toBeGreaterThan(6);
    expect(countColor(s.buf, '#9fd2f6')).toBeGreaterThan(2);
    expect(countColor(s.buf, '#6b7489')).toBeGreaterThan(6);
  });

  it('temas vizinhos são diferentes e determinísticos', () => {
    for (let i = 0; i < 30; i++) {
      expect(roomTheme(i)).toEqual(roomTheme(i));
      expect(roomTheme(i).carpet).not.toBe(roomTheme(i + 1).carpet);
      expect(roomTheme(i).accent).not.toBe(roomTheme(i + 1).accent);
    }
    expect(roomTheme(THEME_COUNT)).toEqual(roomTheme(0));
    expect(roomTheme(-1)).toEqual(roomTheme(THEME_COUNT - 1));
  });
});

describe('desenhos por quadro', () => {
  /** Contexto falso que registra os fillRect (únicas chamadas permitidas). */
  function fakeCtx() {
    const rects: [number, number, number, number][] = [];
    const ctx = {
      fillStyle: '',
      fillRect(x: number, y: number, w: number, h: number) {
        rects.push([x, y, w, h]);
      },
    } as unknown as CanvasRenderingContext2D;
    return { ctx, rects };
  }
  const inside = (rects: [number, number, number, number][], r: { x: number; y: number; w: number; h: number }) =>
    rects.every(([x, y, w, h]) => x >= r.x && y >= r.y && x + w <= r.x + r.w && y + h <= r.y + r.h && w > 0 && h > 0);

  it('drawScreen fica dentro do retângulo em todos os modos e tamanhos', () => {
    const modes = SCREEN_MODES;
    for (const r of [{ x: 10, y: 20, w: 14, h: 9 }, { x: 3, y: 4, w: 28, h: 15 }, { x: 0, y: 0, w: 10, h: 7 }]) {
      for (const m of modes) {
        for (const t of [0, 777, 12345, 99999]) {
          const { ctx, rects } = fakeCtx();
          drawScreen(ctx, r, m, t, 5);
          expect(rects.length, m).toBeGreaterThan(0);
          expect(rects.length, m).toBeLessThan(200);
          expect(inside(rects, r), `${m} ${r.w}x${r.h} t=${t}`).toBe(true);
        }
      }
    }
  });

  it('drawScreen tem custo independente de t (o mundo passa Date.now())', () => {
    // Regressão: o modo terminal percorria todas as linhas desde t = 0 (~10^9 iterações por
    // monitor com t ≈ 1,8e12), congelando o app inteiro. Agora cada chamada é O(tamanho da tela).
    const modes = SCREEN_MODES;
    const r = { x: 10, y: 20, w: 14, h: 9 };
    const big = 1.8e12;
    const t0 = performance.now();
    for (const m of modes) {
      for (let k = 0; k < 40; k++) {
        const { ctx, rects } = fakeCtx();
        drawScreen(ctx, r, m, big + k * 997, k);
        expect(rects.length, m).toBeGreaterThan(0);
        expect(rects.length, m).toBeLessThan(200);
        expect(inside(rects, r), `${m} t=${big + k * 997}`).toBe(true);
      }
    }
    // 440 chamadas: com o bug levava minutos; o esperado é bem abaixo de 1 s mesmo em CI lento.
    expect(performance.now() - t0).toBeLessThan(1000);
  });

  it("tela 'off' é azul-marinho fosco (não quase preta) e 'standby' é azul com logo", () => {
    const fills: string[] = [];
    const ctx = {
      fillStyle: '',
      fillRect() {
        fills.push(String((ctx as { fillStyle: string }).fillStyle));
      },
    };
    const lum = (hex: string) => {
      const n = parseInt(hex.slice(1, 7), 16);
      return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
    };
    drawScreen(ctx as unknown as CanvasRenderingContext2D, { x: 0, y: 0, w: 14, h: 9 }, 'off', 0, 1);
    expect(lum(fills[0])).toBeGreaterThan(0.15);
    expect(new Set(fills).size).toBeGreaterThan(2); // fundo + reflexos
    fills.length = 0;
    drawScreen(ctx as unknown as CanvasRenderingContext2D, { x: 0, y: 0, w: 14, h: 9 }, 'standby', 0, 1);
    expect(Math.max(...fills.map(lum))).toBeGreaterThan(0.6); // logo claro
  });

  it('terminal: a linha atual avança com o tempo e digita aos poucos', () => {
    const r = { x: 0, y: 0, w: 14, h: 9 };
    const snap = (t: number) => {
      const { ctx, rects } = fakeCtx();
      drawScreen(ctx, r, 'terminal', t, 3);
      return JSON.stringify(rects);
    };
    // Determinístico e animado (o quadro muda ao longo de alguns segundos), também com t enorme.
    for (const base of [0, 1.8e12]) {
      expect(snap(base + 5000)).toBe(snap(base + 5000));
      const frames = new Set([0, 1300, 2600, 3900, 5200, 6500].map((d) => snap(base + d)));
      expect(frames.size).toBeGreaterThan(3);
    }
  });

  it("tela 'progress': barra que enche com o tempo, spinner girando, e recomeça (determinística)", () => {
    const r = { x: 0, y: 0, w: 14, h: 9 };
    /** Largura da parte cheia da barra (cores do enchimento) num instante. */
    const snap = (t: number, seed = 2) => {
      const fills: { c: string; x: number; y: number; w: number; h: number }[] = [];
      const ctx = {
        fillStyle: '',
        fillRect(x: number, y: number, w: number, h: number) {
          fills.push({ c: String((ctx as { fillStyle: string }).fillStyle), x, y, w, h });
        },
      };
      drawScreen(ctx as unknown as CanvasRenderingContext2D, r, 'progress', t, seed);
      return fills;
    };
    const filled = (t: number) => Math.max(0, ...snap(t).filter((f) => f.c === '#3ccf63' || f.c === '#b9ffca').map((f) => f.w));
    for (const base of [0, 1.8e12]) {
      expect(JSON.stringify(snap(base + 1234))).toBe(JSON.stringify(snap(base + 1234)));
      // Ao longo de um ciclo (~3,4–4,6 s) a barra cresce e depois volta a zero.
      const widths = Array.from({ length: 48 }, (_, k) => filled(base + k * 100));
      expect(Math.max(...widths)).toBeGreaterThanOrEqual(r.w - 4);
      expect(Math.min(...widths)).toBeLessThanOrEqual(1);
      let grows = 0;
      for (let k = 1; k < widths.length; k++) if (widths[k] > widths[k - 1]) grows++;
      expect(grows).toBeGreaterThan(4);
    }
    // Spinner: a cabeça clara muda de lugar entre quadros próximos.
    const head = (t: number) => JSON.stringify(snap(t).filter((f) => f.c === '#9ff3ff'));
    expect(head(0)).not.toBe(head(110));
    // Escuro como um terminal (fundo é o 1º fill e cobre a tela toda).
    const bg = snap(0)[0];
    expect(bg).toMatchObject({ x: 0, y: 0, w: 14, h: 9 });
  });

  it("'show' e 'game': programa fixo pela semente (futebol/novela/desenho; corrida/luta)", () => {
    const r = { x: 3, y: 4, w: 28, h: 15 };
    const colors = (m: ScreenMode, seed: number, t = 1234) => {
      const fills: string[] = [];
      const ctx = {
        fillStyle: '',
        fillRect() {
          fills.push(String((ctx as { fillStyle: string }).fillStyle));
        },
      } as unknown as CanvasRenderingContext2D;
      drawScreen(ctx, r, m, t, seed);
      return fills;
    };
    for (const k of [0, 3, 6]) {
      expect(colors('show', k), `futebol ${k}`).toContain('#3f9a4a');
      expect(colors('show', k + 1), `novela ${k + 1}`).not.toContain('#3f9a4a');
      expect(colors('show', k + 1), `novela ${k + 1}`).not.toContain('#7fd3ff');
      expect(colors('show', k + 2), `desenho ${k + 2}`).toContain('#7fd3ff');
    }
    for (const k of [0, 2, 4]) {
      expect(colors('game', k), `corrida ${k}`).toContain('#6a7280');
      expect(colors('game', k + 1), `luta ${k + 1}`).toContain('#3b2a6b');
    }
    // O "GOL" (faixa escura + letras) aparece no fim de cada lance; o "KO", no fim do round.
    const banner = 'rgba(12,16,28,0.78)';
    const some = (m: ScreenMode, seed: number, span: number) => {
      for (let t = 0; t < span; t += 50) if (colors(m, seed, t).includes(banner)) return true;
      return false;
    };
    expect(some('show', 0, 7000)).toBe(true);
    expect(some('game', 1, 9000)).toBe(true);
    expect(some('show', 1, 7000)).toBe(false);
  });

  it('keeps terrain and weather within the window and varies by site, sky and time', () => {
    const glass = { x: 4, y: 6, w: 24, h: 15 };
    const view = (place: string, weather: string, hour = 12) => {
      const { ctx, rects } = fakeCtx();
      drawWindowView(ctx, glass, hour, 5000, 9, place, weather);
      expect(inside(rects, glass)).toBe(true);
      return rects;
    };
    for (const site of ['airport', 'marina', 'forest', 'castle', 'tower']) {
      const clear = view(site, '');
      expect(view(site, '', 23)).not.toEqual(clear);
      for (const sky of ['rain', 'snow', 'fog', 'clouds']) expect(view(site, sky)).not.toEqual(clear);
    }
    expect(view('beach', '')).not.toEqual(view('forest', ''));
  });

  it('drawWindowView, drawBoard e drawClock ficam dentro do retângulo', () => {
    const r = { x: 4, y: 6, w: 24, h: 15 };
    for (const hour of [0, 3, 5.8, 7, 12, 17.5, 18.4, 19.6, 22, 23.99]) {
      for (const t of [0, 5000, 60000]) {
        const { ctx, rects } = fakeCtx();
        drawWindowView(ctx, r, hour, t, 9);
        expect(inside(rects, r), `hora ${hour}`).toBe(true);
      }
    }
    const board = { x: 2, y: 2, w: 40, h: 15 };
    const { ctx, rects } = fakeCtx();
    drawBoard(ctx, board, Array.from({ length: 30 }, (_, i) => ({ status: (['pending', 'in_progress', 'completed'] as const)[i % 3] })), 1000);
    expect(inside(rects, board)).toBe(true);
    const face = { x: 3, y: 3, w: 10, h: 10 };
    const c = fakeCtx();
    for (let h = 0; h < 24; h++) drawClock(c.ctx, face, new Date(2026, 0, 1, h, h * 2, h));
    expect(inside(c.rects, face)).toBe(true);
  });
});

// Deriva entre shared/appearance (o que o servidor aceita) e as uniões da arte: quebra no typecheck.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const STYLE_LISTS_MATCH: [
  Same<(typeof HAIR_STYLES)[number], HairStyle>,
  Same<(typeof TOP_STYLES)[number], TopStyle>,
  Same<(typeof ACCESSORIES)[number], Accessory>,
  Same<(typeof FACIAL_HAIR)[number], NonNullable<Appearance['facialHair']>>,
  Same<(typeof BOTTOM_STYLES)[number], NonNullable<Appearance['bottomStyle']>>,
] = [true, true, true, true, true];

describe('editor do personagem (arte)', () => {
  it('listas de estilos de shared/appearance batem com a arte', () => {
    expect(STYLE_LISTS_MATCH.every(Boolean)).toBe(true);
  });

  it('parts sobrepõe só as peças escolhidas, sem mudar o resto do sorteio', () => {
    const base = appearanceFromSeed(5, { look: 'f' });
    expect(appearanceFromSeed(5, { look: 'f', parts: { hairStyle: 'mohawk', skin: '#5a3623' } })).toEqual({ ...base, hairStyle: 'mohawk', skin: '#5a3623' });
    expect(appearanceFromSeed(5, { look: 'f', parts: {} })).toEqual(base);
    // Um undefined explícito não apaga a peça sorteada.
    expect(appearanceFromSeed(5, { look: 'f', parts: { hairStyle: undefined, skin: undefined } })).toEqual(base);
  });

  it('toda aparência sorteada usa valores que o editor oferece (paletas e estilos)', () => {
    for (let i = 0; i < 300; i++) {
      for (const look of ['f', 'm'] as const) {
        const a = appearanceFromSeed(i, { look });
        const o = editorOptions(a);
        for (const k of PART_KEYS) expect(o[k], `${k} da seed ${i} (${look})`).toContain(a[k]);
      }
    }
  });

  it('as cores da parte de cima e do acessório dependem do estilo', () => {
    const a = appearanceFromSeed(1);
    const shirt = editorOptions({ ...a, topStyle: 'shirt_tie' });
    expect(shirt.top).toContain('#f4f4f0');
    expect(shirt.top).not.toContain('#e2604f');
    expect(shirt.topAccent).toContain('#c0392b');
    expect(editorOptions({ ...a, topStyle: 'jacket' }).top).toContain('#2f3b55');
    expect(editorOptions({ ...a, accessory: 'sunglasses' }).accessoryColor).toEqual(['#22232b']);
    expect(editorOptions(a).eyes.length).toBe(new Set(editorOptions(a).eyes).size);
  });

  it('combinações que o sorteio evita ficam desabilitadas, nos dois sentidos', () => {
    const a = appearanceFromSeed(1);
    expect(editorConflict({ ...a, hairStyle: 'afro' }, 'accessory', 'cap')).toMatch(/cabelo/);
    expect(editorConflict({ ...a, hairStyle: 'afro' }, 'accessory', 'glasses')).toBeUndefined();
    expect(editorConflict({ ...a, hairStyle: 'buzz' }, 'accessory', 'bow')).toMatch(/cabelo/);
    expect(editorConflict({ ...a, accessory: 'beanie' }, 'hairStyle', 'mohawk')).toMatch(/gorro/);
    expect(editorConflict({ ...a, accessory: 'bow' }, 'hairStyle', 'bald')).toMatch(/laço/);
    expect(editorConflict({ ...a, accessory: 'none' }, 'hairStyle', 'bald')).toBeUndefined();
  });

  it('fitToOptions: depois de trocar o estilo, a cor fora da paleta nova cai na primeira dela', () => {
    const a = { ...appearanceFromSeed(1), topStyle: 'shirt_tie' as const, top: '#e2604f', topAccent: '#e2604f' };
    expect(fitToOptions(a)).toMatchObject({ top: '#f4f4f0', topAccent: '#c0392b' });
    const ok = { ...appearanceFromSeed(1), topStyle: 'tshirt' as const, top: '#e2604f' };
    expect(fitToOptions(ok).top).toBe('#e2604f');
    expect(fitToOptions({ ...ok, accessory: 'sunglasses', accessoryColor: '#e2604f' }).accessoryColor).toBe('#22232b');
  });
});

it('shares equivalent walk frames but separates visible changes to the same actor',()=>{
  vi.stubGlobal('document',{createElement:()=>({getContext:()=>null})});
  try {
    const req={appearance:appearanceFromSeed(51234),dir:'down',pose:'walk',frame:0} as const;
    const sprite=characterSprite(req);
    expect(characterSprite({...req,frame:POSE_FRAMES.walk})).toBe(sprite);
    expect(characterSprite({...req,blink:true,frame:POSE_FRAMES.walk})).not.toBe(sprite);
    for(const pose of ['sleep','sulk','laugh'] as const){
      expect(characterSprite({...req,pose,blink:true})).toBe(characterSprite({...req,pose}));
    }
    const rear={...req,dir:'up'} as const;
    expect(characterSprite({...rear,blink:true})).toBe(characterSprite(rear));
    expect(characterSprite({...req,dir:'up'})).not.toBe(sprite);
    expect(characterSprite({...req,costume:'santa'})).not.toBe(sprite);
    expect(characterSprite({...req,frame:1})).not.toBe(sprite);
    const standing={...req,pose:'stand'} as const;
    expect(characterSprite(standing)).not.toBe(characterSprite({...standing,blink:true}));
  } finally { vi.unstubAllGlobals(); }
});

it('returns independent full-width avatar nodes for cards with the same appearance',()=>{
  vi.stubGlobal('document',{createElement:()=>({getContext:()=>null})});
  try {
    for(const scale of [1,2,4]){
      const first=avatarCanvas(42,{scale});
      const second=avatarCanvas(42,{scale});
      expect(second).not.toBe(first);
      expect(first.width).toBe(CHAR_W*scale);
      expect(first.height).toBe(first.width);
    }
  } finally { vi.unstubAllGlobals(); }
});

it('keeps seasonal hats independent of the hidden cap throughout the run cycle',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'wavy_3',accessory:'none'}});
  for(const costume of ['witch','santa','pumpkin'] as const)for(const dir of ['down','left','up'] as const){
    for(let frame=0;frame<POSE_FRAMES.run;frame++){
      const draw=(accessory:Appearance['accessory'])=>renderCharacter({
        dir,frame,pose:'run',costume,appearance:{...base,accessory}
      }).buf;
      const hat=draw('none');
      expect(draw('cap_12').data).toEqual(hat.data);
      expect(draw('beanie_1').data).toEqual(hat.data);
      // The first row is reserved for the outline.
      const tip={santa:0xcf3948,witch:0x533474,pumpkin:0x47754b}[costume];
      const row=(y:number)=>Array.from({length:CHAR_W},(_,x)=>{
        const i=4*(y*CHAR_W+x);
        return hat.data[i]*65536+hat.data[i+1]*256+hat.data[i+2];
      });
      expect(row(0)).not.toContain(tip);
    }
  }
});

describe('held object clearance', () => {
  const appearance = appearanceFromSeed(42, { parts: {
    eyes: '#29557f', eyeStyle: 'round_2', accessory: 'glasses_5', hairStyle: 'wavy_4',
  } });
  it('keeps both lenses and visible irises clear through each hand motion', () => {
    const actions = [['drink','coffee'], ['drink','water'], ['play','paddle'],
      ['raise_hand','none'], ['wait','popcorn'], ['groom','lipstick'], ['groom','comb'],
      ['rps','none'], ['rps','scissors'], ['rps','paper'], ['game','controller']] as const;
    for (const [pose, held] of actions) for (const dir of ['down','left','right'] as const) {
      for (const seated of [true,false]) for (const frame of [0,1]) {
        const {buf} = renderCharacter({appearance, pose, held, dir, frame, seated});
        expect(countColor(buf, '#29557f'), [pose,held,dir,seated,frame].join('/'))
          .toBeGreaterThanOrEqual(dir === 'down' ? 2 : 1);
      }
    }
  });
  it('keeps the outline margin free of fingers when revealing a gesture', () => {
    for (const dir of ['up','left','right'] as const) {
      for (const held of ['rock','paper','scissors'] as const) for (const frame of [0,1]) {
        const {buf} = renderCharacter({appearance, pose:'rps', dir, held, frame});
        const edge = buf.crop(dir === 'left' ? 0 : CHAR_W - 1, 0, 1, CHAR_H);
        expect(countColor(edge, appearance.skin)).toBe(0);
      }
    }
  });

  it('keeps the lipstick tip on the lip line during the stroke', () => {
    for (const dir of ['down','left','right'] as const) for (const frame of [0,1]) {
      const {buf} = renderCharacter({appearance, pose:'groom', dir, held:'lipstick', frame});
      const mouth = dir === 'down' ? 11 : dir === 'left' ? 6 : 16;
      expect(countColor(buf.crop(mouth, 16, 2, 1), '#d8365a')).toBe(1);
    }
  });

  it('keeps coffee at lip height and the parcel outside the torso', () => {
    for (const seated of [true,false]) {
      const cup = renderCharacter({appearance, pose:'drink', dir:'down', frame:1, held:'coffee', seated});
      expect(countColor(cup.buf.crop(11, 16 + (seated ? 4 : 0), 4, 1), '#6b4226')).toBe(2);
    }
    for (const dir of ['left','right'] as const) {
      const box = renderCharacter({appearance, pose:'walk', dir, frame:0, held:'box'});
      expect(countColor(box.buf.crop(dir === 'left' ? 0 : 18, 0, 6, CHAR_H), '#e8d3a8')).toBeGreaterThan(0);
    }
  });
});

describe('portrait accessory layers', () => {
  const base = appearanceFromSeed(42, {parts:{hairStyle:'short', accessory:'none', eyes:'#29557f'}});
  it('preserves the full eye aperture under clear frames and earwear for expressions and blinks', () => {
    for(const accessory of ACCESSORIES.filter(v=>/^(glasses|headphones|earrings)/.test(v))){
      for(const dir of ['down','left','right'] as const) for(const blink of [false,true]){
        const request={dir, blink, pose:'stand' as const, seated:true, frame:0};
        const plain=renderCharacter({...request,appearance:base}).buf;
        const worn=renderCharacter({...request,appearance:{...base,accessory}}).buf;
        for(const x of dir==='down'?[9,14]:[dir==='left'?8:15]){
          const lens=(b:PixelBuf)=>digest(b.crop(x-1,16,3,3).data);
          expect(lens(worn),accessory+'/'+dir).toBe(lens(plain));
        }
      }
    }
  });
  it('changes accessory geometry with the same dye in front and profile',()=>{
    for(const dir of ['down','left'] as const)for(const family of ['glasses','headphones','earrings']){
      const draw=(accessory:Appearance['accessory'])=>renderCharacter({
        appearance:{...base,accessory,accessoryColor:'#168b9a'},pose:'stand',frame:0,dir,
      }).buf.data;
      const plain=draw('none');
      const items=ACCESSORIES.filter(id=>id.startsWith(family));
      const silhouettes=items.map(id=>{
        const worn=draw(id);
        const changed=[];
        for(let i=0;i<plain.length;i+=4){
          if(worn[i]!==plain[i]||worn[i+1]!==plain[i+1]||worn[i+2]!==plain[i+2])changed.push(i);
        }
        return changed.join(',');
      });
      expect(new Set(silhouettes).size,dir+' '+family).toBe(items.length);
    }
  });
  it('gives each accessory a distinct editor portrait with the same dye', () => {
    const samples=ACCESSORIES.map(accessory=>digest(studioSample({...base,accessory},'accessory').data));
    expect(new Set(samples).size).toBe(ACCESSORIES.length);
  });
});

describe('facial feature catalogue', () => {
  const base=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessory:'none',eyes:'#29557f',hair:'#483044',skin:'#d29874'}});
  it('distinguishes every eye and facial hair option in the editor with fixed dyes', () => {
    for(const [key,items] of [['eyeStyle',eyeStyles],['facialHair',FACIAL_HAIR]] as const){
      const ids=new Set<string>();
      for(const value of items){
        const id=digest(studioSample({...base,[key]:value},key).data);
        expect(ids.has(id),value).toBe(false);
        ids.add(id);
      }
    }
  });
  it('preserves both open irises and clears them on blink under the glasses', () => {
    for(const eyeStyle of eyeStyles){
      const appearance={...base,eyeStyle,accessory:'glasses_1' as const};
      for(const blink of [true,false]){
        const {buf}=renderCharacter({appearance,pose:'stand',dir:'down',frame:0,seated:true,blink});
        for(const x of [9,14])expect(countColor(buf.crop(x,18,1,1),base.eyes),eyeStyle).toBe(blink?0:1);
      }
    }
  });
});

describe('cheek detail placement', () => {
  const base=appearanceFromSeed(42,{parts:{hairStyle:'buzz',eyeStyle:'round_2',
    skin:'#d29874',facialHair:'none',accessory:'none',eyes:'#29557f'}});
  function face(dir:Dir,skinDetail:Appearance['skinDetail']){
    return renderCharacter({appearance:{...base,skinDetail},dir,pose:'talk',frame:0,seated:true}).buf;
  }
  it('keeps one-sided artwork on the same anatomical cheek when turning', () => {
    for(const dir of ['left','right','down','up'] as const){
      const plain=face(dir,'none');
      for(const mark of skinDetails.slice(1)){
        const version=Number(mark.split('_')[1]);
        const hidden=dir==='up'||(dir==='left'&&[2,6].includes(version))
          ||(dir==='right'&&[3,7].includes(version));
        const buf=face(dir,mark);
        const label=dir+'/'+mark;
        expect(digest(buf.data)===digest(plain.data),label).toBe(hidden);
        expect(digest(buf.crop(0,0,24,19).data),label).toBe(digest(plain.crop(0,0,24,19).data));
        if(dir==='down'){
          const unchanged=(x:number)=>digest(buf.crop(x,19,4,3).data)===digest(plain.crop(x,19,4,3).data);
          expect(unchanged(6),label).toBe([3,7].includes(version));
          expect(unchanged(14),label).toBe([2,6].includes(version));
        }
      }
    }
  });
  it('leaves the speaking mouth and eyes clear when paired with glasses and a goatee', () => {
    for(const skinDetail of skinDetails){
      const appearance={...base,skinDetail,accessory:'glasses_1' as const,facialHair:'goatee_5' as const};
      for(const dir of ['left','right','down'] as const){
        const {buf}=renderCharacter({appearance,dir,pose:'talk',frame:0,seated:true});
        expect(countColor(buf.crop(0,18,24,1),base.eyes)).toBe(dir==='down'?2:1);
        expect(countColor(buf.crop(0,20,24,1),'#7a2e35')).toBe(2);
      }
    }
  });
});

it('keeps the seven basic garments distinct across outfit views and poses', () => {
  const appearance=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessory:'none',facialHair:'none',
    top:'#167a90',topAccent:'#eda044'}});
  for(const dir of DIRS)for(const pose of ['stand','walk','run','sit'] as const){
    const cuts=new Set<string>();
    for(const topStyle of TOP_STYLES.filter(style=>!/_\d+$/.test(style))){
      const {buf}=renderCharacter({appearance:{...appearance,topStyle},pose,dir,frame:1});
      cuts.add(digest(buf.data));
    }
    expect(cuts.size,dir+'/'+pose).toBe(7);
  }
});

describe('seated footwear',()=>{
  const base=appearanceFromSeed(42,{parts:{shoes:'#754434',bottomStyle:'pants_3'}});
  for(const dir of ['down','left','right'] as const){
    it('preserves shoe families and a planted heel during the tap facing '+dir,()=>{
      const seen=new Set<string>();
      for(const shoeStyle of shoeStyles){
        const feet=(frame:number)=>renderCharacter({appearance:{...base,shoeStyle},pose:'sit',frame,dir}).buf.crop(0,27,24,5);
        const flat=feet(0),tap=feet(3);
        const heel=dir==='down'?13:dir==='left'?8:15;
        expect(tap.alpha(heel,3),shoeStyle).toBe(255);
        expect(digest(tap.data),shoeStyle).not.toBe(digest(flat.data));
        seen.add(digest(flat.data));
      }
      expect(seen.size).toBe(shoeStyles.length);
    });
  }
});

it('keeps trousers, shorts and skirts distinct through seated taps and strides',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',accessory:'none',shoeStyle:'boot_1'}});
  for(const dir of ['down','left','right'] as const){
    for(const [pose,frame] of [['sit',0],['sit',3],['walk',1],['run',5]] as const){
      for(let i=0;i+2<BOTTOM_STYLES.length;i+=3){
        const cuts=BOTTOM_STYLES.slice(i,i+3);
        const pixels=cuts.map(bottomStyle=>{
          const {buf}=renderCharacter({appearance:{...base,bottomStyle},dir,pose,frame});
          return digest(buf.data.slice(20*CHAR_W*4));
        });
        expect(new Set(pixels).size,dir+' '+pose+' '+frame+' '+cuts.join('/')).toBe(3);
      }
    }
  }
});

it('keeps the falling tear off the profile frown and below eyewear',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'buzz',facialHair:'beard_9',eyeStyle:'round_3'}});
  for(const accessory of ['none','glasses_5','sunglasses'] as const){
    for(const dir of ['left','right'] as const)for(const frame of [0,1]){
      const {buf}=renderCharacter({appearance:{...base,accessory},pose:'sulk',dir,frame});
      const y=5+frame;
      const mouth=buf.crop(dir==='left'?5:16,y+13,3,2);
      for(const color of ['#70d6ff','#e4faff','#338bce'])expect(countColor(mouth,color)).toBe(0);
      const drop=buf.crop(dir==='left'?9:14,y+(accessory==='none'?12:13),1,2);
      expect(countColor(drop,'#70d6ff'),dir+'/'+accessory+'/'+frame).toBe(1);
    }
  }
});

it('keeps the same light on the crown throughout a laugh',()=>{
  const appearance=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessory:'none'}});
  const crown=(frame:number)=>renderCharacter({appearance,pose:'laugh',dir:'down',frame}).buf.crop(4,2+frame,16,6);
  expect(digest(crown(0).data)).toBe(digest(crown(1).data));
});

it('separates the lower iris from the nose on all open eyes',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'side_part_3',facialHair:'mustache_8',
    skin:'#d69f78',eyes:'#29557f',skinDetail:'none'}});
  for(const eyeStyle of eyeStyles)for(const accessory of ['none','glasses_5'] as const){
    const {buf}=renderCharacter({appearance:{...base,eyeStyle,accessory},dir:'down',pose:'stand',frame:0});
    for(const [iris,inner] of [[9,10],[14,13]]){
      expect(countColor(buf.crop(iris,13,1,1),base.eyes),eyeStyle).toBe(1);
      expect(countColor(buf.crop(inner,13,1,1),base.skin),eyeStyle).toBe(1);
    }
  }
});

it('keeps every brow and iris distinct in the comparison strip under dark glasses',()=>{
  const base=appearanceFromSeed(42,{parts:{eyes:'#29557f',accessory:'sunglasses',hairStyle:'bob_2'}});
  const styles=new Set<string>();
  for(const eyeStyle of eyeStyles){
    const strip=studioEyeStrip(studioSample({...base,eyeStyle},'eyeStyle'));
    const bare=studioEyeStrip(studioSample({...base,eyeStyle,accessory:'none'},'eyeStyle'));
    expect(digest(strip.data)).toBe(digest(bare.data));
    for(const x of [3,8])expect(countColor(strip.crop(x,5,1,1),base.eyes),eyeStyle).toBe(1);
    styles.add(digest(strip.data));
  }
  expect(styles.size).toBe(eyeStyles.length);
});

it('keeps beard profiles distinct with the mouth open and preserves speech in both directions',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'buzz',hair:'#483044',accessory:'none',skinDetail:'none'}});
  for(const dir of ['left','right'] as const){
    const cuts=new Map<string,string>();
    for(const facialHair of FACIAL_HAIR.slice(-40)){
      const {buf}=renderCharacter({appearance:{...base,facialHair},dir,pose:'talk',frame:0,seated:true});
      const jaw=buf.crop(dir==='left'?6:11,19,7,6);
      expect(countColor(jaw,'#7a2e35'),facialHair).toBe(2);
      const signature=digest(jaw.data);
      expect(cuts.get(signature),facialHair).toBeUndefined();
      cuts.set(signature,facialHair);
    }
  }
});

it('isolates accessory artwork from the wearer on every comparison card',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessoryColor:'#257f8d'}});
  const seen=new Set<string>();
  for(const accessory of ACCESSORIES){
    const sample=studioSample({...base,accessory},'accessory',true);
    expect(Boolean(sample.bounds()),accessory).toBe(accessory!=='none');
    const changed=studioSample({...base,accessory,skin:'#ffe2cc',hairStyle:'long_2',facialHair:'beard_9'},'accessory',true);
    expect(digest(changed.data),accessory).toBe(digest(sample.data));
    seen.add(digest(sample.data));
  }
  expect(seen.size).toBe(ACCESSORIES.length);
});

it('keeps whisker pixels and the talking mouth unchanged under every frame and facial hair pairing',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',skin:'#ffe2cc',accessoryColor:'#282530'}});
  const eyewear=ACCESSORIES.filter(id=>id.startsWith('glasses')||id==='sunglasses');
  for(const dir of ['down','left','right'] as const){
    for(const facialHair of FACIAL_HAIR){
      if(facialHair==='none')continue;
      const jaw=(accessory:Appearance['accessory'],hair=base.hair)=>{
        const {buf}=renderCharacter({appearance:{...base,facialHair,accessory,hair},dir,pose:'talk',frame:0,seated:true});
        return buf.crop(5,19,14,6).data;
      };
      const bare=jaw('none'), dyed=jaw('none','#ef0088');
      // Rims share only the top cheek row. Detect beard coverage by dye
      // changes there and compare every pixel below it unconditionally.
      const mask=bare.map((_,i)=>Number(i>=14*4 || bare.slice(i&~3,(i&~3)+3).some((c,j)=>c!==dyed[(i&~3)+j])));
      for(const accessory of eyewear){
        const worn=jaw(accessory);
        expect(worn.every((v,i)=>!mask[i]||v===bare[i]),[dir,facialHair,accessory].join('/')).toBe(true);
      }
    }
  }
});

it('connects each moustache curl to the upper lip in every view',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'buzz',accessory:'glasses',skinDetail:'none'}});
  for(const dir of ['down','left','right'] as const){
    const draw=(facialHair:Appearance['facialHair'])=>renderCharacter({
      appearance:{...base,facialHair},dir,pose:'talk',frame:0,seated:true,
    }).buf.crop(5,19,14,4);
    // A plain goatee leaves the top two rows bare but shares the lip shading.
    const bare=draw('goatee_3');
    for(const facialHair of FACIAL_HAIR.filter(id=>id.startsWith('mustache'))){
      const cut=draw(facialHair);
      const ink=(x:number,y:number)=>{
        const i=4*(y*14+x);
        return x>=0&&x<14&&cut.data.slice(i,i+3).some((c,k)=>c!==bare.data[i+k]);
      };
      for(let x=0;x<14;x++)if(ink(x,1)){
        expect(ink(x,0)||ink(x-1,1)||ink(x+1,1),dir+'/'+facialHair).toBe(true);
      }
    }
  }
});

it('keeps both eyelids intact across all clear eyewear and facial hair combinations in motion',()=>{
  const base=appearanceFromSeed(42,{parts:{eyes:'#29557f',accessoryColor:'#282530'}});
  const frames=ACCESSORIES.filter(id=>id.startsWith('glasses'));
  for(const [index,facialHair] of FACIAL_HAIR.entries()){
    const design={...base,facialHair,eyeStyle:eyeStyles[index%eyeStyles.length],
      hairStyle:HAIR_STYLES[index%HAIR_STYLES.length]};
    for(const dir of ['down','left','right'] as const)for(const blink of [false,true]){
      const draw=(accessory:Appearance['accessory'],closed=blink)=>renderCharacter({
        appearance:{...design,accessory},dir,pose:closed?'stand':'walk',frame:0,blink:closed,
      }).buf;
      const columns=dir==='down'?[9,14]:[dir==='left'?8:15];
      // Tall hairstyles lower the standing head by one row. Locate the
      // actual iris in the bare pose, then hold that crop fixed for every pair.
      const open=draw('none',false);
      const iris=[12,13].find(y=>countColor(open.crop(columns[0],y,1,1),base.eyes));
      if(!iris)throw new Error('Missing iris on '+design.hairStyle);
      const eyes=(buf:PixelBuf)=>columns.map(x=>digest(buf.crop(x-1,iris-2,3,3).data)).join('/');
      const bare=eyes(draw('none'));
      for(const frame of frames)expect(eyes(draw(frame)),[dir,facialHair,frame,blink].join('/')).toBe(bare);
    }
  }
});

it('keeps headphone shells visible under raised arms, nodding heads and paddle strokes',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',facialHair:'none'}});
  for(const accessory of ACCESSORIES.filter(id=>id.startsWith('headphones'))){
    for(const dir of ['down','up','left','right'] as const)for(const frame of [0,1]){
      const mask=(pose:Pose)=>{
        const draw=(accessoryColor:string)=>renderCharacter({
          pose,dir,frame,appearance:{...base,accessory,accessoryColor},
        }).buf;
        const a=draw('#0077b4'),b=draw('#ff4023');
        const pixels:number[]=[];
        for(let i=0;i<a.data.length;i+=4){
          // Exclude the derived silhouette outline.
          if(Math.abs(a.data[i]-b.data[i])>145)pixels.push(i/4);
        }
        const first=pixels[0];
        return pixels.map(i=>i-first).join(',');
      };
      const expected=mask('stand');
      expect(expected).not.toBe('');
      for(const pose of ['cheer','stretch','raise_hand','play','sleep'] as const){
        expect(mask(pose),[accessory,dir,frame,pose].join('/')).toBe(expected);
      }
    }
  }
});

it('fits every clear frame on its comparison card and leaves both lens centres open',()=>{
  const base=appearanceFromSeed(42,{parts:{accessoryColor:'#257f8d'}});
  for(const accessory of ACCESSORIES.filter(v=>v.startsWith('glasses'))){
    const sample=studioSample({...base,accessory},'accessory',true);
    const box=sample.bounds()!;
    expect(box.w).toBeLessThanOrEqual(84);
    expect(box.h).toBeLessThanOrEqual(54);
    for(const x of [9,14]){
      const centre=sample.crop(x*6,box.y+Math.floor(box.h/2),6,4);
      expect(centre.bounds(),accessory).toBeFalsy();
    }
  }
});

it('retains the actor anchor at close zoom and separates eyewear frames by expression and props',()=>{
  vi.stubGlobal('document',{createElement:()=>({getContext:()=>null})});
  try {
    const appearance=appearanceFromSeed(12678,{parts:{accessory:'glasses_3'}});
    const req={appearance,dir:'down',pose:'talk',frame:0} as const;
    const sprite=characterSprite(req);
    let scale=1;
    const drawImage=vi.fn();
    const c={drawImage,getTransform:()=>({a:scale,b:0,c:0,d:scale})} as unknown as CanvasRenderingContext2D;
    const draw=(s:typeof sprite)=>{
      paintCharacter(c,s,90,120);
      const [image,x,y]=drawImage.mock.calls.at(-1)!;
      expect([x,y]).toEqual([90-s.ax,120-s.ay]);
      return image;
    };
    expect(draw(sprite)).toBe(sprite.canvas);
    scale=3;
    const fine=draw(sprite);
    expect(fine.width).toBe(3*sprite.canvas.width);
    for(const changes of [{blink:true},{seated:true},{held:'water' as const},{costume:'witch' as const}]){
      expect(draw(characterSprite({...req,...changes}))).not.toBe(fine);
    }
    expect(draw(sprite)).toBe(fine);
  } finally {vi.unstubAllGlobals()}
});

it('ends the clean-shaven jaw above the shirt in front and profile poses',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',accessory:'none',facialHair:'none',skinDetail:'none'}});
  for(const dir of ['down','left','right'] as const)for(const pose of ['stand','walk','run','sit','talk'] as const){
    const shirt=pose==='sit'?22:16;
    const collar=(skin:string)=>renderCharacter({appearance:{...base,skin},pose,dir,frame:0}).buf.crop(10,shirt,4,2);
    expect(digest(collar('#ffe2cc').data),dir+'/'+pose).toEqual(digest(collar('#784630').data));
  }
});

it('keeps every stubble cut off the collar while moving and sitting',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',accessory:'none',facialHair:'none'}});
  for(const dir of ['down','left','right'] as const)for(const pose of ['stand','walk','run','sit','talk'] as const){
    const shirt=pose==='sit'?22:16;
    const collar=(facialHair:Appearance['facialHair'])=>digest(renderCharacter({
      appearance:{...base,facialHair},pose,dir,frame:0,
    }).buf.crop(5,shirt,14,2).data);
    const clean=collar('none');
    for(const id of FACIAL_HAIR.filter(v=>v.startsWith('stubble')))expect(collar(id),id+'/'+dir+'/'+pose).toEqual(clean);
  }
});

it('keeps fine frames above the moustache and jaw at each zoom',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',facialHair:'mustache_3'}});
  for(const accessory of ACCESSORIES.filter(v=>v.startsWith('glasses'))){
    for(const k of [2,3,4,6]){
      const draw=(id:Appearance['accessory'])=>renderCharacter({
        appearance:{...base,accessory:id},pose:'stand',dir:'down',frame:0,
      },id==='none'?1:k).buf;
      const bare=draw('none'),worn=draw(accessory);
      for(let x=6;x<18;x++){
        const expected=bare.crop(x,13,1,1).data;
        expect(worn.crop(x*k,13*k,k,k).data.every((v,i)=>v===expected[i%4]),accessory+'/'+k).toBe(true);
      }
    }
  }
});

it('keeps beard tips above the chest throughout a nod, including sleeping profiles',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',accessory:'none',facialHair:'none'}});
  for(const dir of ['down','left','right'] as const)for(const pose of ['stand','sleep','sit'] as const){
    for(const frame of [0,1]){
      const chest=(facialHair:Appearance['facialHair'])=>digest(renderCharacter({
        appearance:{...base,facialHair},pose,dir,frame,
      }).buf.crop(5,pose==='sleep'?24+frame:pose==='sit'?24:18,14,3).data);
      const clean=chest('none');
      for(const id of FACIAL_HAIR.filter(v=>v.startsWith('beard')||v.startsWith('goatee'))){
        expect(chest(id),[id,dir,pose,frame].join('/')).toEqual(clean);
      }
    }
  }
});

it('preserves the full pupil and iris column through every magnified clear lens',()=>{
  const base=appearanceFromSeed(42,{parts:{hairStyle:'short',eyes:'#29557f',eyeStyle:'round_3',facialHair:'beard_2'}});
  for(const accessory of ACCESSORIES.filter(v=>v.startsWith('glasses'))){
    for(const dir of ['down','left','right'] as const)for(const blink of [false,true]){
      const req={appearance:{...base,accessory},dir,pose:'stand',frame:0,blink} as const;
      const native=renderCharacter(req).buf;
      for(const k of [2,3,4,6]){
        const fine=renderCharacter(req,k).buf;
        for(const x of dir==='down'?[9,14]:[dir==='left'?8:15]){
          const column=native.crop(x,10,1,3).data;
          const lens=fine.crop(x*k,10*k-Math.max(1,Math.floor(k/3)),k,3*k).data;
          expect(lens.every((v,i)=>v===column[4*Math.floor(i/(4*k*k))+i%4]),[accessory,dir,k,blink].join('/')).toBe(true);
        }
      }
    }
  }
});
