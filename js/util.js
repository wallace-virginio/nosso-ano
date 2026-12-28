// Funções pequenas usadas em todo o app.
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
export const SEM = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

// Datas sempre no horário do aparelho, no formato AAAA-MM-DD.
export const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const data = s => new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10));
export const hoje = () => iso(new Date());

export const num = n => (+n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const brl = n => 'R$ ' + Math.abs(+n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const soma = (lista, f) => lista.reduce((t, x) => t + (+f(x) || 0), 0);

// "1.250,50", "1250.50" e "1.200" viram número.
export function valor(texto) {
  let s = String(texto).replace(/[^\d.,]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return +s || 0;
}

/**
 * Separa o horário escrito junto com o nome.
 * "Trabalho 08:00 até às 17:00" vira { t: 'Trabalho', hora: '08:00', fim: '17:00' }.
 */
export function lerHorario(texto) {
  const H = '([01]?\\d|2[0-3])(?::([0-5]\\d)|\\s?h\\s?([0-5]\\d)?)', f = (h, a, b) => h.padStart(2, '0') + ':' + (a || b || '00');
  const m = texto.match(new RegExp('(?:^|\\s)(?:(?:das|de|às|as|a partir das)\\s+)?' + H + '(?:\\s*(?:até|ate|às|as|a|-|–)(?:\\s+(?:às|as|a))?\\s*' + H + ')?(?![\\d:])', 'i'));
  if (!m) return { t: texto.trim(), hora: '', fim: '' };
  const t = (texto.slice(0, m.index) + ' ' + texto.slice(m.index + m[0].length)).replace(/\s+/g, ' ').replace(/^[\s,:-]+|[\s,:-]+$/g, '');
  return { t: t || texto.trim(), hora: f(m[1], m[2], m[3]), fim: m[4] ? f(m[4], m[5], m[6]) : '' };
}
export const minutos = h => +h.slice(0, 2) * 60 + +h.slice(3, 5);
export const relogio = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

let espera;
export function aviso(texto) {
  const t = $('toast');
  t.textContent = texto;
  t.hidden = false;
  clearTimeout(espera);
  espera = setTimeout(() => (t.hidden = true), 3500);
}
