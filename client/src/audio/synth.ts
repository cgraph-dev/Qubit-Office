import { contactTime, spellVoices } from './spells';
import {winterBar} from './winter';
const winterBars = new WeakMap<AudioContext,number>();
import { parkBar, parkVocal } from './park';
const bars = new WeakMap<AudioContext,number>();
// Sons sintetizados com WebAudio (sem arquivos de áudio): curtos, baixos e de timbre suave.
import type { SoundKind } from './scheduler';

export interface VoiceOpts {
  /** Ganho final (já com o volume mestre). */
  gain: number;
  /** -1 .. 1 (esquerda .. direita). */
  pan?: number;
  /** Teclado: teclas na rajada. */
  count?: number;
  rng: () => number;
  /** Ruído branco curto (teclas). */
  noise: AudioBuffer | null;
}

/** Envelope percussivo: ataque curto e queda exponencial. */
function env(g: GainNode, t: number, peak: number, attack: number, decay: number): void {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function tone(ac: AudioContext, out: AudioNode, type: OscillatorType, freq: number, t: number, peak: number, attack: number, decay: number, toFreq?: number): void {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + Math.min(decay, 0.08));
  env(g, t, peak, attack, decay);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
}

/** Cria um buffer de ruído branco (base das teclas). */
export function makeNoise(ac: AudioContext): AudioBuffer | null {
  try {
    const len = Math.floor(ac.sampleRate * 0.06);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  } catch {
    return null;
  }
}

/** Toca `kind` em `t` (tempo do AudioContext) na saída `dest`. */
export function playVoice(ac: AudioContext, dest: AudioNode, kind: SoundKind, t: number, o: VoiceOpts): void {
  let out: AudioNode = dest;
  if (o.pan && typeof ac.createStereoPanner === 'function') {
    const p = ac.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, o.pan));
    p.connect(dest);
    out = p;
  }
  // Keep the notification mix stable and lift quieter environmental voices.
  const g = o.gain * (kind === 'chime' || kind === 'pop' ? 1 : 1.65);
  if (kind.startsWith('spell-')) {
    const index = Number(kind.slice(6))-1;
    const voice = spellVoices[index];
    if (!voice) return;
    const [rise, hit, filter, tail] = voice;
    const impact = t + contactTime;
    const gun = index>=12 && index<16;
    tone(ac,out,'triangle',gun ? rise*2 : rise*.4,t,.055*g,.018,.24,gun ? rise*.3 : rise);
    tone(ac,out,'sine',hit,impact,.115*g,.004,tail,hit*(hit>500 ? .97 : .55));
    tone(ac,out,'triangle',hit*1.72,impact+.025,.042*g,.003,tail*.56,hit*1.14);
    if (o.noise) {
      const hiss=ac.createBufferSource(), band=ac.createBiquadFilter(), level=ac.createGain();
      hiss.buffer=o.noise;
      hiss.loop=true;
      band.type='bandpass';
      band.frequency.setValueAtTime(filter*.45,t);
      band.frequency.exponentialRampToValueAtTime(filter,impact);
      band.frequency.exponentialRampToValueAtTime(filter*.23,impact+tail);
      env(level,impact-.06,.24*g,.06,tail*.85);
      hiss.connect(band).connect(level).connect(out);
      hiss.start(impact-.06);
      hiss.stop(impact+tail);
    }
    return;
  }
  switch (kind) {
    case 'room-coast':
      tone(ac,out,'sine',554,t,.055*g,.018,.4,659);
      tone(ac,out,'sine',830,t+.13,.045*g,.012,.52,987);
      tone(ac,out,'sine',1318,t+.25,.023*g,.006,.42);
      return;
    case 'room-grove':
      for(let j=0;j<2;j++){
        tone(ac,out,'sine',1220+j*90,t+j*.18,.032*g,.01,.115,1840);
        tone(ac,out,'sine',1840,t+.077+j*.18,.023*g,.008,.075,1410);
      }
      return;
    case 'room-transit':
      tone(ac,out,'triangle',660,t,.045*g,.006,.2);
      tone(ac,out,'sine',494,t+.19,.064*g,.008,.38);
      return;
    case 'room-studio':
      tone(ac,out,'triangle',392,t,.049*g,.004,.09,587);
      tone(ac,out,'sine',784,t+.093,.04*g,.006,.16);
      return;
    case 'room-civic':
      tone(ac,out,'sine',440,t,.058*g,.012,.46);
      tone(ac,out,'sine',659,t+.097,.04*g,.01,.49);
      return;
    case 'room-hearth':
      for(const [i,hz] of [247,330,415].entries())
        tone(ac,out,'triangle',hz,t+i*.051,.037*g,.006,.32);
      return;
    case 'room-crystal':
      for(const [i,hz] of [784,1175,1568].entries())
        tone(ac,out,'sine',hz,t+i*.12,.035*g,.002,.81);
      return;
    case 'room-theatre':
      for(const [i,hz] of [294,440,523,659].entries())
        tone(ac,out,'triangle',hz,t+i*.062,.031*g,.019,.34);
      return;
    case 'winterTheme': {
      const bar = winterBars.get(ac) ?? 0;
      winterBar(bar,(hz,offset,gain,length,voice)=>tone(ac,out,voice,hz,t+offset,gain*g,.009,length));
      winterBars.set(ac,(bar+1)%32);
      return;
    }
    case 'parkTheme': {
      const bar=bars.get(ac) ?? 0;
      parkBar(bar,(hz,offset,gain,length,voice)=>tone(ac,out,voice,hz,t+offset,gain*g,.018,length));
      parkVocal(bar, (hz, at, duration) => {
        // Soft vowel with a short upward scoop and a breath before the next note.
        for (const [partial, gain] of [[1, .034], [2, .019], [3, .008]]) {
          const pitch = hz * partial;
          tone(ac, out, "sine", pitch * .975, t + at, gain * g, .075, duration - .075, pitch);
        }
      });
      bars.set(ac,(bar+1)%30);
      return;
    }
    case 'cityDawn':
    case 'cityDusk': {
      // Short phrases on the existing mixer. No looping sources survive a scene change.
      const phrase = kind === 'cityDawn' ? [293.66, 440, 554.37, 659.25] : [246.94, 369.99, 493.88, 440];
      phrase.forEach((hz,i) => tone(ac, out, 'sine', hz, t + i * .24, .075*g, .025, .95));
      return;
    }
    case 'tap':
      tone(ac, out, 'triangle', 620, t, 0.075 * g, 0.002, 0.055, 380);
      return;
    case 'switch':
      tone(ac, out, 'sine', 580, t, 0.085 * g, 0.004, 0.095, 870);
      return;
    case 'openList':
      tone(ac, out, 'triangle', 440, t, 0.07 * g, 0.004, 0.08);
      tone(ac, out, 'sine', 660, t + 0.045, 0.06 * g, 0.003, 0.1);
      return;
    case 'waypoint':
      tone(ac, out, 'sine', 390, t, 0.1 * g, 0.007, 0.15, 620);
      return;
    case 'drizzle':
      for (let i = 0; i < 6; i++)
        tone(ac, out, 'sine', 880 + 340 * o.rng(), t + i * 0.05, 0.04 * g, 0.002, 0.07, 1520);
      return;
    case 'breeze':
      tone(ac, out, 'sine', 510, t, 0.05 * g, 0.09, 0.32, 695);
      tone(ac, out, 'sine', 765, t + 0.08, 0.035 * g, 0.07, 0.35, 1040);
      return;
    case 'sparkle':
    case 'reward': {
      const notes = kind === 'reward' ? [523, 659, 784, 1047] : [1175, 1760];
      notes.forEach((hz, i) => tone(ac, out, 'sine', hz, t + i * 0.062, 0.075 * g, 0.005, 0.26));
      return;
    }
    case 'chime':
      // sino suave: duas parciais e uma terceira nota logo depois, com decaimento longo
      tone(ac, out, 'sine', 880, t, 0.16 * g, 0.012, 1.1);
      tone(ac, out, 'sine', 1318.5, t, 0.08 * g, 0.012, 1.1);
      tone(ac, out, 'sine', 1174.7, t + 0.14, 0.1 * g, 0.012, 1.1);
      return;
    case 'pop':
      // "pop": varredura curta para baixo
      tone(ac, out, 'triangle', 740, t, 0.14 * g, 0.008, 0.15, 330);
      return;
    case 'elevator':
      // "ding" de elevador: uma nota redonda com o brilho de sino sumindo antes
      tone(ac, out, 'sine', 784, t, 0.11 * g, 0.004, 1.5);
      tone(ac, out, 'sine', 1568, t, 0.025 * g, 0.004, 0.7);
      tone(ac, out, 'sine', 2164, t, 0.012 * g, 0.004, 0.25);
      return;
    case 'keys':
      keys(ac, out, t, o);
      return;
    case 'pingpong':
      // raquetada: "tok" agudo com a altura caindo
      tone(ac, out, 'sine', 1250, t, 0.09 * g, 0.002, 0.06, 880);
      return;
    case 'snap': {
      tone(ac,out,'triangle',550,t,.032*g,.06,.105,160);
      tone(ac,out,'sine',1250,t+.18,.105*g,.001,.055,220);
      if(!o.noise)return;
      const src=ac.createBufferSource(),bp=ac.createBiquadFilter(),amp=ac.createGain();
      src.buffer=o.noise;
      src.loop=true;
      bp.type='bandpass';
      bp.frequency.setValueAtTime(460,t);
      bp.frequency.exponentialRampToValueAtTime(4600,t+.18);
      bp.frequency.exponentialRampToValueAtTime(850,t+.27);
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(.08*g,t+.16);
      amp.gain.linearRampToValueAtTime(.34*g,t+.18);
      amp.gain.linearRampToValueAtTime(0,t+.26);
      src.connect(bp).connect(amp).connect(out);
      src.start(t);src.stop(t+.27);
      return;
    }
    case 'table':
      // quique na mesa: mais grave e mais curto
      tone(ac, out, 'sine', 760, t, 0.06 * g, 0.002, 0.045, 520);
      return;
    case 'car': {
      // carro passando: ruído filtrado que sobe e some, com a altura caindo (suave, mais baixo que o ding)
      if (!o.noise) return;
      const src = ac.createBufferSource();
      src.buffer = o.noise;
      src.loop = true;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(700, t);
      bp.frequency.exponentialRampToValueAtTime(260, t + 1);
      const eg = ac.createGain();
      eg.gain.setValueAtTime(0.0001, t);
      eg.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.1 * g), t + 0.4);
      eg.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      src.connect(bp).connect(eg).connect(out);
      src.start(t);
      src.stop(t + 1.15);
      return;
    }
    case 'pass-swing':
      tone(ac,out,'triangle',370,t,.043*g,.002,.048,220);
      tone(ac,out,'sine',125,t+.024,.07*g,.006,.12,80);
      return;
    case 'pass-gate':
      tone(ac,out,'triangle',248,t,.055*g,.003,.08,186);
      tone(ac,out,'sine',353,t+.07,.04*g,.003,.075);
      return;
    case 'pass-shutter':
      for(let j=0;j<4;j++)tone(ac,out,'triangle',184+j*23,t+j*.04,.036*g,.002,.038,112);
      return;
    case 'pass-drape':
    case 'pass-slide': {
      if(!o.noise)return;
      const fabric=kind==='pass-drape';
      const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
      source.buffer=o.noise;
      filter.type='bandpass';
      filter.frequency.setValueAtTime(fabric ? 2200 : 680,t);
      filter.frequency.exponentialRampToValueAtTime(fabric ? 720 : 1350,t+.21);
      env(gain,t,.047*g,.055,.18);
      source.connect(filter).connect(gain).connect(out);
      source.start(t);source.stop(t+.26);
      if(!fabric)tone(ac,out,'sine',170,t+.18,.042*g,.003,.055);
      return;
    }
    case 'door':
      // porta batendo: tum grave e curto
      tone(ac, out, 'sine', 150, t, 0.1 * g, 0.003, 0.14, 70);
      return;
    case 'arcade': {
      // fliperama: arpejo de três notas em onda quadrada, filtrado para não ferir
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      lp.connect(out);
      const scale = [1046.5, 1318.5, 1568, 1760, 2093];
      for (let i = 0; i < 3; i++) {
        const f = scale[Math.floor(o.rng() * scale.length)];
        tone(ac, lp, 'square', f, t + i * 0.055, 0.03 * g, 0.003, 0.05);
      }
      return;
    }
  }
}

/** Rajada de teclas: estalos de ruído filtrado com intervalos irregulares, como digitação de verdade. */
function keys(ac: AudioContext, out: AudioNode, t: number, o: VoiceOpts): void {
  if (!o.noise) return;
  const n = Math.max(1, Math.min(8, o.count ?? 4));
  let at = t;
  for (let i = 0; i < n; i++) {
    const src = ac.createBufferSource();
    src.buffer = o.noise;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1900 + o.rng() * 1500;
    bp.Q.value = 1.4;
    const g = ac.createGain();
    env(g, at, 0.14 * o.gain * (0.6 + o.rng() * 0.4), 0.0015, 0.022 + o.rng() * 0.012);
    src.connect(bp).connect(g).connect(out);
    src.start(at, o.rng() * 0.02, 0.04);
    at += 0.06 + o.rng() * 0.08 + (o.rng() < 0.15 ? 0.12 : 0);
  }
}
