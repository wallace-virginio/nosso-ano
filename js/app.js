// Liga tudo: desenha a tela, trata toques e formulários e inicia a sincronização.
import { $, esc, uid, hoje, valor, num, brl, aviso, lerHorario } from './util.js';
import * as gh from './github.js';
import { ui, carregar, registros, diario, meses, tarefas, preparo, pessoas, cor, inicio, ano, mesGastos, metaPorId, agenda, feito, ultimo, titulo, andar } from './estado.js';
import { TELAS, ic } from './telas.js';
import { CALENDARIO, rolagem, diaNovo } from './calendario.js';
import { SUGESTOES } from './conteudo.js';
import { abrir, ajustes, formTarefa, salvarTarefa, mostrarCampos, formPreparo, sugestoes, formMeta, salvarMeta, formMetaAno, salvarMetaAno, camposMeta, voltarMeta, formConta, salvarConta, formAvulso, salvarAvulso, fechar } from './ajustes.js';

const ABAS = {
  dia: ['Dia', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4'],
  mes: ['Mês', 'M4 4h16v16H4zM4 9h16M4 14.5h16M9.3 9v11M14.6 9v11'],
  ano: ['Ano', 'M5 21V4M5 5h13l-3 4 3 4H5'],
  gastos: ['Despesas', 'M4 7h16v12H4zM4 7l11-3v3M15 13h1.5'],
  ajustes: ['Ajustes', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4']
};

function desenhar(manter = true) {
  const g = ui.tela === 'gastos', comModo = /^(dia|mes)$/.test(ui.tela), ag = comModo && ui.modo === 'agenda';
  document.body.className = g ? 'gastos' : cor(ui.quem);
  $('who').hidden = g;
  $('who').innerHTML = Object.entries(pessoas()).map(([k, n]) => `<button data-a="who" data-w="${esc(k)}" aria-pressed="${ui.quem === k}">${esc(n)}</button>`).join('');
  $('tabs').innerHTML = Object.entries(ABAS).map(([k, [n, p]]) => `<button data-a="tab" data-v="${k}" aria-pressed="${ui.tela === k}">${ic(p)}${n}</button>`).join('');
  $('modo').hidden = !comModo;
  $('modo').innerHTML = [['leitura', 'Leitura'], ['agenda', 'Agenda']].map(([k, n]) => `<button data-a="modo" data-v="${k}" aria-pressed="${ui.modo === k}">${n}</button>`).join('');
  $('lbl').textContent = titulo();
  // Não redesenha enquanto alguém digita: espera sair do campo.
  const f = $('feed'), a = document.activeElement;
  if (manter && f.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { ui.esperando = true; return; }
  const y = f.scrollTop, rolam = () => f.querySelectorAll('.card, .card .grow'), ys = manter ? [...rolam()].map(e => e.scrollTop) : [];
  ui.esperando = false;
  f.innerHTML = gh.temCopia() ? (ag ? CALENDARIO : TELAS)[ui.tela]()
    : `<section class="card"><div class="mid"><h2>${gh.estado === 'offline' ? 'Sem conexão com o GitHub' : 'Abrindo...'}</h2></div></section>`;
  f.classList.toggle('livre', ag);
  f.scrollTop = manter ? y : ag ? rolagem(f) : 0;
  if (ys.length) rolam().forEach((e, n) => { if (ys[n]) e.scrollTop = ys[n]; });
  ui.pop = '';
}

// Diário: salva 1,5 s depois da última letra, ao sair do campo e ao fechar o app.
let relogio;
function guardarNota() {
  clearTimeout(relogio);
  const r = ui.rascunho;
  if (!r) return;
  ui.rascunho = null;
  if (r.t !== (diario[r.k]?.text || '')) gh.salvar('diario', r.k, r.t.trim() ? { owner: r.w, date: r.d, text: r.t } : null);
}

const marcar = (m, dia, v) => gh.salvar('registros', m.id + '_' + dia, v ? { item: m.id, owner: m.owner, date: dia, value: v } : null);
const dataNoAno = () => (hoje().startsWith(ano()) ? hoje() : ui.dia.startsWith(ano()) ? ui.dia : inicio());
function confirmar(el, texto) { if (el.dataset.ok) return true; el.dataset.ok = 1; el.textContent = texto; return false; }

// Nas despesas, trocar de mês mantém a tela aberta e o que já foi digitado.
function mudarPeriodo(n) {
  guardarNota();
  if (ui.tela !== 'gastos') { andar(n); return desenhar(false); }
  if (!gh.temCopia()) return;
  if (!andar(n)) return aviso('Não há contas cadastradas nesse mês.');
  const f = $('feed'), y = f.scrollTop, campos = [...f.querySelectorAll('.avf input, .avf select')].map(c => [c.id, c.value]);
  document.activeElement?.blur();
  desenhar(false);
  for (const [id, v] of campos) if ($(id)) $(id).value = v;
  f.scrollTop = y;
}

const ACOES = {
  who(b) { guardarNota(); ui.quem = b.w; try { localStorage.setItem('nosso-ano:quem', b.w); } catch { /* segue sem lembrar */ } desenhar(false); },
  modo(b) { guardarNota(); ui.modo = b.v; try { localStorage.setItem('nosso-ano:modo', b.v); } catch { /* segue sem lembrar */ } desenhar(false); },
  novoem(b) { const d = diaNovo(); formTarefa({ t: '', owner: ui.quem, quando: d, hora: b.h || '', fim: '' }, d); $('tf-t').focus(); },
  gver(b) {
    const a = agenda.find(x => x.id === b.i);
    abrir(a.t, `<p>${a.quando.split('-').reverse().join('/')}, ${a.hora ? esc(a.hora) + (a.fim ? ' às ' + esc(a.fim) : '') : 'dia todo'}</p>${a.local ? `<p style="margin-top:10px">${esc(a.local)}</p>` : ''}<p style="margin-top:10px">De ${esc(pessoas()[a.owner])}</p><p class="dica">Veio da Google Agenda. Para mudar ou apagar, use a Google Agenda.</p>`);
  },
  tab(b) { guardarNota(); if (b.v === 'ajustes') return ajustes(); ui.tela = b.v; desenhar(false); },
  prev() { mudarPeriodo(-1); },
  next() { mudarPeriodo(1); },
  start() { ui.dia = inicio(); desenhar(false); },
  open(b) { ui.tela = 'dia'; ui.dia = b.d; desenhar(false); if (b.n) $('feed').scrollTop = $('feed').scrollHeight; },
  tog(b) { const m = metaPorId(b.i), v = feito(m, b.d); if (m.input === 'valor' && !v) return aviso('Digite o valor na tela desta meta.'); ui.pop = m.id; marcar(m, b.d, v ? 0 : 1); },
  zerar(b) { marcar(metaPorId(b.i), b.d, 0); },
  ir(b) { const c = $('c-' + b.i); if (c) $('feed').scrollTo({ top: c.offsetTop - $('feed').offsetTop, behavior: 'smooth' }); },
  tok(b) {
    const { id, ...t } = tarefas.find(x => x.id === b.i);
    if (!t.rep) return gh.salvar('tarefas', id, { ...t, ok: !t.ok });
    const k = id + '_' + b.d;
    gh.salvar('registros', k, registros[k] ? null : { item: id, owner: t.owner, date: b.d, value: 1 });
  },
  ted(b) { formTarefa(tarefas.find(x => x.id === b.i), b.d); },
  tdel(b, el) { if (confirmar(el, 'Toque de novo para apagar')) { gh.salvar('tarefas', b.i, null); fechar(); } },
  tfora(b) { const { id, ...t } = tarefas.find(x => x.id === b.i); gh.salvar('tarefas', id, { ...t, fora: [...(t.fora || []), b.d] }); fechar(); aviso('Tirado deste dia'); },
  sugestoes(b) { sugestoes(b.q); },
  sug(b) { const [t, det] = SUGESTOES[b.g][+b.n]; formTarefa({ t, det, owner: ui.quem, quando: b.q }, b.q); },
  pok(b) { const k = ui.quem + '_' + b.d, p = preparo[k] || {}; gh.salvar('preparo', k, { ...p, owner: ui.quem, date: b.d, ok: { ...p.ok, [b.t]: !p.ok?.[b.t] } }); },
  plista() { formPreparo(); },
  amanha() { guardarNota(); andar(1); desenhar(false); ACOES.irPara('preparar'); },
  irPara(id) { const c = $(id); if (c) $('feed').scrollTop = c.offsetTop - $('feed').offsetTop; },
  more(b) { const m = metaPorId(b.i); marcar(m, b.d, feito(m, b.d) + 1); },
  less(b) { const m = metaPorId(b.i), v = feito(m, b.d); if (v) marcar(m, b.d, v - 1); },
  add1(b) { const m = metaPorId(b.i); gh.salvar('registros', m.id + '_' + uid(), { item: m.id, owner: m.owner, date: dataNoAno(), value: 1, at: Date.now() }); aviso('Registrado'); },
  undo1(b) { const r = ultimo(metaPorId(b.i)); if (r) gh.salvar('registros', r.id, null); },
  sem(b) { const m = metaPorId(b.i), id = `${m.id}_${ano()}-sem${b.s}`; gh.salvar('registros', id, registros[id] ? null : { item: m.id, owner: m.owner, date: ano() + '-12-31', value: 1, kind: 'sem' + b.s }); },
  delg(b, el) { if (confirmar(el, 'Confirmar')) gh.salvar('registros', b.i, null); },
  conta(b) { const k = mesGastos(), m = meses[k]; gh.salvar('meses', k, { ...m, contas: m.contas.map((c, n) => (n === +b.n ? { ...c, on: !c.on } : c)) }); },
  omes(b) { ui.dia = b.d + '-01'; desenhar(false); },
  delav(b, el) { if (confirmar(el, 'Toque de novo para apagar')) { gh.salvar('avulsos', b.i, null); fechar(); aviso('Apagado'); } },
  eav(b) { formAvulso(b.i); },
  emoney(b) { formConta(b.t, b.n); },
  mdel(b, el) { if (confirmar(el, 'Toque de novo para apagar')) salvarConta(true); },
  entrar() { $('login').hidden = false; },
  voltar() { $('login').hidden = true; $('l-t').value = ''; $('lmsg').textContent = ''; },
  close() { fechar(); }, list() { ajustes(); }, new() { formMeta({}); }, ed(b) { formMeta(metaPorId(b.i)); },
  del(b, el) { if (confirmar(el, 'Toque de novo para apagar')) { gh.salvar('metas', b.i, null); voltarMeta(); } },
  chip(b, el) { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); },
  sair(b, el) { if (confirmar(el, gh.pendentes() ? 'Há mudanças não enviadas. Sair mesmo assim?' : 'Toque de novo para sair')) { gh.sair(); fechar(); pedirEntrada(); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACOES[b.dataset.a](b.dataset, b); });

const FORMS = {
  nova() { const c = $('nova-meta'), t = c.value.trim(); c.value = ''; c.blur(); formMetaAno(t); if (!t) $('ma-t').focus(); },
  maf: () => salvarMetaAno(),
  itf: f => salvarMeta(f.dataset.i),
  mf: () => salvarConta(false),
  af: f => salvarAvulso(f.dataset.i),
  en() {
    const n = $('en-n').value.trim(), v = valor($('en-v').value), k = mesGastos(), todos = $('en-q').value === '2';
    if (!n || !v) return aviso('Informe de onde veio e o valor.');
    $('en-n').value = $('en-v').value = ''; document.activeElement.blur();
    for (const z of Object.keys(meses).filter(z => z === k || (todos && z > k && z.slice(0, 4) === k.slice(0, 4)))) gh.salvar('meses', z, { ...meses[z], entradas: [...(meses[z].entradas || []), { n, v }] });
    aviso('Entrada somada: ' + brl(v));
  },
  tf: f => salvarTarefa(f.dataset.i),
  pf() {
    const itens = [...new Set($('pf-l').value.split('\n').map(x => x.trim()).filter(Boolean))].slice(0, 12);
    gh.salvar('preparo', 'lista_' + ui.quem, itens.length ? { owner: ui.quem, itens } : null); fechar(); aviso('Lista salva');
  },
  novo(f) {
    const c = f.querySelector('input'), h = lerHorario(c.value);
    c.value = ''; c.blur();
    formTarefa({ ...h, owner: ui.quem, quando: f.dataset.q }, f.dataset.q);
    if (!h.t) $('tf-t').focus();
  },
  money(f) { const v = valor(f.querySelector('input').value); document.activeElement.blur(); marcar(metaPorId(f.dataset.i), f.dataset.d, v); aviso(v ? 'Salvo: R$ ' + num(v) : 'Valor apagado'); },
  grade(f) {
    const n = $('gl').value.trim(), v = valor($('gv').value);
    if (!n || !$('gv').value || v > 10) return aviso('Informe a disciplina e uma nota de 0 a 10.');
    $('gl').value = $('gv').value = ''; document.activeElement.blur();
    const m = metaPorId(f.dataset.i);
    gh.salvar('registros', m.id + '_' + uid(), { item: m.id, owner: m.owner, date: dataNoAno(), value: v, label: n, kind: 'nota' });
  },
  av() {
    const n = $('av-n').value.trim(), v = valor($('av-v').value), k = mesGastos();
    if (!n || !v) return aviso('Informe o que foi e o valor.');
    const doc = { n, v, who: $('av-w').value, cat: $('av-c').value, pg: $('av-p').value, date: hoje().startsWith(k) ? hoje() : k + '-01' };
    $('av-n').value = $('av-v').value = ''; document.activeElement.blur();
    gh.salvar('avulsos', 'a-' + uid(), doc); aviso('Somado: ' + brl(v));
  },
  async lf() {
    const v = i => $(i).value.trim();
    $('lmsg').textContent = 'Conferindo...';
    try { await gh.entrar(v('l-o'), v('l-r'), v('l-t')); $('l-t').value = ''; $('login').hidden = $('home').hidden = true; $('lmsg').textContent = ''; }
    catch (e) { $('lmsg').textContent = e.message; }
  }
};
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; (FORMS[f.dataset.f] || FORMS[f.id])(f); });

// Instalado na tela inicial, o iPhone informa uma altura menor que a tela; o CSS corrige com esta classe.
if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) document.documentElement.classList.add('instalado');

const feed = $('feed');
document.addEventListener('change', e => {
  if (e.target.id === 'tf-r') return mostrarCampos();
  if (e.target.id === 'ma-q') return camposMeta();
  const { foco, d } = e.target.dataset;
  if (foco === undefined) return;
  const k = ui.quem + '_' + d, p = preparo[k] || {}, l = [0, 1, 2].map(n => (n === +foco ? e.target.value.trim() : p.foco?.[n] || ''));
  gh.salvar('preparo', k, { ...p, owner: ui.quem, date: d, foco: l });
});
feed.addEventListener('input', e => {
  if (e.target.id !== 'note') return;
  const { w, d } = e.target.dataset;
  ui.rascunho = { k: w + '_' + d, w, d, t: e.target.value };
  clearTimeout(relogio); relogio = setTimeout(guardarNota, 1500);
});
feed.addEventListener('focusout', () => { guardarNota(); setTimeout(() => ui.esperando && desenhar(), 60); });
addEventListener('pagehide', guardarNota);
document.addEventListener('visibilitychange', () => document.hidden && guardarNota());

// Deslizar para os lados troca o dia, o mês ou o ano.
let x0 = 0, y0 = 0;
feed.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
feed.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dx) > 80 && Math.abs(dx) > 2 * Math.abs(dy) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) ACOES[dx < 0 ? 'next' : 'prev']();
}, { passive: true });

function pedirEntrada(motivo = '') {
  carregar(); desenhar(false);
  const dono = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '';
  if (!$('l-o').value) $('l-o').value = dono;
  $('lmsg').textContent = motivo;
  $('home').hidden = false;
  $('login').hidden = !motivo; // com motivo (chave vencida), vai direto para a entrada
}

gh.iniciar(() => { carregar(); desenhar(); }, pedirEntrada);
if (gh.conectado()) { carregar(); desenhar(false); gh.atualizar(); } else pedirEntrada();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
