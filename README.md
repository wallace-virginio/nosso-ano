# Nosso ano

App de celular para metas, diário e gastos de um casal. HTML, CSS e JavaScript puros, sem build. Roda no GitHub Pages e guarda os dados em um segundo repositório, privado.

- **Este repositório** tem só o código. Nenhum nome, valor ou chave entra aqui.
- **`nosso-ano-dados`** (privado) tem os arquivos JSON com os dados.

## Colocar no ar

1. Em Settings > Pages, escolha "Deploy from a branch", ramo `main`, pasta `/ (root)`.
2. O endereço será `https://SEU-USUARIO.github.io/nosso-ano/`.

No plano gratuito do GitHub, o Pages exige que este repositório seja público. O repositório de dados continua privado.

## Chave de acesso

Em GitHub > Settings > Developer settings > Fine-grained tokens, crie uma chave:

- Repository access: Only select repositories > `nosso-ano-dados`
- Permissions > Repository permissions > Contents: Read and write
- Validade: até um ano

Crie uma chave por celular, para poder apagar uma sem afetar a outra. A chave vai só na tela de entrada do app, nunca em commit, conversa ou arquivo.

## Instalar no iPhone

1. Abra o endereço no Safari.
2. Compartilhar > Adicionar à Tela de Início.
3. Abra pelo ícone e só então cole a chave. O app da tela inicial tem memória separada do Safari.

## Rodar no computador

```
python3 -m http.server 8000
```

Abra `http://localhost:8000`.
