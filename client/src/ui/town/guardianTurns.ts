type Move = 'strike' | 'guard' | 'potion';
export const begin = (dragon: boolean) => ({ hp: 16, boss: dragon ? 24 : 30, turn: 0, potion: true, dragon });
type State = ReturnType<typeof begin>;
export const secondPhase = (s: State) => s.boss > 0 && s.boss <= (s.dragon ? 12 : 15);
export const damage = (s: State) => (s.turn % 3 === 2 ? 12 : (s.dragon ? 3 : 2) + Number(secondPhase(s)));
export function turn(s: State, move: Move) {
  if (!s.hp || !s.boss || (move === 'potion' && !s.potion)) return s;
  const boss = Math.max(0, s.boss - (move === 'strike' ? 6 : move === 'guard' && damage(s) === 12 ? 4 : 0));
  const hp = Math.min(16, s.hp + (move === 'potion' ? 10 : 0));
  return {
    ...s,
    boss,
    hp: Math.max(0, hp - (boss && move !== 'guard' ? damage(s) : 0)),
    potion: s.potion && move !== 'potion',
    turn: s.turn + 1,
  };
}
// One deterministic timeline for both unattended visits and the visible room.
export function encounterAt(dragon: boolean, elapsed: number) {
  let state = begin(dragon);
  let lastMove: Move = 'strike';
  const n = Math.floor(elapsed / 1.15);
  while (state.turn < n && state.boss && state.hp) {
    lastMove = damage(state) === 12 ? 'guard' : state.hp <= 6 && state.potion ? 'potion' : 'strike';
    state = turn(state, lastMove);
  }
  return { state, lastMove };
}
