import { heatDuration, raceTime, swimAt } from './swimHeat';
import { ambientAt } from '../../world/render/daylight';
import { fieldHeight, fieldWidth } from './sportGeometry';
import {activityScale} from '../../art/town/cityScale';
import { activityDuration } from './activities';
import { matchSeed, breakAt, courtLine } from './match';
import type { AgentInfo } from '../../../../shared/types';
import type { Activity } from './activities';
import { speaker } from './conversation';
import { rallyCourt } from './rallyCourt';
import { rally, clubRallyAt } from './rally';
import { setAt } from './volleyball';
import { volleyDuration } from './idle';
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
  activeFeet: Map<string, { x: number; y: number; onBench?: boolean }>,
  say: (site: string, side: number, x: number, y: number) => void,
  pitch: number,
  streetScale: number,
  classic: boolean,
  cityHour = 13,
  activitySide:readonly (AgentInfo|undefined)[] = [],
) {
  const rest =
    game && game.bench !== undefined && clock - game.start >= breakAt(sport)
      ? {
          seat: game.bench,
          time: clock - game.start - breakAt(sport),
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
    rallyCourt(c, w, h, clock);
    c.imageSmoothingEnabled = false;
    c.scale(streetScale, streetScale / pitch);
    rally(c, clock * 1000, first, second, (id, u, v) =>
      activeFeet.set(id, {
        x: x + u * streetScale,
        y: y - h / 2 + (v * streetScale) / pitch,
      }),!classic,
    );
    c.restore();
    if(!classic)return ()=>clubRallyAt(clock*1000).score.join(' – ');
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
      game ? clock - game.start : (clock + x) % (sport === 'beach' ? activityDuration(sport) : sport === 'marina' ? 12 : 8),
      game ? idle.get(game.id) : undefined,
      !classic,
      activityScale(w,h,pitch),
      rest,
      game?.partner ? idle.get(game.partner) : undefined,
      (side, u, v) => say(sport, side, x - w / 2 + (u * w) / 384, y - h + (v * h) / 224 - 29 * streetScale),
      game?.joined === undefined ? 0 : game.joined - game.start,
      (id, u, v, onBench) =>
        activeFeet.set(id, {
          onBench,
          x: x - w / 2 + (u * w) / 384,
          y: y - h + (v * h) / 224,
        }),
      game?.soloSide,
      cityHour,
      classic ? undefined : [(x-w/2)/2,(y-h)/2,w/2,h/2],
      activitySide,
    );
    c.restore();
    if(sport==='beach' && !classic){
      const age=game?clock-game.start:(clock+x)%activityDuration(sport);
      return (id:string)=>age>=volleyDuration && (id===game?.id||id===game?.partner)
        ? undefined : setAt(age).score.join(' – ');
    }
    if(sport==='pool' && !classic && game){
      return (id:string)=>{
        const age=clock-game.start;
        const racer=swimAt(age,id===game.id?1:0,Math.round(game.start/heatDuration));
        return raceTime(age,racer.finish)+' s';
      };
    }
    return;
  }
  // Project directly into the viewport. An intermediate field texture
  // used to resample sprites twice, especially at street zoom.
  c.save();
  c.beginPath();
  c.rect(x - w / 2, y - h, w, h);
  c.clip();
  c.translate(x, y - h);
  const scaleY=h/fieldHeight, scaleX=classic?scaleY:w/fieldWidth;
  c.scale(scaleX,scaleY);
  c.translate(-(fieldWidth/2), 0);
  let score:readonly number[]|undefined;
  sports(
    c,
    sport === 'football',
    game ? clock - game.start : (clock + (sport === 'court' ? 2 : 0)) % activityDuration(sport),
    first,
    second,
    streetScale / scaleX,
    rest,
    (side, u, v) =>
      say(
        courtLine(sport, game ? clock - game.start : 0,game && matchSeed(game)),
        side,
        x + (u-fieldWidth/2)*scaleX,
        y - h + (v * h) / fieldHeight - 29 * streetScale,
      ),
    pitch*scaleY/scaleX,
    true,
    (id, u, v, onBench) =>
      activeFeet.set(id, {
        onBench,
        x: x + (u-fieldWidth/2)*scaleX,
        y: y - h + (v * h) / fieldHeight,
      }),
    game && matchSeed(game),
    sport === 'court' && !!game && !game.partner && !game.soloSide,
    ambientAt(cityHour).night,
    current=>{score=current;},
    activitySide,
    cityHour,
  );
  c.restore();
  if(!classic)return (_id:string)=>score?.join(' – ');
}
