import { tr } from '../../../shared/i18n';
import { appearanceFromSeed, characterSprite } from '../art';

// Fictional local actors only. No chat, session, or live agent state is involved.
export function rolePlay() {
  const root = document.createElement('details');
  root.className = 'office-practice';
  const heading = document.createElement('summary');
  heading.textContent = tr('Simulação local · 18+');
  const stage = document.createElement('canvas');
  stage.width = 160;
  stage.height = 46;
  stage.style.width = '100%';
  stage.style.imageRendering = 'pixelated';
  const line = document.createElement('p');
  line.setAttribute('aria-live', 'polite');
  const choices = document.createElement('div');
  root.append(heading, stage, line, choices);
  type Choice = [string, () => void];
  function scene(text: string, next: Choice[], speaker = -1, kiss = false) {
    line.textContent = text;
    stage.hidden = speaker < 0;
    const c = speaker < 0 ? null : stage.getContext('2d');
    if (c) {
      c.fillStyle = '#283851';
      c.fillRect(0, 0, 160, 46);
      c.fillStyle = '#996344';
      c.fillRect(0, 36, 160, 10);
      for (const i of [0, 1]) {
        const s = characterSprite({
          appearance: appearanceFromSeed(i ? 311 : 77), dir: i ? 'left' : 'right',
          pose: !kiss && speaker === i ? 'talk' : 'stand', frame: 0,
        });
        c.drawImage(s.canvas, 80 + (i ? 1 : -1) * (kiss ? 7 : 25) - s.ax, 39 - s.ay);
      }
      if (kiss) {
        c.fillStyle = '#ff8791';
        c.fillText('♥', 76, 10);
      }
    }
    choices.replaceChildren();
    for (const [label, run] of next) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ui-btn';
      button.style.whiteSpace = 'normal';
      button.textContent = label;
      button.onclick = () => { run(); choices.querySelector('button')?.focus(); };
      choices.append(button);
    }
  }
  function finish(text: string, kiss = false) {
    scene(text, [[tr('Voltar'), menu]], 0, kiss);
  }
  function menu() {
    scene(tr('Simulação local · 18+'), [
      [tr('Convite para o cinema'), () => scene(tr('Quer ir ao cinema comigo depois do trabalho?'), [
        [tr('Sim, vamos escolher o filme.'), () => scene(tr('Posso te beijar?'), [
          [tr('Sim, quero um beijo.'), () => finish(tr('Eles se beijam e entram no cinema.'), true)],
          [tr('Não. Só o filme.'), () => finish(tr('Tudo bem. Vou buscar a pipoca.'))],
        ], 0)],
        [tr('Prefiro manter uma relação profissional.'), () => finish(tr('Claro. Vejo você na reunião amanhã.'))],
      ], 0)],
      [tr('Apoiar um colega'), () => scene(tr('Um colega continua fazendo piadas sobre meu corpo. Já pedi para parar.'), [
        [tr('Quer que eu fique com você?'), () => finish(tr('Sim. Vamos conversar em particular.'))],
        [tr('Quer ajuda para registrar o ocorrido?'), () => finish(tr('Sim. Vamos anotar o que aconteceu e quando.'))],
      ], 0)],
    ]);
  }
  function reset() {
    scene(tr('Personagens fictícios. Convites, limites e assédio sexual no trabalho.'), [[tr('Começar a cena'), menu]]);
  }
  root.ontoggle = () => { if (!root.open) reset(); };
  reset();
  return root;
}
