// Tela de ajustes e formulários de metas, contas e entradas.
import { $, esc, uid, hoje, data, iso, valor, aviso, MES, SEM } from './util.js';
import { SUGESTOES } from './conteudo.js';
import { CATEGORIAS, PAGAMENTOS } from './telas.js';
import { metas, meses, avulsos, tarefas, config, pessoas, inicio, minhas, metaPorId, mesGastos, ocorre, choque, itensPreparo, ano, ui } from './estado.js';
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

// Quem abriu a edição por Ajustes volta para a lista; quem abriu por outra tela volta para ela.
let daLista = false;
export const voltarMeta = () => (daLista ? ajustes() : fechar());

const TIPOS = { uma: 'Conquistar uma vez', vezes: 'Fazer algumas vezes no ano', dinheiro: 'Juntar dinheiro', mes: 'Cumprir todo mês', semana: 'Fazer toda semana ou todo dia' };
const PERGUNTA = { vezes: 'Quantas vezes no ano', dinheiro: 'Quanto juntar, em reais', mes: 'Em quantos meses', semana: 'Quantas vezes no ano (vazio conta todos os dias marcados)' };

/** Meta do ano, criada pela tela Ano: pergunta só o necessário para cada tipo. */
export function formMetaAno(titulo) {
  abrir('Nova meta de ' + ano(), `<form id="maf">
    <label>Qual é a meta<input id="ma-t" placeholder="Ex.: Ler 12 livros" required maxlength="90" value="${esc(titulo)}"></label>
    <label>De quem<select id="ma-o">${opcoes(pessoas(), ui.quem)}</select></label>
    <label>Como vocês vão medir<select id="ma-q">${opcoes(TIPOS, 'uma')}</select></label>
    <div data-so="semana" class="chips" id="ma-d">${SEM.map((n, k) => `<button type="button" data-a="chip" data-k="${k}" aria-pressed="false">${n.slice(0, 3)}</button>`).join('')}</div>
    <label data-so="vezes dinheiro mes semana"><span id="ma-p"></span><input id="ma-n" inputmode="decimal"></label>
    <label data-so="vezes">Contar o quê (opcional)<input id="ma-u" maxlength="30" placeholder="Ex.: livros"></label>
    <label>Como fazer (opcional)<textarea id="ma-h" placeholder="Ex.: 20 minutos antes de dormir" rows="2" maxlength="240"></textarea></label>
    <p class="acoes"><button class="go">Salvar</button><button type="button" data-a="close">Cancelar</button></p></form>`);
  camposMeta();
}
export function camposMeta() {
  const q = $('ma-q').value;
  document.querySelectorAll('#maf [data-so]').forEach(e => (e.hidden = !e.dataset.so.split(' ').includes(q)));
  $('ma-p').textContent = PERGUNTA[q] || '';
  $('ma-n').value = q === 'mes' ? 12 : '';
  $('ma-n').placeholder = { vezes: 'Ex.: 12', dinheiro: 'Ex.: 3.000', semana: 'Ex.: 100' }[q] || '';
}

export function salvarMetaAno() {
  const v = k => $(k).value.trim(), q = v('ma-q'), days = q === 'semana' ? [...document.querySelectorAll('#ma-d [aria-pressed=true]')].map(b => +b.dataset.k) : [];
  const from = [hoje(), inicio(), ano() + '-01-01'].sort().pop(), dono = v('ma-o');
  let target = q === 'uma' ? 1 : valor(v('ma-n'));
  if (q === 'semana') {
    if (!days.length) return aviso('Escolha os dias da semana.');
    if (!target) for (const d = data(from); d.getFullYear() === ano(); d.setDate(d.getDate() + 1)) if (days.includes(d.getDay())) target++;
  }
  if (!target) return aviso(q === 'dinheiro' ? 'Informe quanto querem juntar.' : 'Informe a quantidade.');
  if (q === 'mes' && target > 12) return aviso('O ano tem 12 meses.');
  const tipo = { uma: ['ano', 'contar', 'vez'], vezes: ['ano', 'contar', v('ma-u') || 'vezes'], dinheiro: ['mes', 'valor', ''], mes: ['mes', 'check', 'meses'], semana: ['dia', 'check', 'vezes'] }[q];
  salvar('metas', 'm-' + uid(), { owner: dono, title: v('ma-t'), how: v('ma-h'), freq: tipo[0], input: tipo[1], unit: tipo[2], target, days: days.length === 7 ? [] : days, hora: '', fim: '', passos: [], from, order: Math.max(0, ...metas.filter(m => m.owner === dono).map(m => m.order || 0)) + 1 });
  fechar();
  aviso('Meta adicionada');
}

export function formMeta(m) {
  daLista = !$('edit').hidden;
  abrir(m.id ? 'Editar' : 'Nova meta ou hábito', `<form id="itf" data-i="${esc(m.id || '')}">
    <label>Nome<input id="f-t" placeholder="Ex.: Treinar" required maxlength="90" value="${esc(m.title)}"></label>
    <label>Como fazer<input id="f-h" placeholder="Ex.: 30 minutos antes do trabalho" maxlength="240" value="${esc(m.how)}"></label>
    <label>Passos, um por linha (opcional)<textarea id="f-p" placeholder="Separar a roupa&#10;Aquecer 5 minutos&#10;Treinar" rows="3" maxlength="600">${esc((m.passos || []).join('\n'))}</textarea></label>
    <div class="dois"><label>Começa (opcional)<input id="f-r" type="time" value="${esc(m.hora)}"></label><label>Termina<input id="f-z" type="time" value="${esc(m.fim)}"></label></div>
    <label>De quem<select id="f-o">${opcoes(pessoas(), m.owner || ui.quem)}</select></label>
    <label>Quando<select id="f-f">${opcoes(FREQ, m.freq || 'dia')}</select></label>
    <label>Dias da semana (só para hábitos do dia)</label>
    <div class="chips" id="f-d">${SEM.map((n, k) => `<button type="button" data-a="chip" data-k="${k}" aria-pressed="${!m.days?.length || m.days.includes(k)}">${n.slice(0, 3)}</button>`).join('')}</div>
    ${m.input === 'notas' ? '' : `
    <label>Como registrar<select id="f-n">${opcoes(REG, m.input || 'check')}</select></label>
    <label>Alvo no ano (vazio se for só um hábito)<input id="f-a" placeholder="Ex.: 100" inputmode="decimal" value="${m.target ? String(m.target).replace('.', ',') : ''}"></label>
    <label>Unidade, como "vezes" ou "capítulos"<input id="f-u" placeholder="Ex.: treinos" maxlength="30" value="${esc(m.unit)}"></label>`}
    <p style="margin-top:20px;display:flex;gap:8px;flex-wrap:wrap"><button class="go">Salvar</button><button type="button" data-a="${daLista ? 'list' : 'close'}">Voltar</button>${m.id ? `<button type="button" data-a="del" data-i="${esc(m.id)}">Apagar</button>` : ''}</p></form>`);
}

export function salvarMeta(id) {
  const { id: _, ...antes } = metaPorId(id) || {}, v = k => $(k)?.value.trim();
  const dias = [...document.querySelectorAll('#f-d [aria-pressed=true]')].map(b => +b.dataset.k);
  const m = { ...antes, title: v('f-t'), how: v('f-h') || '', hora: v('f-r') || '', fim: v('f-r') ? v('f-z') || '' : '', passos: v('f-p').split('\n').map(p => p.trim()).filter(Boolean), owner: v('f-o'), freq: v('f-f'), days: dias.length === 7 ? [] : dias, order: antes.order ?? metas.length + 1, from: antes.from || (hoje() > inicio() ? hoje() : inicio()) };
  if (antes.input !== 'notas') {
    m.input = v('f-n'); m.target = valor(v('f-a')); m.unit = v('f-u') || '';
    if (m.freq === 'ano' && !m.target) return aviso('Meta do ano precisa de um alvo.');
    if (m.freq === 'ano' && m.input === 'valor') m.freq = 'mes';
  }
  salvar('metas', id || 'm-' + uid(), m);
  aviso('Salvo');
  voltarMeta();
}

const QUANDO = { uma: 'Só neste dia', periodo: 'De um dia até outro', dia: 'Todo dia', semana: 'Toda semana', mes: 'Todo mês, no mesmo dia', solto: 'Algum dia deste mês' };
const tipoDe = t => (t.quando.length === 7 ? 'solto' : t.rep === 'dia' && t.ate ? 'periodo' : t.rep || 'uma');

/** Tela que sobe ao adicionar ou editar: pergunta quando acontece, como em uma agenda. */
export function formTarefa(t, dia) {
  const tipo = t.tipo || tipoDe(t), de = t.quando.length === 7 ? (dia?.length === 10 ? dia : t.quando + '-01') : t.quando, dias = t.dias?.length ? t.dias : [data(de).getDay()];
  abrir(t.id ? 'Editar' : 'Adicionar à agenda', `<form id="tf" data-i="${esc(t.id || '')}" data-tipo="${tipo}">
    <label>O que é<input id="tf-t" placeholder="Ex.: Dentista" required maxlength="90" value="${esc(t.t)}"></label>
    <label>Quando acontece<select id="tf-r">${opcoes(QUANDO, tipo)}</select></label>
    <div class="dois"><label data-so="uma periodo dia semana mes"><span id="tf-rot">Dia</span><input id="tf-q" type="date" value="${esc(de)}"></label><label data-so="periodo dia semana mes"><span id="tf-rat">Até</span><input id="tf-a" type="date" value="${esc(t.ate)}"></label></div>
    <label data-so="solto">Mês<input id="tf-m" type="month" value="${esc(de.slice(0, 7))}"></label>
    <div data-so="semana" class="chips" id="tf-d">${SEM.map((n, k) => `<button type="button" data-a="chip" data-k="${k}" aria-pressed="${dias.includes(k)}">${n.slice(0, 3)}</button>`).join('')}</div>
    <div class="dois" data-so="uma periodo dia semana mes"><label>Começa<input id="tf-h" type="time" value="${esc(t.hora)}"></label><label>Termina (opcional)<input id="tf-z" type="time" value="${esc(t.fim)}"></label></div>
    <p class="dica" data-so="uma periodo dia semana mes">Sem horário, fica como dia todo na agenda.</p>
    <label>De quem<select id="tf-o">${opcoes(pessoas(), t.owner)}</select></label>
    <label>Detalhes ou local (opcional)<textarea id="tf-x" placeholder="Ex.: levar os exames, Rua das Flores, 100" rows="2" maxlength="600">${esc(t.det)}</textarea></label>
    <p class="acoes"><button class="go">Salvar</button>${t.id ? `${t.rep ? `<button type="button" data-a="tfora" data-i="${esc(t.id)}" data-d="${esc(dia)}">Tirar só deste dia</button>` : ''}<button type="button" data-a="tdel" data-i="${esc(t.id)}">${t.rep ? 'Apagar todos' : 'Apagar'}</button>` : '<button type="button" data-a="close">Cancelar</button>'}</p></form>`);
  mostrarCampos();
}
/** Mostra só os campos do tipo de repetição escolhido. */
export function mostrarCampos() {
  const tipo = $('tf-r').value;
  document.querySelectorAll('#tf [data-so]').forEach(e => (e.hidden = !e.dataset.so.split(' ').includes(tipo)));
  $('tf-rot').textContent = tipo === 'uma' ? 'Dia' : 'De';
  $('tf-rat').textContent = tipo === 'periodo' ? 'Até' : 'Até (opcional)';
}

export function salvarTarefa(id) {
  const v = k => $(k).value.trim(), tipo = v('tf-r'), { id: _, ...antes } = tarefas.find(x => x.id === id) || { ok: false, at: Date.now() };
  const t = { ...antes, t: v('tf-t'), det: v('tf-x'), owner: v('tf-o'), quando: tipo === 'solto' ? v('tf-m') : v('tf-q'), hora: '', fim: '', rep: '', ate: '', dias: [] };
  if (!/^\d{4}-\d\d(-\d\d)?$/.test(t.quando)) return aviso('Escolha a data.');
  if (tipo !== 'solto') { t.hora = v('tf-h'); t.fim = t.hora ? v('tf-z') : ''; if (!t.hora && v('tf-z')) return aviso('Informe também a hora em que começa.'); if (t.fim === t.hora) t.fim = ''; }
  if (tipo !== 'uma' && tipo !== 'solto') { t.rep = tipo === 'periodo' ? 'dia' : tipo; t.ate = v('tf-a'); }
  if (tipo === 'periodo' && !t.ate) return aviso('Escolha até que dia vai.');
  if (t.ate && t.ate < t.quando) return aviso('O último dia vem antes do primeiro.');
  if (tipo === 'periodo' && t.ate === t.quando) { t.rep = ''; t.ate = ''; }
  if (tipo === 'semana') {
    t.dias = [...document.querySelectorAll('#tf-d [aria-pressed=true]')].map(b => +b.dataset.k);
    if (!t.dias.length) return aviso('Escolha pelo menos um dia da semana.');
    // A primeira vez precisa cair em um dos dias escolhidos.
    const d = data(t.quando); while (!t.dias.includes(d.getDay())) d.setDate(d.getDate() + 1); t.quando = iso(d);
    if (t.ate && t.ate < t.quando) return aviso('Nenhum desses dias cai no período.');
  }
  if (!t.rep) delete t.fora;
  const bate = t.hora && choque(t.owner, t.quando, t, id);
  salvar('tarefas', id || 't-' + uid(), t);
  fechar();
  aviso(bate ? 'Salvo. No mesmo horário já tem: ' + bate.t : 'Salvo na agenda');
}

/** Lista de "Preparar o dia" de cada pessoa, um item por linha. */
export function formPreparo() {
  abrir('Lista de preparo', `<form id="pf"><label>Um item por linha<textarea id="pf-l" placeholder="Separar a roupa&#10;Carregar o celular" rows="8" maxlength="900">${esc(itensPreparo(ui.quem).join('\n'))}</textarea></label><p class="acoes"><button class="go">Salvar</button><button type="button" data-a="close">Cancelar</button></p></form>`);
}

export function sugestoes(quando) {
  const mes = quando.length === 7, quem = ui.quem;
  const areas = config.areas?.[quem] || Object.keys(SUGESTOES);
  const tem = t => metas.some(m => m.owner === quem && m.title === t) || tarefas.some(x => x.owner === quem && x.t === t && (mes ? x.quando.slice(0, 7) === quando : ocorre(x, quando)));
  abrir('Sugestões', `<p>Para ${esc(pessoas()[quem])}. Ao adicionar, você escolhe quando acontece.</p>${areas.filter(a => SUGESTOES[a]).map(a => {
    const l = SUGESTOES[a].map((s, n) => [s, n]).filter(([s]) => (s[2] === 'mes') === mes);
    return l.length ? `<h3>${esc(a)}</h3>${l.map(([s, n]) => `<div class="sug"><p><b>${esc(s[0])}</b><br>${esc(s[1])}</p>${tem(s[0]) ? '<p>Já adicionado</p>' : `<p class="chips"><button data-a="sug" data-g="${esc(a)}" data-n="${n}" data-q="${quando}">Adicionar</button></p>`}</div>`).join('')}` : '';
  }).join('')}`);
}

export function formConta(tipo, n) {
  const k = mesGastos(), nova = n === undefined, x = nova ? { n: '', v: 0 } : meses[k][tipo][+n], mes = MES[+k.slice(5) - 1];
  abrir((nova ? 'Nova ' : 'Editar ') + (tipo === 'contas' ? 'conta' : 'entrada'), `<form id="mf" data-t="${tipo}" data-k="${k}" data-n="${nova ? '' : n}">
    <label>Nome<input id="mf-n" placeholder="Ex.: Internet" required maxlength="60" value="${esc(x.n)}"></label>
    <label>Valor em reais<input id="mf-v" placeholder="Ex.: 120,00" required inputmode="decimal" value="${nova ? '' : x.v.toFixed(2).replace('.', ',')}"></label>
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

/** Tela para mudar ou apagar um gasto avulso já lançado. */
export function formAvulso(id) {
  const a = avulsos.find(x => x.id === id);
  if (!a) return;
  const lista = (l, v) => opcoes(Object.fromEntries(l.map(x => [x, x])), v), y = String(a.date).slice(0, 4);
  abrir('Editar gasto', `<form id="af" data-i="${esc(id)}">
    <label>O que foi<input id="af-n" placeholder="Ex.: Farmácia" required maxlength="60" value="${esc(a.n)}"></label>
    <label>Valor em reais<input id="af-v" placeholder="Ex.: 45,90" required inputmode="decimal" value="${(+a.v).toFixed(2).replace('.', ',')}"></label>
    <label>Dia<input id="af-d" type="date" required min="${y}-01-01" max="${y}-12-31" value="${esc(a.date)}"></label>
    <label>Forma de pagamento<select id="af-p">${lista(PAGAMENTOS, a.pg || PAGAMENTOS[0])}</select></label>
    <label>Categoria<select id="af-c">${lista(CATEGORIAS, a.cat || 'Outros')}</select></label>
    <label>De quem<select id="af-w">${opcoes(pessoas(), a.who)}</select></label>
    <p class="acoes"><button class="go">Salvar</button><button type="button" data-a="delav" data-i="${esc(id)}">Apagar</button></p></form>`);
}

export function salvarAvulso(id) {
  const { id: _, ...antes } = avulsos.find(x => x.id === id) || {}, n = $('af-n').value.trim(), v = valor($('af-v').value), date = $('af-d').value;
  if (!antes.date) { fechar(); return aviso('Esse gasto já foi apagado.'); }
  if (!n || !v) return aviso('Informe o que foi e o valor.');
  if (!date) return aviso('Escolha o dia.');
  salvar('avulsos', id, { ...antes, n, v, date, pg: $('af-p').value, cat: $('af-c').value, who: $('af-w').value });
  fechar();
  aviso('Salvo');
}
