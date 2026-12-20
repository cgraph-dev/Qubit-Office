import { COL_W, ROOM_H, TILE } from '../constants';

// The shared scene bitmap is fitted into the room between the jambs. Keep
// character feet in scene coordinates, but render pixels at Office scale.
// Presence comes from this frame's selectable people, not a room assignment.
export const occupiedStages = new WeakSet<HTMLCanvasElement>();
export const stageInset = { x: 7, y: 2, bottom: 16 };
export function castScale(canvas: HTMLCanvasElement) {
  if (!canvas?.dataset?.wing) return { x: 1, y: 1 };
  return {
    x: canvas.width / (COL_W * TILE - stageInset.x * 2),
    y: canvas.height / (ROOM_H * TILE - stageInset.y - stageInset.bottom),
  };
}
