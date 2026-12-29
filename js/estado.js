// O que está na tela, os dados carregados e as contas feitas com eles.
import * as gh from './github.js';
import { data, hoje, iso, soma, num, MES, minutos, relogio } from './util.js';
import { guia, PREPARO } from './conteudo.js';

export const ui = { quem: 'casal', tela: 'dia', dia: hoje(), rascunho: null, pop: '', esperando: false, modo: 'leitura' };
try { ui.quem = localStorage.getItem('nosso-ano:quem') || 'casal'; ui.modo = localStorage.getItem('nosso-ano:modo') === 'agenda' ? 'agenda' : 'leitura'; } catch { /* sem armazenamento */ }

export let metas = [], registros = {}, diario = {}, meses = {}, avulsos = [], tarefas = [], agenda = [], preparo = {}, config = {};
const lista = o => Object.entries(o).map(([id, d]) => ({ ...d, id }));

export function carregar() {
  config = gh.ver('config'); metas = lista(gh.ver('metas')); registros = gh.ver('registros');
  diario = gh.ver('diario'); meses = gh.ver('meses'); avulsos = lista(gh.ver('avulsos')); tarefas = lista(gh.ver('tarefas')); agenda = lista(gh.ver('agenda')); preparo = gh.ver('preparo');
  if (!pessoas()[ui.quem]) ui.quem = 'casal';
}

export const inicio = () => config.inicio || '2027-01-01';
export const pessoas = () => ({ ...(config.pessoas || {}), casal: 'Casal' });
export const cor = q => (q === 'casal' ? 'casal' : 'pessoa' + (Object.keys(config.pessoas || {}).indexOf(q) + 1));

export const ano = () => Math.max(+inicio().slice(0, 4), +ui.dia.slice(0, 4));
export const mesAtual = () => ui.dia.slice(0, 7);
export const mesGastos = () => (ui.dia < inicio() ? inicio() : ui.dia).slice(0, 7);

export const metaPorId = id => metas.find(m => m.id === id);
export const minhas = () => metas.filter(m => m.owner === ui.quem).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
export const previsto = (m, d) => m.freq === 'dia' && d >= (m.from || '') && (!m.to || d <= m.to) && (!m.days?.length || m.days.includes(data(d).getDay()));
export const feito = (m, d) => registros[m.id + '_' + d]?.value || 0;

const doAno = m => Object.entries(registros).filter(([, r]) => r.item === m.id && String(r.date).startsWith(ano())).map(([id, r]) => ({ ...r, id }));
export const total = m => (m.start && ano() === +inicio().slice(0, 4) ? m.start : 0) + soma(doAno(m).filter(r => !r.kind), r => r.value);
export const ultimo = m => doAno(m).filter(r => !r.kind).sort((a, b) => (b.at || 0) - (a.at || 0))[0];

/** Diz se uma tarefa acontece no dia. rep: '' (uma vez), 'dia', 'semana' (com dias) ou 'mes'. */
export function ocorre(t, d) {
  if (t.quando.length === 7 || d < t.quando || t.fora?.includes(d)) return false;
  if (!t.rep) return d === t.quando;
  if (t.ate && d > t.ate) return false;
  if (t.rep === 'semana') return !!t.dias?.includes(data(d).getDay());
  if (t.rep === 'mes') return d.slice(8) === t.quando.slice(8);
  return true;
}
/** Tarefas de alguém em um dia (AAAA-MM-DD), ou sem dia certo em um mês (AAAA-MM). */
export const tarefasDe = (quem, quando) => tarefas.filter(t => t.owner === quem && (quando.length === 7 ? t.quando === quando : ocorre(t, quando)))
  .sort((a, b) => (a.hora || '99') < (b.hora || '99') ? -1 : (a.hora || '99') > (b.hora || '99') ? 1 : (a.at || 0) - (b.at || 0));
// As que se repetem guardam um registro por dia; as de uma vez guardam na própria tarefa.
export const feitaEm = (t, d) => (t.rep ? !!registros[t.id + '_' + d] : !!t.ok);

/** Tudo que tem horário no dia, em ordem: Google, tarefas e hábitos. Cada um vê também o que é do casal. */
export function horarios(quem, d) {
  const donos = quem === 'casal' ? Object.keys(pessoas()) : [quem, 'casal'], l = [];
  for (const a of agenda) if (a.quando === d && donos.includes(a.owner)) l.push({ tipo: 'google', hora: a.hora, fim: a.fim, t: a.t, owner: a.owner, x: a });
  for (const o of donos) for (const t of tarefasDe(o, d)) if (t.hora) l.push({ tipo: 'tarefa', hora: t.hora, fim: t.fim, t: t.t, owner: o, x: t });
  for (const m of metas) if (m.hora && donos.includes(m.owner) && previsto(m, d)) l.push({ tipo: 'meta', hora: m.hora, fim: m.fim, t: m.title, owner: m.owner, x: m });
  return l.sort((a, b) => (a.hora || '00') < (b.hora || '00') ? -1 : (a.hora || '00') > (b.hora || '00') ? 1 : 0);
}
/** Tudo do dia para o modo agenda, também o que não tem horário. */
export const doDia = (quem, d) => [...(quem === 'casal' ? Object.keys(pessoas()) : [quem, 'casal']).flatMap(o => tarefasDe(o, d).filter(t => !t.hora).map(t => ({ tipo: 'tarefa', hora: '', fim: '', t: t.t, owner: o, x: t }))), ...horarios(quem, d)];
export const faixa = e => { const a = minutos(e.hora), b = e.fim ? minutos(e.fim) : a + 60; return [a, b <= a ? 1440 : b]; };
/** Espaços livres de pelo menos 1 hora, entre 6h e 22h30. */
export function livres(quem, d) {
  let p = 360; const l = [];
  for (const [a, b] of horarios(quem, d).filter(e => e.hora).map(faixa).sort((x, y) => x[0] - y[0])) { if (a - p >= 60) l.push([p, Math.min(a, 1350)]); p = Math.max(p, b); }
  if (1350 - p >= 60) l.push([p, 1350]);
  return l.map(([a, b]) => relogio(a) + ' às ' + relogio(b));
}
/** O que já está marcado no mesmo horário. */
export const choque = (quem, d, nova, id) => horarios(quem, d).filter(e => e.hora && e.x.id !== id).find(e => { const [a, b] = faixa(e), [c, f] = faixa(nova); return a < f && c < b; });

export const itensPreparo = quem => preparo['lista_' + quem]?.itens || PREPARO[quem === 'casal' ? 'casal' : 'pessoa'];

/** Compromissos da agenda do Google em um dia ou mês. O casal vê os dois. */
export const agendaDe = (quem, quando) => agenda.filter(a => (quem === 'casal' || a.owner === quem) && a.quando.startsWith(quando))
  .sort((a, b) => (a.quando + (a.hora || '')) < (b.quando + (b.hora || '')) ? -1 : 1);

/** Resumo e passos de um hábito no dia. Passos escritos por vocês valem mais que os do roteiro. */
export function detalhe(m, dia) {
  const antes = (m.start || 0) + soma(Object.values(registros).filter(r => r.item === m.id && !r.kind && r.date < dia && String(r.date).startsWith(dia.slice(0, 4))), r => r.value);
  const g = guia(m, dia, antes);
  return { resumo: g.resumo, passos: m.passos?.length ? m.passos : g.passos };
}

export function notas(m) {
  const g = doAno(m).filter(r => r.kind === 'nota');
  return { g, media: g.length ? soma(g, r => r.value) / g.length : null, sem: [1, 2].map(n => doAno(m).some(r => r.kind === 'sem' + n)) };
}
export function progresso(m) {
  if (m.input === 'notas') { const x = notas(m), s = x.sem.filter(Boolean).length; return s === 2 && x.media < m.avg ? 0.99 : s / 2; }
  return m.target ? Math.min(1, total(m) / m.target) : 0;
}
export const mostrar = (m, v) => (m.input === 'valor' ? 'R$ ' + num(v) : num(v));

/** Contas de um mês (AAAA-MM). A sobra desconta contas marcadas, avulsos e reserva. */
export function contasDoMes(k) {
  const m = meses[k], contas = m?.contas || [], av = avulsos.filter(a => String(a.date).startsWith(k));
  const entradas = soma(m?.entradas || [], x => x.v), dentro = soma(contas.filter(c => c.on), c => c.v), fora = soma(contas.filter(c => !c.on), c => c.v);
  const gastos = soma(av, a => a.v), reserva = +registros[config.metaReserva + '_' + k + '-01']?.value || 0;
  return { m, contas, av, entradas, dentro, fora, gastos, reserva, sobra: Math.round((entradas - dentro - gastos - reserva) * 100) / 100 };
}

export function titulo() {
  const d = data(ui.dia), S = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  if (ui.tela === 'dia') return (ui.dia === hoje() ? 'Hoje, ' : S[d.getDay()] + ', ') + d.getDate() + ' de ' + MES[d.getMonth()];
  if (ui.tela === 'mes') return MES[d.getMonth()] + ' de ' + d.getFullYear();
  if (ui.tela === 'gastos') return 'Despesas de ' + MES[+mesGastos().slice(5) - 1];
  return String(ano());
}
export function andar(n) {
  if (ui.tela === 'gastos') {
    const m = data(mesGastos() + '-01');
    m.setMonth(m.getMonth() + n);
    // Só anda para meses que têm contas cadastradas.
    if (!meses[iso(m).slice(0, 7)]) return false;
    ui.dia = iso(m);
    return true;
  }
  const d = data(ui.dia);
  if (ui.tela === 'dia') d.setDate(d.getDate() + n);
  else if (ui.tela === 'ano') d.setFullYear(ano() + n);
  else { d.setDate(1); d.setMonth(d.getMonth() + n); }
  ui.dia = iso(d);
  if (ui.tela === 'ano' && ui.dia < inicio()) ui.dia = inicio();
  return true;
}
