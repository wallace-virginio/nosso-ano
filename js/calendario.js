// Modo agenda: o mês em grade e o dia em linha do tempo, como em um aplicativo de calendário.
import { esc, data, iso, hoje, minutos } from './util.js';
import { ui, pessoas, cor, mesAtual, doDia, faixa, feitaEm, feito } from './estado.js';

const HORA = 58, CABEM = 4; // altura de 1 hora em px; itens por dia na grade
const mais = '<button class="mais" data-a="novoem" aria-label="Adicionar">+</button>';
const feitoE = (e, d) => (e.tipo === 'tarefa' ? feitaEm(e.x, d) : e.tipo === 'meta' ? !!feito(e.x, d) : false);
const classe = (e, d) => `de-${cor(e.owner)}${e.tipo === 'google' ? ' google' : ''}${feitoE(e, d) ? ' feito' : ''}`;
const toque = (e, d) => `data-a="${e.tipo === 'google' ? 'gver' : e.tipo === 'tarefa' ? 'ted' : 'ed'}" data-i="${esc(e.x.id)}" data-d="${d}"`;

function mes() {
  const m = mesAtual(), y = +m.slice(0, 4), mo = +m.slice(5) - 1, dias = new Date(y, mo + 1, 0).getDate(), antes = new Date(y, mo, 1).getDay();
  let c = '<i></i>'.repeat(antes);
  for (let k = 1; k <= dias; k++) {
    const d = m + '-' + String(k).padStart(2, '0'), l = doDia(ui.quem, d), fds = [0, 6].includes((antes + k - 1) % 7), cabe = l.length > CABEM ? CABEM - 1 : CABEM;
    c += `<button class="dia${d === hoje() ? ' hj' : ''}${fds ? ' fds' : ''}" data-a="open" data-d="${d}" aria-label="Dia ${k}, ${l.length ? l.length + (l.length > 1 ? ' itens' : ' item') : 'livre'}"><em>${k}</em>${l.slice(0, cabe).map(e => `<span class="${classe(e, d)}"><b>${esc(e.t)}</b>${l.length < 3 && e.hora ? `<small>${esc(e.hora)}</small>` : ''}</span>`).join('')}${l.length > cabe ? `<small class="resto">+${l.length - cabe}</small>` : ''}</button>`;
  }
  c += '<i></i>'.repeat((7 - (antes + dias) % 7) % 7);
  const legenda = ui.quem === 'casal' ? `<p class="legenda">${Object.entries(pessoas()).map(([k, n]) => `<span><i class="de-${cor(k)}"></i>${esc(n)}</span>`).join('')}</p>` : '';
  return `<section class="agenda"><div class="sem">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}</div><div class="grade">${c}</div>${legenda}</section>${mais}`;
}

/** Divide em colunas o que acontece ao mesmo tempo. */
function colunas(l) {
  const saida = []; let grupo = [], fim = -1;
  const fechar = () => { const n = Math.max(0, ...grupo.map(g => g.col)) + 1; grupo.forEach(g => saida.push({ ...g, n })); grupo = []; };
  for (const e of l) {
    const [a, b] = faixa(e);
    if (a >= fim) fechar();
    let col = 0; while (grupo.some(g => g.col === col && g.b > a)) col++;
    grupo.push({ e, a, b, col }); fim = Math.max(fim, b);
  }
  fechar();
  return saida;
}

function dia() {
  const d = ui.dia, l = doDia(ui.quem, d), todo = l.filter(e => !e.hora), agora = new Date();
  const horas = Array.from({ length: 24 }, (_, h) => { const t = String(h).padStart(2, '0') + ':00'; return `<button class="h" data-a="novoem" data-h="${t}" aria-label="Adicionar às ${t}"><small>${t}</small></button>`; }).join('');
  const blocos = colunas(l.filter(e => e.hora)).map(({ e, a, b, col, n }) => `<button class="bloco ${classe(e, d)}" ${toque(e, d)} style="top:${a / 60 * HORA}px;height:${Math.max(26, (b - a) / 60 * HORA - 2)}px;left:${col / n * 100}%;width:calc(${100 / n}% - 3px)"><b>${esc(e.t)}</b>${b - a >= 45 ? `<small>${esc(e.hora)}${e.fim ? ' às ' + esc(e.fim) : ''}</small>` : ''}</button>`).join('');
  return `<section class="agenda">${todo.length ? `<div class="todo"><small>Dia todo</small><div>${todo.map(e => `<button class="${classe(e, d)}" ${toque(e, d)}><b>${esc(e.t)}</b></button>`).join('')}</div></div>` : ''}<div class="linha" style="--hora:${HORA}px">${horas}<div class="blocos">${blocos}</div>${d === hoje() ? `<i class="agora" style="top:${(agora.getHours() * 60 + agora.getMinutes()) / 60 * HORA}px"></i>` : ''}</div></section>${mais}`;
}

export const CALENDARIO = { dia, mes };

/** Onde a tela abre. Mês: na semana de hoje. Dia: uma hora antes do primeiro compromisso, ou de agora se for hoje. */
export function rolagem(feed) {
  if (ui.tela === 'mes') { const h = feed.querySelector('.dia.hj'); return h ? h.offsetTop - feed.offsetTop - 40 : 0; }
  const l = doDia(ui.quem, ui.dia).filter(e => e.hora), primeiro = l.length ? minutos(l[0].hora) : 480;
  const m = ui.dia === hoje() ? new Date().getHours() * 60 : primeiro;
  return Math.max(0, (m - 60) / 60 * HORA);
}

/** Dia sugerido ao tocar em +: o aberto; no mês, hoje ou o dia 1. */
export const diaNovo = () => (ui.tela === 'dia' ? ui.dia : hoje().startsWith(mesAtual()) ? hoje() : iso(data(mesAtual() + '-01')));
