import { expect, it, vi } from 'vitest';
import { bindAgentButton } from './agentButton';

it('does not open a replacement guest on pointer or Space release', () => {
  const button = {} as HTMLButtonElement;
  const open = vi.fn();
  let id = 'a';
  bindAgentButton(button, () => id, open);
  button.onpointerdown!({} as PointerEvent);
  id = 'b';
  button.onclick!({ detail: 1 } as PointerEvent);
  button.onkeydown!({ key: ' ' } as KeyboardEvent);
  id = 'c';
  button.onclick!({ detail: 0 } as PointerEvent);
  expect(open).not.toHaveBeenCalled();
  button.onclick!({ detail: 0 } as PointerEvent);
  expect(open).toHaveBeenCalledWith('c');
});
