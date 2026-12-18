import { tr } from '../../../../shared/i18n';
import { h } from '../dom';

const base = '/api/companies';
type Access = { account: string; token: string };

// Access lives only in this editor. Different tabs may open different accounts.
export function chooseBusinessArea(open: (access?: Access) => void) {
  const title = tr('Empresas');
  const dialog = h('dialog', { class: 'town-companies company-access', attrs: { 'aria-label': title } });
  const button = (text: string, click: () => void) => h('button', { type: 'button', text, on: { click } });
  const user = h('input', {
    attrs: { name: 'user', required: true, autocapitalize: 'none', maxlength: 48, autocomplete: 'username' },
  });
  const password = h('input', {
    type: 'password',
    attrs: { name: 'password', required: true, maxlength: 256 },
  });
  const repeat = h('input', {
    type: 'password',
    attrs: { name: 'repeat', maxlength: 256, autocomplete: 'new-password' },
  });
  const confirmation = h('label', {}, tr('Repita a senha'), repeat);
  const error = h('span', { role: 'alert' });
  const submit = h('button', { type: 'submit' });
  const toggle = button('', () => mode(!register));
  const shared = button(tr('Abrir área compartilhada'), () => {
    dialog.close();
    open();
  });
  const form = h(
    'form',
    {},
    h(
      'section',
      {},
      h('strong', { text: tr('Conta empresarial local') }),
      h('label', {}, tr('Usuário da empresa'), user),
      h('label', {}, tr('Senha da empresa'), password),
      confirmation,
      h('small', {
        text: tr('Usuário de 3 a 48 caracteres (A–Z, 0–9, ponto, hífen ou _). Senha de 12 a 256 caracteres.'),
      }),
      error,
      h('div', {}, submit, toggle),
    ),
  );
  let register = false,
    busy = false;
  function mode(create: boolean) {
    register = create;
    repeat.required = create;
    repeat.disabled = !create;
    confirmation.hidden = !create;
    password.autocomplete = create ? 'new-password' : 'current-password';
    repeat.value = password.value = error.textContent = '';
    toggle.textContent = create ? tr('Já tenho uma conta local') : tr('Criar conta local');
    submit.textContent = create ? tr('Criar e entrar') : tr('Entrar na conta');
  }
  mode(false);
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (register && repeat.value !== password.value) {
      error.textContent = tr('As senhas não coincidem.');
      return;
    }
    const body = JSON.stringify({ user: user.value.trim(), password: password.value });
    busy = true;
    const controls = [user, password, repeat, submit, toggle, shared];
    controls.forEach((c) => (c.disabled = true));
    error.textContent = tr('Carregando…');
    try {
      const res = await fetch(base + (register ? '/register' : '/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        error.textContent =
          res.status === 409
            ? tr('Nome de usuário já cadastrado.')
            : res.status === 429
              ? tr('Aguarde um minuto e tente novamente.')
              : res.status === 400 || res.status === 401
                ? tr('Confira o usuário e a senha.')
                : tr('Não foi possível abrir a conta local.');
        return;
      }
      const access: Access = await res.json();
      if (!access.account || !access.token) throw Error();
      dialog.close();
      open(access);
    } catch {
      error.textContent = tr('Não foi possível abrir a conta local.');
    } finally {
      password.value = repeat.value = '';
      controls.forEach((c) => (c.disabled = false));
      repeat.disabled = !register;
      busy = false;
    }
  };
  dialog.append(
    h(
      'header',
      {},
      h('strong', { text: title }),
      button(tr('Fechar'), () => {
        if (!busy) dialog.close();
      }),
    ),
    form,
    h(
      'section',
      {},
      h('strong', { text: tr('Área compartilhada') }),
      h('small', {
        text: tr(
          'Empresas anteriores ficam aqui. Todos neste servidor local podem ler e editar esses planos.',
        ),
      }),
      shared,
    ),
  );
  dialog.onkeydown = (e) => e.stopPropagation();
  dialog.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  user.focus();
}

export function businessConnection(access?: Access) {
  const headers = new Headers();
  if (access) headers.set('Authorization', 'Bearer ' + access.token);
  return {
    account: access?.account,
    request: async (path: string, init?: RequestInit) => {
      const merged = new Headers(init?.headers);
      headers.forEach((value, key) => merged.set(key, value));
      const response = await fetch(base + (access ? '/private' : '') + path, {
        ...init,
        headers: merged,
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(path.endsWith('/voice') ? 25000 : 8000),
      });
      if (!response.ok) throw Error(String(response.status));
      return response.json();
    },
    close: () => {
      if (!access) return;
      headers.set('Content-Type', 'application/json');
      void fetch(base + '/logout', {
        method: 'POST',
        headers,
        body: '{}',
        keepalive: true,
        redirect: 'error',
      }).catch(() => {});
    },
  };
}
