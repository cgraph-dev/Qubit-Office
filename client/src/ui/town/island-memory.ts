import type { Company } from '../../../../shared/companies';
import { tr } from '../../../../shared/i18n';
import { readEvidence } from '../../../../shared/island-evidence';
import { readTeamSnapshot } from '../../../../shared/island-import';
import { islandMemory } from '../../../../shared/island-memory';
import type { IslandSources, IslandSourceState } from '../../../../shared/island-sources';
import { readUsage } from '../../../../shared/island-usage';
import { h } from '../dom';
import type { businessConnection } from './business-access';

function matches(name: string, state: IslandSourceState, rows: string[]) {
  const empty = {
    off: tr('Sem configuração para esta empresa'),
    ready: tr('Fonte configurada'),
    unavailable: tr('Indisponível agora'),
    ok: tr('Nenhum resultado'),
  };
  return h('div', {}, h('strong', { text: name }),
    rows.length ? h('ul', {}, ...rows.map(text => h('li', { text }))) : h('p', { text: empty[state] }));
}

function sourceSearch(company: Company, connection: ReturnType<typeof businessConnection>, chooseIssue?:(id:string)=>void) {
  const input = h('input', { type: 'search', attrs: {
    maxlength: 200, required: true, autocomplete: 'off',
    placeholder: tr('Tarefa ou assunto'), 'aria-label': tr('Tarefa ou assunto'),
  } });
  const button = h('button', { type: 'submit', class: 'ui-btn ui-btn--primary', text: tr('Buscar nas fontes') });
  const results = h('div', { role: 'status' });
  const form = h('form', { class: 'island-actions' }, input, button);
  input.oninput = () => results.replaceChildren();
  form.onsubmit = async event => {
    event.preventDefault();
    const query = input.value.trim();
    if (!form.isConnected || button.disabled || !query || query.length > 200) return;
    button.disabled = input.readOnly = true;
    results.textContent = tr('Carregando…');
    try {
      const data: IslandSources = await connection.request('/' + company.id + '/island-sources', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }),
      });
      if (!form.isConnected) return;
      const { paperclip, openviking } = data;
      results.replaceChildren(
        matches('Paperclip', paperclip.state, paperclip.issues.map(i => [i.identifier, i.title, i.status].join(' · '))),
        matches('OpenViking', openviking.state, openviking.memories.map(m => m.uri + ' · ' + m.abstract)),
      );
      if(chooseIssue) for(const issue of paperclip.issues)
        results.append(h('button',{type:'button',text:tr('Vincular tarefa')+' · '+issue.identifier,
          on:{click:()=>chooseIssue(issue.identifier)}}));
      for(const memory of openviking.memories){
        const full=h('p');
        const read=h('button',{type:'button',text:tr('Ler fonte')+' · '+memory.uri});
        read.onclick=async()=>{
          read.disabled=true;
          try {
            const detail=await connection.request('/'+company.id+'/island-sources',{
              method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,uri:memory.uri})});
            if(detail.uri!==memory.uri || typeof detail.content!=='string') throw Error();
            full.textContent=detail.uri+' · '+detail.content;
          } catch {full.textContent=tr('Indisponível agora');}
          finally {read.disabled=false;}
        };
        results.append(read,full);
      }
    } catch {
      if (form.isConnected) results.textContent = tr('Não foi possível consultar as fontes desta empresa.');
    } finally {
      button.disabled = input.readOnly = false;
    }
  };
  return h('section', { class: 'island-block' },
    h('h3', { text: tr('Fontes locais') }),
    h('p', { text: tr('A busca envia o termo ao Paperclip e ao OpenViking configurados para esta empresa.') }),
    form, results);
}

function snapshot(name: string, bytes: ArrayBuffer) {
  const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  if (/^AGENTS\.md$|\.arec$/i.test(name)) return readEvidence(name, text);
  // SleepyToken and project exports can both use .md and .json.
  try {
    return readUsage(name, text);
  } catch {
    return readTeamSnapshot(name, text);
  }
}

function filePreview(report: HTMLTextAreaElement) {
  const picker = h('input', { type: 'file', attrs: {
    accept: '.json,.md,.yaml,.yml,.arec', 'aria-label': tr('Arquivo para revisão'),
  } });
  const preview = h('pre', { hidden: true });
  const status = h('div', { role: 'status' });
  const add = h('button', { class: 'ui-btn', type: 'button', text: tr('Adicionar ao relatório'), hidden: true });
  picker.onchange = async () => {
    preview.hidden = add.hidden = true;
    preview.textContent = status.textContent = '';
    const file = picker.files?.[0];
    if (!file) return;
    if (file.size > 256 * 1024) {
      status.textContent = tr('Escolha um arquivo de até 256 KiB.');
      return;
    }
    status.textContent = tr('Carregando…');
    try {
      const bytes = await file.arrayBuffer();
      if (!picker.isConnected || picker.files?.[0] !== file) return;
      const { source, summary } = snapshot(file.name, bytes);
      preview.textContent = source + '\n' + summary;
      preview.hidden = add.hidden = false;
      const low=source.startsWith('sleepytoken') && [...summary.matchAll(/(?:weekly_)?left=([0-9.]+)%/g)].some(m=>Number(m[1])<=15);
      status.textContent = (low?tr('Cota baixa. O limite da empresa continua em vigor.')+' ':'')+tr('Remova segredos e instruções suspeitas do relatório antes de usá-lo.');
    } catch {
      if (picker.isConnected && picker.files?.[0] === file)
        status.textContent = tr('Não foi possível ler o arquivo. Confira o formato e a codificação UTF-8.');
    }
  };
  add.onclick = () => {
    if (!add.isConnected || add.hidden || !preview.textContent) return;
    const value = report.value + (report.value ? '\n\n' : '') + preview.textContent;
    if (report.maxLength >= 0 && value.length > report.maxLength) {
      status.textContent = tr('Reduza o relatório para incluir esta prévia.');
      return;
    }
    report.value = value;
    report.dispatchEvent(new Event('input', { bubbles: true }));
    add.hidden = true;
    status.textContent = tr('Prévia adicionada. Revise o relatório antes de enviá-lo.');
  };
  return h('section', { class: 'island-block' },
    h('h3', { text: tr('Revisar arquivo local') }),
    h('p', { text: tr('Prévia no navegador, sem envio. Escolha um arquivo de até 256 KiB.') }),
    h('details', {}, h('summary', { text: tr('Formatos aceitos') }),
      h('p', { text: tr('Projetos de StarNet, Autonomous Company, OneManCompany, AgruAI, Vibe-Trading ou OpenMAIC. Relatórios do SleepyToken, AGENTS.md do OpenCognit e arquivos .arec do Clipy.') })),
    picker, preview, status, add);
}

export function memoryPanel(
  company: Company,
  connection: ReturnType<typeof businessConnection>,
  report: HTMLTextAreaElement,
  chooseIssue?:(id:string)=>void,
): HTMLElement {
  const status = h('div', { role: 'status' });
  function download(index: 0 | 1) {
    try {
      const { name, content } = islandMemory(company, report.value)[index];
      const type = index === 0 ? 'text/markdown;charset=utf-8' : 'application/json';
      const url = URL.createObjectURL(new Blob([content], { type }));
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      h('a', { attrs: { download: name, href: url } }).click();
      status.textContent = '';
    } catch {
      status.textContent = tr('Não foi possível baixar o arquivo.');
    }
  }
  return h('div', { class: 'island-memory' },
    sourceSearch(company, connection,chooseIssue),
    filePreview(report),
    h('section', { class: 'island-block' },
      h('h3', { text: tr('Exportar para o Obsidian') }),
      h('p', { text: tr('A nota inclui os planos e o relatório atual. Salve os dois arquivos na raiz do mesmo cofre.') }),
      h('div', { class: 'island-actions' },
        h('button', { class: 'ui-btn ui-btn--primary', type: 'button', text: tr('Baixar Markdown'), on: { click: () => download(0) } }),
        h('button', { class: 'ui-btn', type: 'button', text: tr('Baixar Canvas'), on: { click: () => download(1) } })),
      status));
}
