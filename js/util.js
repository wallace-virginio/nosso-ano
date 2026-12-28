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

let espera;
export function aviso(texto) {
  const t = $('toast');
  t.textContent = texto;
  t.hidden = false;
  clearTimeout(espera);
  espera = setTimeout(() => (t.hidden = true), 3500);
}
