// The active portion of a venue routine lasts five seconds. Choose the most
// recent contact so a slower display can still show its follow-through.
const contacts: Record<string, readonly number[]> = {
  tennis: [0, .25, .5, .75],
  skate: [.3, .8],
  training: [1 / 6, .5, 5 / 6],
  bowling: [.09 + .62 * (147 - 76) / 99], // eight-pixel ball meets the five-pixel head pin
  relay: [.5, .96],
  play: [.125, .375, .625, .875],
  duel: [.125, .375, .625, .875],
};

export function sportContact(act: string, p: number) {
  const events = contacts[act];
  if (!events) return;
  let index = events.length - 1;
  while (index >= 0 && p < events[index]) index--;
  const age = index < 0 ? Infinity : (p - events[index]) * 5;
  return { index, age, cheer: age < .48 };
}
