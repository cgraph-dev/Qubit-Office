// The same button can represent a different session after a simulation tick.
// Keep the original identity through pointer release or the Space key's click.
export function bindAgentButton(
  button: HTMLButtonElement,
  read: () => string | undefined,
  open: (id: string) => void,
) {
  let pointer: string | undefined;
  let key: string | undefined;
  button.onpointerdown = () => { pointer = read() ?? ''; key = undefined; };
  button.onpointercancel = () => { pointer = undefined; };
  button.onkeydown = e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.repeat) { e.preventDefault(); return; }
    key = read() ?? '';
    pointer = undefined;
  };
  button.onblur = () => { key = undefined; };
  button.onclick = e => {
    const current = read();
    // Assistive technology may send a click without a key or pointer event.
    const expected = e.detail ? pointer : key ?? current;
    pointer = key = undefined;
    if (current && current === expected) open(current);
  };
}
