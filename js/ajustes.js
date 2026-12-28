// Tela de ajustes e formulários de metas, contas e entradas.
import { $, esc, uid, hoje, valor, aviso, MES, SEM } from './util.js';
import { metas, meses, config, pessoas, inicio, minhas, metaPorId, mesGastos, ui } from './estado.js';
import { salvar, pendentes } from './github.js';

const FREQ = { dia: 'Todo dia ou em dias da semana', mes: 'Uma vez por mês', ano: 'Algumas vezes no ano' };
const REG = { check: 'Marcar como feito', contar: 'Contar quantidade', valor: 'Valor em reais' };
const opcoes = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');

export function abrir(titulo, html) { $('edit').hidden = false; $('etitle').textContent = titulo; $('ebody').innerHTML = html; }
export function fechar() { $('edit').hidden = true; }

export function ajustes() {
  abrir('Ajustes', `
    <h3>Metas e hábitos: ${esc(pessoas()[ui.quem])}</h3>
    ${minhas().map(m => `<button class="row" data-a="ed" data-i="${esc(m.id)}"><span>${esc(m.title)}<br><small>${FREQ[m.freq]}</small></span><small>Editar</small></button>`).join('')}
    <p style="margin-top:14px"><button class="go" data-a="new">Adicionar</button></p>
    <h3>Este aparelho</h3>
    <p>Os dados ficam no repositório privado do GitHub. ${pendentes() ? 'Ainda há mudanças para enviar.' : 'Tudo enviado.'}</p>
    <p style="margin-top:10px"><button class="go" data-a="sair">Sair deste aparelho</button></p>`);
}

export function formMeta(m) {
  abrir(m.id ? 'Editar' : 'Nova meta ou hábito', `<form id="itf" data-i="${esc(m.id || '')}">
    <label>Nome<input id="f-t" required maxlength="90" value="${esc(m.title)}"></label>
    <label>Como fazer<input id="f-h" maxlength="240" value="${esc(m.how)}"></label>
    <label>De quem<select id="f-o">${opcoes(pessoas(), m.owner || ui.quem)}</select></label>
    <label>Quando<select id="f-f">${opcoes(FREQ, m.freq || 'dia')}</select></label>
    <label>Dias da semana (só para hábitos do dia)</label>
    <div class="chips" id="f-d">${SEM.map((n, k) => `<button type="button" data-a="chip" data-k="${k}" aria-pressed="${!m.days?.length || m.days.includes(k)}">${n.slice(0, 3)}</button>`).join('')}</div>
    ${m.input === 'notas' ? '' : `
    <label>Como registrar<select id="f-n">${opcoes(REG, m.input || 'check')}</select></label>
    <label>Alvo no ano (vazio se for só um hábito)<input id="f-a" inputmode="decimal" value="${m.target ? String(m.target).replace('.', ',') : ''}"></label>
    <label>Unidade, como "vezes" ou "capítulos"<input id="f-u" maxlength="30" value="${esc(m.unit)}"></label>`}
    <p style="margin-top:20px;display:flex;gap:8px;flex-wrap:wrap"><button class="go">Salvar</button><button type="button" data-a="list">Voltar</button>${m.id ? `<button type="button" data-a="del" data-i="${esc(m.id)}">Apagar</button>` : ''}</p></form>`);
}

export function salvarMeta(id) {
  const { id: _, ...antes } = metaPorId(id) || {}, v = k => $(k)?.value.trim();
  const dias = [...document.querySelectorAll('#f-d [aria-pressed=true]')].map(b => +b.dataset.k);
  const m = { ...antes, title: v('f-t'), how: v('f-h') || '', owner: v('f-o'), freq: v('f-f'), days: dias.length === 7 ? [] : dias, order: antes.order ?? metas.length + 1, from: antes.from || (hoje() > inicio() ? hoje() : inicio()) };
  if (antes.input !== 'notas') {
    m.input = v('f-n'); m.target = valor(v('f-a')); m.unit = v('f-u') || '';
    if (m.freq === 'ano' && !m.target) return aviso('Meta do ano precisa de um alvo.');
    if (m.freq === 'ano' && m.input === 'valor') m.freq = 'mes';
  }
  salvar('metas', id || 'm-' + uid(), m);
  aviso('Salvo');
  ajustes();
}

export function formConta(tipo, n) {
  const k = mesGastos(), nova = n === undefined, x = nova ? { n: '', v: 0 } : meses[k][tipo][+n], mes = MES[+k.slice(5) - 1];
  abrir((nova ? 'Nova ' : 'Editar ') + (tipo === 'contas' ? 'conta' : 'entrada'), `<form id="mf" data-t="${tipo}" data-k="${k}" data-n="${nova ? '' : n}">
    <label>Nome<input id="mf-n" required maxlength="60" value="${esc(x.n)}"></label>
    <label>Valor em reais<input id="mf-v" required inputmode="decimal" value="${nova ? '' : x.v.toFixed(2).replace('.', ',')}"></label>
    <label>Onde mudar<select id="mf-q"><option value="1">Só em ${mes}</option><option value="2">Em ${mes} e nos meses seguintes</option></select></label>
    <p style="margin-top:20px;display:flex;gap:8px"><button class="go">Salvar</button>${nova ? '' : '<button type="button" data-a="mdel">Apagar</button>'}</p></form>`);
}

export function salvarConta(apagar) {
  const f = $('mf').dataset, antigo = f.n === '' ? null : meses[f.k][f.t][+f.n].n, n = $('mf-n').value.trim(), v = valor($('mf-v').value);
  if (!apagar && (!n || !v)) return aviso('Informe o nome e o valor.');
  const seguintes = $('mf-q').value === '2';
  for (const k of Object.keys(meses).filter(z => z === f.k || (seguintes && z > f.k && z.slice(0, 4) === f.k.slice(0, 4)))) {
    const m = meses[k], l = [...(m[f.t] || [])], i = antigo === null ? -1 : k === f.k ? +f.n : l.findIndex(c => c.n === antigo);
    if (antigo !== null && i < 0) continue;
    if (apagar) l.splice(i, 1);
    else if (i < 0) l.push(f.t === 'contas' ? { n, v, on: true } : { n, v });
    else l[i] = { ...l[i], n, v };
    salvar('meses', k, { ...m, [f.t]: l });
  }
  fechar();
  aviso(apagar ? 'Apagado' : 'Salvo');
}
