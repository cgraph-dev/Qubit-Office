import type { AgentInfo } from '../../../../shared/types';
import type { Activity } from './activities';
import { speaker } from './conversation';
import { rally } from './rally';
import { outdoorsScene } from './outdoors';
import { sports } from './sports';

// Project both artwork and selectable players from the same local coordinates.
export function paintActivity(
  c: CanvasRenderingContext2D,
  sport: string,
  [x, y, w, h]: readonly number[],
  clock: number,
  game: Activity | undefined,
  idle: ReadonlyMap<string, AgentInfo>,
  activeFeet: Map<string, { x: number; y: number }>,
  say: (site: string, side: number, x: number, y: number) => void,
  pitch: number,
  streetScale: number,
  classic: boolean,
) {
  const rest =
    game && game.bench !== undefined && clock - game.start >= 6
      ? {
          seat: game.bench,
          time: clock - game.start - 6,
          friend: game.partner ? idle.get(game.partner) : undefined,
        }
      : undefined;
  // The roster promotes a remaining partner to game.id on recall. Keep
  // their physical role on the right, including the walk to the stands.
  const first = game && game.soloSide !== 1 ? idle.get(game.id) : undefined;
  const second =
    game?.soloSide === 1 ? idle.get(game.id) : game?.partner ? idle.get(game.partner) : undefined;
  const turn = game?.partner ? speaker(clock - game.start) : 0;
  if (sport === 'pingpong') {
    say(sport, turn, x + turn * 32 * streetScale, y - h / 2 - 24 * streetScale);
    c.save();
    c.translate(x, y - h / 2);
    c.beginPath();
    c.roundRect(-w / 2, -h / 2, w, h, 10);
    c.clip();
    c.fillStyle = '#594b49';
    c.fillRect(-w / 2, -h / 2, w, h);
    for (let row = 0; row < h - 2; row += 8)
      for (let col = 0; col < w - 2; col += 12) {
        c.fillStyle = (row / 8 + col / 12) % 2 ? '#e1bd8c' : '#d9b686';
        c.fillRect(col + 1 - w / 2, row + 1 - h / 2, Math.min(w - col - 1, 11.6), Math.min(h - row - 1, 7.6));
      }
    c.scale(streetScale, streetScale / pitch);
    rally(c, clock * 1000, first, second, (id, u, v) =>
      activeFeet.set(id, {
        x: x + u * streetScale,
        y: y - h / 2 + (v * streetScale) / pitch,
      }),
    );
    c.restore();
    return;
  }
  if (sport !== 'football' && sport !== 'court') {
    c.save();
    c.beginPath();
    c.rect(x - w / 2, y - h, w, h);
    c.clip();
    c.translate(x - w / 2, y - h);
    c.scale(w / 384, h / 224);
    outdoorsScene(
      c,
      sport,
      clock,
      game ? clock - game.start : (clock + x) % (sport === 'marina' ? 12 : 8),
      game ? idle.get(game.id) : undefined,
      !classic,
      [(streetScale * 384) / w, (streetScale * 224) / (h * pitch)],
      rest,
      game?.partner ? idle.get(game.partner) : undefined,
      (side, u, v) => say(sport, side, x - w / 2 + (u * w) / 384, y - h + (v * h) / 224 - 29 * streetScale),
      game?.joined === undefined ? 0 : game.joined - game.start,
      (id, u, v) =>
        activeFeet.set(id, {
          x: x - w / 2 + (u * w) / 384,
          y: y - h + (v * h) / 224,
        }),
      game?.soloSide,
    );
    c.restore();
    return;
  }
  // Project directly into the viewport. An intermediate field texture
  // used to resample sprites twice, especially at street zoom.
  c.save();
  c.beginPath();
  c.rect(x - w / 2, y - h, w, h);
  c.clip();
  c.translate(x, y - h);
  c.scale(h / 304, h / 304);
  c.translate(-192, 0);
  sports(
    c,
    sport === 'football',
    game ? clock - game.start : (clock + (sport === 'court' ? 2 : 0)) % 6,
    first,
    second,
    (streetScale * 304) / h,
    rest,
    (side, u, v) => say(sport, side, x + ((u - 192) * h) / 304, y - h + (v * h) / 304 - 29 * streetScale),
    pitch,
    true,
    (id, u, v) =>
      activeFeet.set(id, {
        x: x + ((u - 192) * h) / 304,
        y: y - h + (v * h) / 304,
      }),
  );
  c.restore();
}
