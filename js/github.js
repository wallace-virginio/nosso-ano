// Guarda os dados em arquivos JSON de um repositório privado, pela API do GitHub.
// Cada mudança vira uma operação pequena (arquivo, id, registro). Antes de gravar,
// o app lê a versão mais nova do arquivo e aplica só as operações pendentes,
// então dois celulares podem usar ao mesmo tempo sem apagar o que o outro fez.

export const ARQUIVOS = ['config', 'metas', 'registros', 'diario', 'meses', 'avulsos', 'tarefas', 'agenda', 'preparo'];
const API = 'https://api.github.com';
const CHAVE_ACESSO = 'nosso-ano:acesso', CHAVE_COPIA = 'nosso-ano:copia', CHAVE_FILA = 'nosso-ano:fila';

const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
const gravar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem espaço ou bloqueado */ } };

const paraTexto = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
const paraB64 = texto => { let s = ''; for (const b of new TextEncoder().encode(texto)) s += String.fromCharCode(b); return btoa(s); };

let acesso = ler(CHAVE_ACESSO, null);
let base = ler(CHAVE_COPIA, {});     // última versão confirmada de cada arquivo
let fila = ler(CHAVE_FILA, []);      // o que ainda não foi enviado
let seq = fila.reduce((m, o) => Math.max(m, o.n), 0);
let etags = {}, gravando = false, relogio = 0, falhas = 0, aoMudar = () => {}, aoSair = () => {};
export let estado = 'parado';        // parado | enviando | offline

const caminho = f => `/repos/${acesso.dono}/${acesso.repo}/contents/${f}.json`;

async function pedir(url, opcoes = {}) {
  const r = await fetch(API + url, {
    cache: 'no-store', ...opcoes,
    headers: { Authorization: 'Bearer ' + acesso.chave, Accept: 'application/vnd.github+json', ...opcoes.headers }
  });
  if (r.status === 401) { sair(); aoSair('A chave venceu ou foi apagada. Crie outra e entre de novo.'); throw Object.assign(new Error('401'), { status: 401 }); }
  return r;
}

async function baixar(f, comEtag) {
  const r = await pedir(caminho(f), comEtag && etags[f] ? { headers: { 'If-None-Match': etags[f] } } : {});
  if (r.status === 304) return null;
  if (r.status === 404) return { dados: {}, sha: undefined };
  if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
  const j = await r.json();
  let texto;
  if (j.encoding === 'base64') texto = paraTexto(j.content);
  else texto = await (await pedir(caminho(f), { headers: { Accept: 'application/vnd.github.raw+json' } })).text(); // acima de 1 MB
  return { dados: JSON.parse(texto || '{}'), sha: j.sha, etag: r.headers.get('etag') };
}

const aplicar = (dados, ops) => { const d = { ...dados }; for (const o of ops) o.doc === null ? delete d[o.id] : (d[o.id] = o.doc); return d; };

/** Estado atual de um arquivo, já com o que falta enviar. */
export const ver = f => aplicar(base[f] || {}, fila.filter(o => o.f === f));
export const pendentes = () => fila.length;
export const conectado = () => !!acesso;
export const temCopia = () => !!base.metas;

export function iniciar(mudou, saiu) {
  aoMudar = mudou; aoSair = saiu;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); else enviar(); });
  addEventListener('online', atualizar);
  setInterval(() => { if (!document.hidden) atualizar(); }, 30000);
}

export async function entrar(dono, repo, chave) {
  acesso = { dono, repo, chave };
  try {
    const r = await fetch(`${API}/repos/${dono}/${repo}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + chave } });
    if (r.status === 401) throw new Error('Chave inválida. Confira se copiou inteira.');
    if (r.status === 404 || r.status === 403) throw new Error('A chave não tem acesso a esse repositório.');
    if (!r.ok) throw new Error('O GitHub respondeu com erro ' + r.status + '.');
    const j = await r.json();
    if (!j.private) throw new Error('Esse repositório é público. Deixe-o privado antes de entrar.');
  } catch (e) { acesso = null; throw e instanceof TypeError ? new Error('Sem conexão com o GitHub.') : e; }
  gravar(CHAVE_ACESSO, acesso);
  await atualizar();
}

export function sair() {
  acesso = null; base = {}; fila = []; etags = {};
  gravar(CHAVE_ACESSO, null); gravar(CHAVE_COPIA, null); gravar(CHAVE_FILA, null);
}

/** Busca o que mudou no outro celular e tenta enviar o que estiver parado. */
export async function atualizar() {
  if (!acesso || gravando) return;
  try {
    const novos = await Promise.all(ARQUIVOS.map(async f => [f, await baixar(f, true)]));
    if (!acesso || gravando) return;
    let mudou = false;
    for (const [f, r] of novos) if (r) { base[f] = r.dados; if (r.etag) etags[f] = r.etag; mudou = true; }
    if (mudou) gravar(CHAVE_COPIA, base);
    estado = 'parado'; falhas = 0;
    aoMudar();
    if (fila.length) enviar();
  } catch (e) { if (e.status !== 401) { estado = 'offline'; aoMudar(); } }
}

/** Salva um registro (ou apaga, com doc nulo). Aparece na hora e segue para o GitHub. */
export function salvar(f, id, doc) {
  fila = fila.filter(o => !(o.f === f && o.id === id && !o.indo));
  fila.push({ n: ++seq, f, id, doc });
  gravar(CHAVE_FILA, fila);
  aoMudar();
  clearTimeout(relogio);
  relogio = setTimeout(enviar, 1500);
}

export async function enviar() {
  if (!acesso || gravando || !fila.length) return;
  gravando = true; estado = 'enviando'; clearTimeout(relogio); aoMudar();
  let ok = true;
  try {
    // Um arquivo por vez: gravações simultâneas no mesmo ramo dão conflito.
    for (const f of [...new Set(fila.map(o => o.f))]) await enviarArquivo(f);
    falhas = 0;
  } catch (e) { ok = false; falhas++; }
  fila.forEach(o => delete o.indo);
  gravar(CHAVE_FILA, fila); gravar(CHAVE_COPIA, base);
  gravando = false; estado = ok ? 'parado' : 'offline';
  aoMudar();
  if (fila.length && acesso) relogio = setTimeout(enviar, ok ? 1500 : Math.min(60000, 5000 * 2 ** falhas));
}

async function enviarArquivo(f) {
  for (let t = 0; t < 6; t++) {
    const atual = await baixar(f);
    const ops = fila.filter(o => o.f === f);
    ops.forEach(o => (o.indo = true));
    const dados = aplicar(atual.dados, ops);
    const r = await pedir(caminho(f), {
      method: 'PUT',
      body: JSON.stringify({ message: 'Atualiza ' + f, content: paraB64(JSON.stringify(dados, null, 1) + '\n'), sha: atual.sha })
    });
    if (r.ok) {
      const feitas = new Set(ops.map(o => o.n));
      base[f] = dados; delete etags[f];
      fila = fila.filter(o => !feitas.has(o.n));
      return;
    }
    if (r.status !== 409 && r.status !== 422) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
    await new Promise(ok => setTimeout(ok, 400 * (t + 1) + Math.random() * 400)); // o outro celular gravou antes
  }
  throw new Error('conflito');
}
