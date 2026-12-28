# Guia do projeto

App "Nosso ano": metas, diário e gastos de um casal, usado em iPhones que podem ter iOS antigo.

## Regras

- Sem build e sem dependências: módulos ES servidos como estão.
- Nada pessoal neste repositório: nomes, valores, ids de planilha e chaves ficam no repositório privado `nosso-ano-dados`.
- Compatível com iOS 15.4 ou mais novo. Não use `light-dark()`, `color-mix()` nem recursos recentes sem alternativa.
- Todo texto vindo dos dados passa por `esc()` antes de entrar no HTML.
- Textos da interface em português do Brasil, curtos.
- Ao criar ou renomear um arquivo, atualize a lista em `sw.js` e aumente o número de `CACHE`.

## Mapa

| Arquivo | Papel |
|---|---|
| `js/github.js` | Lê e grava os JSON pela API do GitHub, com fila offline e nova tentativa em conflito |
| `js/estado.js` | Dados carregados, tela atual e cálculos |
| `js/telas.js` | HTML dos cartões: `dia`, `mes`, `ano`, `gastos` |
| `js/ajustes.js` | Ajustes e formulários |
| `js/app.js` | Toques, formulários, diário e início |
| `js/util.js` | Datas, números e avisos |

Sem chave salva no aparelho, o app mostra só a apresentação (`#home`) e, por ela, a entrada (`#login`). A apresentação não pode ter nomes nem valores.

Os botões usam `data-a="nome"`, que chama `ACOES.nome` em `app.js`. Os formulários usam `data-f` ou `id`, em `FORMS`.

## Dados

Cada arquivo é um objeto `{ id: registro }`, exceto `config.json`.

- `metas`: `owner`, `title`, `how`, `freq` (dia, mes, ano), `days` (0 domingo a 6 sábado), `input` (check, contar, valor, notas), `target`, `unit`, `from`, `to`, `start`
- `registros`: id `<meta>_<AAAA-MM-DD>`; metas do mês usam o dia 01. Metas do ano e notas usam id aleatório
- `diario`: id `<pessoa>_<AAAA-MM-DD>`
- `meses`: id `AAAA-MM`, com `entradas` e `contas` (`n` nome, `v` valor, `on` conta no total)
- `avulsos`: `n`, `v`, `who`, `cat`, `pg`, `date`

Para salvar, chame sempre `salvar(arquivo, id, registro)`; `null` apaga. Não grave o arquivo inteiro de outro jeito, porque isso pode apagar o que o outro celular fez.

## Testes

Ficam no repositório privado, porque usam os dados reais: `python3 ../nosso-ano-dados/testes/test_app.py` (precisa de Playwright). O teste simula a API do GitHub e não grava nada.

## Próximos passos

1. Enviar os gastos para a planilha do Google (GitHub Actions no repositório de dados, com conta de serviço do Google em um secret).
2. Notificações no iPhone (web push enviado por GitHub Actions; exige o app instalado na tela inicial e iOS 16.4 ou mais novo).
