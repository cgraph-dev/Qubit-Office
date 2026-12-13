import { lanterns } from './regional';
import { collapse, meteor } from './incidents';
import { streetLife } from './streetLife';
import { gateway } from './clips';
import { building, entranceScale, type Sign } from './architecture';
import { facade } from './facades';

type C = CanvasRenderingContext2D;
export type StreetLayer = {
  x?: number;
  y: number;
  paint: (c: C, time: number, openings: Map<string, number>, night?: number, drill?: number) => void;
};

// Authored coordinates are half world units. Cache each silhouette separately so
// a roof can hide a passerby and the same passerby can walk in front of the steps.
export function frontage(id: string, cx: number, base: number, w: number, h: number): StreetLayer {
  // The footprint controls collisions. The parapet projects above its back
  // edge, while the entry, door animation and sign retain one ground anchor.
  if (!['cave', 'dungeon'].includes(id)) h += Math.min(8, Math.round(h * 0.1));
  const sprite = document.createElement('canvas');
  const pad = 10;
  sprite.width = (w + 2 * pad) * 3;
  sprite.height = (h + 2 * pad) * 3;
  const g = sprite.getContext('2d')!;
  g.scale(3, 3);
  g.translate(pad, pad);
  const cavern = id === 'cave' || id === 'dungeon';
  const built = !cavern && id !== 'zoo';
  let lamp: ReturnType<typeof neonSign> | undefined;
  if (!built) {
    g.scale(w / 122, h / 65);
    facade(g, id, 2);
  } else {
    building(g, id, w / 2, h, w, h, (sign) => {
      lamp = neonSign(id, w, h, sign);
    });
    // A recessed return wall behind the street elevation. Its joints run
    // towards the back of the lot and meet the base of each pier.
    if (!['tower', 'castle', 'theatre'].includes(id)) {
      g.save();
      g.globalCompositeOperation = 'destination-over';
      g.translate(w * 0.95, h * 0.97);
      g.transform(1, -1.45, 0, 1, 0, 0);
      const depth = w * 0.048,
        rise = h * 0.72;
      for (let j = 7; j >= 1; j--) {
        g.fillStyle = '#21193b88';
        g.fillRect(0, (-rise * j) / 8, depth, 0.65);
      }
      g.fillStyle = '#ffcb8866';
      g.fillRect(depth - 1, -rise, 0.5, rise);
      g.fillStyle = '#484156';
      g.fillRect(0, -rise, depth, rise);
      g.restore();
    }
    // Upper-left light, straight vertical walls. Cast shade on the actual
    // facade rather than duplicating the silhouette behind its roofline.
    g.save();
    g.globalCompositeOperation = 'source-atop';
    const sun = g.createLinearGradient(0, 0, w, h * 0.3);
    sun.addColorStop(0, '#ffecbc28');
    sun.addColorStop(0.46, '#ffecbc00');
    sun.addColorStop(1, '#29143628');
    g.fillStyle = sun;
    g.fillRect(0, 0, w, h);
    g.restore();
    // Recessed plinth, top-lit stairs and threshold at the physical path endpoint.
    for (let i = 0; i < 3; i++) {
      const r = Math.min(13, w * 0.13) + i;
      g.fillStyle = '#373248';
      g.fillRect(w / 2 - r, h - 3 + i, 2 * r, 1.4);
      g.fillStyle = i % 2 ? '#cfb99a' : '#f6dfb6';
      g.fillRect(w / 2 - r + 0.5, h - 3 + i, 2 * r - 1, 0.65);
    }
  }
  const x = cx * 2,
    y = base * 2;
  const left = x - w - pad * 2,
    top = y - 2 * (h + pad);
  const width = (sprite.width * 2) / 3,
    height = (sprite.height * 2) / 3;
  const { sx, sy } = entranceScale(w, h);
  const neon = ['cabaret', 'arcade', 'cinema'].includes(id);
  return {
    y,
    paint(c, t, openings, night = 0, drill = -1) {
      const m = c.getTransform();
      if (
        left * m.a + m.e > c.canvas.width ||
        (left + width) * m.a + m.e < 0 ||
        y * m.d + (top - y) * m.a + m.f > c.canvas.height ||
        (top + height) * m.d + m.f < 0
      )
        return;
      c.save();
      c.imageSmoothingEnabled = m.a < 1.5;
      // Raise the facade above its footprint. Keep its threshold anchored.
      c.translate(x, y);
      c.scale(1, m.a / m.d);
      if (id === 'depot' && drill >= 0 && drill <= 8.5) {
        const f = collapse(drill);
        if (f > 0) {
          for (let j = 0; j < 16; j++) {
            const start = Math.round((sprite.width * j) / 16),
              stop = Math.round((sprite.width * (j + 1)) / 16);
            const k = 1 - f * (0.7 + 0.17 * Math.sin(j * 23) ** 2);
            c.drawImage(
              sprite,
              start,
              0,
              stop - start,
              sprite.height,
              left - x + (start * 2) / 3,
              (top - y) * k,
              ((stop - start) * 2) / 3 + 0.25,
              height * k,
            );
          }
          meteor(c, drill, h * 1.72);
          c.restore();
          return;
        }
      }
      c.drawImage(sprite, left - x, top - y, width, height);
      if (id === 'depot' && drill >= 0) meteor(c, drill, h * 1.72);
      if (id === 'station' || id === 'theatre') lanterns(c, id, t, night, w, h);
      streetLife(c, id, t, w, h);
      if (lamp) {
        c.save();
        const phase = (t / 5 + cx * 0.037) % 1;
        c.globalAlpha = 0.08 + night * (0.82 + 0.09 * Math.sin(t * 1.6 + x));
        c.globalCompositeOperation = 'screen';
        c.drawImage(lamp.canvas, -lamp.width / 2, lamp.top, lamp.width, lamp.height);
        // Brief reflected sweep through the actual neon glyphs, not the wall.
        if (phase < 0.28 && m.a > 0.5) {
          const u = (phase / 0.28 - 0.5) * lamp.width;
          c.beginPath();
          c.moveTo(u, lamp.top);
          c.lineTo(u + 14, lamp.top);
          c.lineTo(u - 4, lamp.top + lamp.height);
          c.lineTo(u - 18, lamp.top + lamp.height);
          c.clip();
          c.globalAlpha = 0.62;
          c.drawImage(lamp.canvas, -lamp.width / 2, lamp.top, lamp.width, lamp.height);
        }
        c.restore();
      }
      const open = openings.get(id) ?? 0;
      if (built && open > 0) {
        const half = w * sx * 0.18 * open,
          high = h * sy * 0.31;
        c.fillStyle = '#241f34';
        c.fillRect(-half, -high - 4, half * 2, high);
        c.fillStyle = '#ffcb75';
        for (const side of [-1, 1]) c.fillRect(side * half - 1, -high - 4, 2, high);
        c.fillStyle = '#ffd28299';
        c.beginPath();
        c.moveTo(-half, -4);
        c.lineTo(half, -4);
        c.lineTo(half * 1.6, 6);
        c.lineTo(-half * 1.6, 6);
        c.fill();
      }
      if (built) {
        // Warm entrance sconces pulse independently of the door animation.
        for (const side of [-1, 1]) {
          const u = side * w * sx * 0.32;
          const v = -h * (0.06 + sy * 0.26);
          const radius = 5 + Math.sin(t * 2 + x + side) * 0.8;
          const light = c.createRadialGradient(u, v, 0, u, v, radius);
          light.addColorStop(0, '#fff5a8b0');
          light.addColorStop(1, '#ffab3d00');
          c.fillStyle = light;
          c.fillRect(u - radius, v - radius, radius * 2, radius * 2);
        }
      }
      if (built && m.a > 0.55) {
        const flare = Math.max(0, Math.sin(t * 1.6 + cx)) ** 12;
        const u = Math.min(w, h) * 0.12;
        const v = (id === 'hospital' || id === 'police' ? -1.19 : -1.55) * h;
        c.fillStyle = 'rgba(255,244,183,' + flare + ')';
        c.fillRect(u - 5 * flare, v, 10 * flare, 1.4);
        c.fillRect(u - 0.7, v - 6 * flare, 1.4, 12 * flare);
      }
      if (id === 'police') {
        c.save();
        c.translate(w * 0.04, -h * 1.6);
        c.scale(w / 112, h / 73);
        // Keep the fuselage and rotor on a single pivot, above the landing pad.
        const lift = (1 - Math.cos(t * 0.65)) * 4;
        c.fillStyle = '#141a3190';
        c.beginPath();
        c.ellipse(0, 1, 26 - lift, 4, 0, 0, Math.PI * 2);
        c.fill();
        c.translate(0, -lift);
        const bar = (x: number, y: number, u: number, v: number, tone: string) => {
          c.fillStyle = tone;
          c.fillRect(x, y, u, v);
        };
        const hull = '#20243c';
        bar(-15, -2, 31, 2, hull);
        for (const x of [-10, 10]) bar(x, -6, 2, 5, hull);
        bar(-39, -17, 30, 5, hull);
        bar(-38, -16, 26, 2, '#6094c6');
        bar(-40, -22, 5, 12, hull);
        bar(-14, -18, 33, 14, hull);
        bar(19, -15, 4, 9, hull);
        bar(-12, -17, 29, 11, '#385e96');
        bar(-12, -10, 32, 3, '#e6ebe7');
        bar(5, -16, 11, 7, '#7fc5e1');
        bar(16, -14, 4, 5, '#5593b9');
        bar(6, -16, 8, 2, '#d7faff');
        bar(-8, -14, 6, 6, '#ffc251');
        bar(-1, -23, 3, 6, hull);
        for (const [x, y, length, speed] of [
          [0, -23, 32, 9],
          [-38, -15, 6, 14],
        ]) {
          c.save();
          c.translate(x, y);
          c.scale(1, x === 0 ? 0.17 : 1);
          c.rotate(t * speed);
          bar(-length, -1.2, length * 2, 2.4, hull);
          for (const side of [-1, 1]) bar(side * (length - 2) - 1, -1.2, 2, 2.4, '#ffcb73');
          c.restore();
        }
        bar(-2, -24, 5, 2, hull);
        bar(-40, -23, 3, 2, Math.sin(t * 5) > 0 ? '#ff5448' : '#fff3cf');
        c.restore();
      }
      if (id === 'fire' || id === 'hospital') {
        for (const d of [-1, 1]) {
          c.fillStyle = Math.sin(t * 5) * d > 0 ? '#fff6db' : '#f85243';
          c.fillRect(d * w * 0.65 - 2, -h * 1.63, 4, 2);
        }
      }
      if (neon) {
        for (let j = -4; j <= 4; j++) {
          c.fillStyle = (Math.floor(t * 6) + j + 4) % 4 ? '#ff7b99' : '#fff3a7';
          c.fillRect((j * w) / 5 - 1, -h * 0.49, 2, 2);
        }
      }
      if (id === 'cafe' || id === 'restaurant') {
        for (let i = 0; i < 7; i++) {
          const u = (t * 0.45 + i / 7) % 1;
          c.globalAlpha = (1 - u) * 0.68;
          c.fillStyle = '#fff8ec';
          c.fillRect(Math.sin(7 * u + t) * 4 + u * 9, -h * 1.92 - u * 23, 3 + u * 3, 4);
        }
      }
      if (cavern) {
        gateway(c, t, h);
        for (let j = 0; j < 12; j++) {
          const u = (t * 0.3 + j / 12) % 1;
          c.globalAlpha = Math.sin(Math.PI * u);
          c.fillStyle = id === 'cave' ? '#86f7ff' : '#ffa356';
          c.fillRect(Math.sin(j * 47 + u * 3) * w * 0.28, -u * h * 0.8, 2, 3);
        }
      }
      c.restore();
    },
  };
}

// Cache only the luminous tubing around the original lettering. The sprite
// remains depth sorted with the building, including during dusk transitions.
function neonSign(id: string, w: number, h: number, sign: Sign) {
  const { label, width, v, size, span } = sign;
  const canvas = document.createElement('canvas');
  const sx = w * 0.03,
    sy = h * 0.03;
  canvas.width = Math.ceil(width * sx + 48);
  canvas.height = Math.ceil(12 * sy + 48);
  const g = canvas.getContext('2d')!;
  g.translate(canvas.width / 2, 24);
  g.scale(sx, sy);
  const tint = ['arcade', 'alley', 'cabaret', 'cinema'].includes(id)
    ? '#ff207d'
    : ['hotel', 'tower', 'police', 'tech', 'market'].includes(id)
      ? '#14edff'
      : '#ff9229';
  g.shadowColor = tint;
  g.shadowBlur = 10;
  g.strokeStyle = tint;
  g.lineWidth = 0.8;
  g.strokeRect(-width / 2 + 1, 1, width - 2, 10);
  g.font = 'bold ' + size + 'px monospace';
  g.textAlign = 'center';
  for (const blur of [14, 6, 2]) {
    g.shadowBlur = blur;
    g.fillStyle = blur === 2 ? '#fffdea' : tint;
    g.fillText(label, 0, 6 + size * 0.36, span);
  }
  return {
    canvas,
    width: (canvas.width * 2) / 3,
    height: (canvas.height * 2) / 3,
    top: ((v - 100) * h) / 50 - 16,
  };
}
