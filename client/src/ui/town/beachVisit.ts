import { tr } from '../../../../shared/i18n';
import { beachAction, type BeachAction } from './beach';

export function beachVisit(
  foot: HTMLElement,
  warn: (title: string, message: string, confirm: () => void) => void,
  update: () => void,
) {
  const controls = document.createElement('div');
  controls.className = 'town-cues';
  controls.hidden = true;
  foot.append(controls);
  let automatic = false;
  let current: BeachAction = 'rest',
    start = 0;
  const choose = (action: BeachAction) => {
    current = action;
    start = performance.now();
    const scene = awareness();
    juice.hidden = swim.hidden = begin.hidden = scene;
    staff.hidden = intervene.hidden = action !== 'incident';
    exit.hidden = !scene;
    juice.setAttribute('aria-pressed', String(action === 'juice'));
    swim.setAttribute('aria-pressed', String(action === 'swim'));
    update();
    if (scene) exit.focus();
  };
  function button(label: string, click: () => void) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.onclick = click;
    controls.append(el);
    return el;
  }
  const juice = button(tr('Pedir suco'), () => choose('juice'));
  const swim = button(tr('Nadar'), () => choose(current === 'swim' ? 'rest' : 'swim'));
  const begin = button(tr('Como intervir · 18+'), () =>
    warn(
      begin.textContent!,
      tr(
        'Apenas para adultos. Cena fictícia de assédio na praia, com gritos vindos da prisão. Você pode sair a qualquer momento.',
      ),
      () => choose('incident'),
    ),
  );
  const staff = button(tr('Chamar a equipe do bar'), () => choose('staff'));
  const intervene = button(tr('Pedir que parem'), () => choose('intervene'));
  const exit = button(tr('Encerrar cena'), () => {
    choose('rest');
    begin.focus();
  });
  function awareness() {
    return current === 'incident' || current === 'staff' || current === 'intervene';
  }
  function message() {
    if (automatic && current === 'swim') return tr('Nadar');
    switch (current) {
      case 'juice':
        return tr('O bar serve suco de abacaxi com limão.');
      case 'swim':
        return tr('A touca roxa marca seu lugar no mar. Selecione Nadar de novo para voltar.');
      case 'incident':
        return tr(
          'Dois homens assediam as mulheres que tomam sol. Da prisão, alguns homens observam e gritam em coro. “Parem! Deixem a gente em paz.” Como você ajuda?',
        );
      case 'staff':
        return tr(
          'Você chama a equipe do bar. Ela afasta os homens e avisa a prisão sobre os gritos. “Querem que eu fique com vocês?”',
        );
      case 'intervene':
        return tr(
          'A uma distância segura, você diz “Isso é assédio. Parem, inclusive os gritos da prisão.” Os homens se afastam. Você pergunta às mulheres o que elas preferem fazer.',
        );
      default:
        return '';
    }
  }
  return {
    follow(action?: BeachAction) {
      if (action) {
        automatic = true;
        controls.hidden = true;
        current = action;
      } else if (automatic) {
        automatic = false;
        controls.hidden = false;
        choose('rest');
      }
    },
    show() {
      controls.hidden = false;
      choose('rest');
    },
    hide() {
      automatic = false;
      controls.hidden = true;
      current = 'rest';
    },
    awareness,
    message,
    tap(x: number, y: number) {
      if (automatic || awareness()) return true;
      if (x > 225 && x < 360 && y < 103) juice.click();
      else if (y > 175) swim.click();
      else return false;
      return true;
    },
    draw(c: CanvasRenderingContext2D, now: number, reduced: boolean) {
      beachAction(c, current, reduced ? 0 : now / 1000, reduced ? 4 : (now - start) / 1000);
    },
  };
}
