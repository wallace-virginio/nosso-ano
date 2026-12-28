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
| `js/conteudo.js` | Roteiros que detalham os hábitos e catálogo de sugestões; só conteúdo genérico |
| `js/telas.js` | HTML dos cartões: `dia`, `mes`, `ano`, `gastos` |
| `js/calendario.js` | Modo agenda: grade do mês e linha do tempo do dia. O modo fica em `ui.modo` e no aparelho |
| `js/ajustes.js` | Ajustes e formulários |
| `js/app.js` | Toques, formulários, diário e início |
| `js/util.js` | Datas, números e avisos |

Sem chave salva no aparelho, o app mostra só a apresentação (`#home`) e, por ela, a entrada (`#login`). A apresentação não pode ter nomes nem valores.

Os botões usam `data-a="nome"`, que chama `ACOES.nome` em `app.js`. Os formulários usam `data-f` ou `id`, em `FORMS`.

## Dados

Cada arquivo é um objeto `{ id: registro }`, exceto `config.json`, que também guarda `roteiro` (foco de cada mês do casal) e `areas` (sugestões de cada pessoa).

- `metas`: `owner`, `title`, `how`, `freq` (dia, mes, ano), `days` (0 domingo a 6 sábado), `input` (check, contar, valor, notas), `target`, `unit`, `from`, `to`, `start`, `hora`, `passos` (lista) e `guia` (nt, jejum, devocional, economia, estudo), que liga o hábito a um roteiro de `conteudo.js`
- `registros`: id `<meta>_<AAAA-MM-DD>`; metas do mês usam o dia 01. Metas do ano e notas usam id aleatório
- `diario`: id `<pessoa>_<AAAA-MM-DD>`
- `meses`: id `AAAA-MM`, com `entradas` e `contas` (`n` nome, `v` valor, `on` conta no total)
- `tarefas`: o que eles adicionam: `owner`, `quando` (primeiro dia, ou `AAAA-MM` se for sem dia certo), `t` título, `det`, `hora`, `fim`, `rep` ('' uma vez, dia, semana, mes), `ate` (último dia), `dias` (da semana), `fora` (dias tirados), `ok`. As que se repetem marcam o feito em `registros`, com id `<tarefa>_<dia>`
- `preparo`: id `<pessoa>_<dia>` com `foco` (3 prioridades) e `ok`; id `lista_<pessoa>` com `itens`
- `agenda`: compromissos do Google, só leitura no app. Quem grava é `.github/workflows/agenda.yml` do repositório de dados, a partir dos endereços iCal secretos. No sentido contrário, `enviar.yml` manda `tarefas` e hábitos com horário para a Google Agenda de cada um
- `avulsos`: `n`, `v`, `who`, `cat`, `pg`, `date`

Para salvar, chame sempre `salvar(arquivo, id, registro)`; `null` apaga. Não grave o arquivo inteiro de outro jeito, porque isso pode apagar o que o outro celular fez.

## Testes

Ficam no repositório privado, porque usam os dados reais: `python3 ../nosso-ano-dados/testes/test_app.py` (precisa de Playwright). O teste simula a API do GitHub e não grava nada.

## Próximos passos

1. Enviar os gastos para a planilha do Google (GitHub Actions no repositório de dados, com conta de serviço do Google em um secret).
2. Notificações no iPhone (web push enviado por GitHub Actions; exige o app instalado na tela inicial e iOS 16.4 ou mais novo).
