---
name: novo-momento
description: Adiciona conteúdo ao src/config.js, que pode ser um momento na linha do tempo, um motivo do "eu te amo porque" ou uma equivalência de tempo. Use quando o usuário chamar /novo-momento.
argument-hint: "<AAAA-MM-DD> \"título\" \"descrição\" | motivo \"texto\" | equivalencia \"nome\" <icone> <segundos> \"texto\""
disable-model-invocation: true
---

# Novo momento, motivo ou equivalência

Argumentos: `$ARGUMENTS`

Leia `src/config.js` antes de editar. Altere só esse arquivo e mantenha o estilo dos itens que já existem: aspas simples, vírgula no fim e a mesma indentação.

## Qual dos três é

Descubra pelo primeiro argumento:

| Primeiro argumento | Tipo | Exemplo |
| --- | --- | --- |
| Uma data `AAAA-MM-DD` | momento na linha do tempo | `/novo-momento 2022-07-10 "Primeira viagem" "Fomos pra praia..."` |
| `motivo` | motivo do "eu te amo porque" | `/novo-momento motivo "Você ri das minhas piadas ruins"` |
| `equivalencia` | equivalência de tempo | `/novo-momento equivalencia "Nosso filme" filme 7200 "vezes assistindo Up"` |

Se não der para saber qual é, ou se faltar um campo obrigatório, pergunte antes de editar.

## Momento: `linhaDoTempo`

- O formato é `{ data: 'AAAA-MM-DD', titulo: '...', descricao: '...', foto: null }`. A descrição é opcional e vira `null` quando não vier.
- Confira se a data é válida e se não é anterior a 2021-11-27. Uma data anterior pode estar certa (por exemplo, o primeiro encontro), então confirme com o usuário em vez de recusar.
- **Se já existir um item com o mesmo título e `data: null`**, preencha esse item em vez de criar outro. É o caso de "Primeiro encontro", "Primeiro beijo" e "Primeira viagem".
- Coloque o item na posição certa pela data, em ordem crescente. Os itens sem data ficam no fim.
- `foto` só recebe o nome de um arquivo que exista em `src/fotos/`. Se o usuário citar uma foto que não está lá, avise.

## Motivo: `motivos`

- Acrescente a string no fim da lista.
- Se ainda houver textos de exemplo ("Escreva aqui o … motivo."), substitua o primeiro deles em vez de acrescentar.

## Equivalência: `equivalencias`

- O formato é `{ nome, icone, segundos, texto }`.
- `icone` precisa ser um destes: `lol`, `filme`, `musica`, `serie`, `coracao`, `respiracao`, `terra`, `lua`, `sol`, `estrela`. Se vier outro, sugira o mais próximo.
- `segundos` é a duração de uma vez, maior que 0. Aceite expressões como `2 * 3600` ou `1h56` (que vira `116 * 60`).
- Se já existir um item com o mesmo `nome` e `segundos: null` (Nosso filme, Nossa música, Nossa série), preencha esse item. Senão, acrescente um novo no fim.

## Depois de editar

Rode `npm test` e `npm run build`. Mostre ao usuário o trecho que mudou e diga em que posição o item entrou.
