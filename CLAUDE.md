# 5yLove

Este é um site de presente pelos 5 anos de namoro de Angela Beatriz e Rodrigo Henrique. Ela vai abrir principalmente pelo celular, então tudo é pensado primeiro para telas pequenas.

## Projeto

- **Stack:** Vite e JavaScript puro, com duas páginas: `index.html` ("Nós") e `galeria.html`. Não há framework nem backend.
- **Dados pessoais:** ficam todos em `src/config.js`. Para mudar um texto, um nome ou uma data, edite só esse arquivo.
- **Cronômetro:** os cálculos ficam em `src/lib/tempo.js`, em funções puras.
  - A data base é `2021-11-27T13:44:00-03:00`. Teresina não tem horário de verão, então o deslocamento de UTC-3 é fixo.
  - Os anos contam por aniversário de namoro, e os dias são contados a partir do último aniversário.
  - A comemoração vai de 13:44 do dia 27/11 até a meia-noite de Teresina.
- **Fotos:** ficam em `src/fotos/`. No build, o `vite-imagetools` gera versões em WebP 80% com o lado maior de até 2000px, mais miniaturas de 640px. A data de cada foto vem, nesta ordem, de `config.fotos`, do EXIF ou do nome do arquivo (`AAAA-MM-DD-...`). Não há upload pelo site.
- **Comandos:** `npm run dev`, `npm test` (Vitest), `npm run build` (gera `dist/`), `npm run preview` e `npm run verificar` (checagens no navegador, com o preview rodando).
- **Deploy:** ainda não configurado. A ideia é usar a Vercel, ligada mais tarde.
- **Skills:** `/verify` e `/novo-momento`. A skill `/hallmark` serve para trabalho visual novo.

## Identidade visual

Os tokens ficam em `src/styles/tokens.css`. O CSS da página fica em `src/styles/site.css` e começa com o stamp da Hallmark. Cores e fontes são sempre usadas por token, nunca com valores literais.

**Paleta de rosas (OKLCH):**

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-paper` | `oklch(97.2% 0.012 8)` | fundo, rosa claro |
| `--color-paper-2` | `oklch(94% 0.03 6)` | faixas em rosé (abertura, "daria para", números) |
| `--color-paper-3` | `oklch(89% 0.045 18)` | faixas em rosa-chá (marcos, envelope) |
| `--color-heart` | `oklch(72% 0.13 6)` | corações do fundo, aba do envelope |
| `--color-accent` | `oklch(52% 0.19 3)` | rosa forte: botão principal, os anos, faixa dos motivos |
| `--color-ink` | `oklch(26% 0.07 5)` | texto, um vinho escuro |
| `--color-ink-2` / `--color-muted` | `oklch(38% 0.08 5)` / `oklch(48% 0.07 5)` | texto secundário |
| `--color-rule` | `oklch(85% 0.045 8)` | linhas finas |

**Fontes (Google Fonts):**
- **Gloock** (400) nos títulos e nos números grandes.
- **Figtree** (400 e 600) no texto.
- **Caveat** (600) só na saudação e na assinatura da carta.

**Cards e superfícies:**
- Cards têm cantos de 18px (`--radius-card`) e fundo em tom chapado, sem borda nem sombra. O card é sempre mais claro que a faixa onde está.
- Imagens e elementos internos usam cantos de 10px (`--radius-inner`).
- Os números lado a lado são separados por uma linha fina no topo, sem caixa.
- Os rótulos usam a fonte do texto, um tamanho menor, com só a primeira letra maiúscula e sem espaçamento extra entre as letras.
- Ícones são SVG de traço, desenhados à mão em `src/lib/comum.js`. Nunca usar emoji.

**Animações:**
- Animar só `transform` e `opacity`. As curvas são `--ease-out` para entradas e `--ease-in` para saídas.
- Existe uma única revelação ao rolar (`.revelar`): o bloco sobe 12px e aparece em 700ms. Ela só vale com a classe `.js`, então o conteúdo continua visível sem JavaScript.
- Os corações do fundo são poucos (7), lentos (22 a 36 segundos) e semitransparentes.
- O resto é pontual: corações no toque, confete no dia 27/11, roleta dos motivos girando (com movimento reduzido ela para direto na fatia sorteada), envelope abrindo e parágrafos da carta aparecendo aos poucos.
- `prefers-reduced-motion: reduce` desliga tudo: sem fundo animado, sem corações no toque, sem confete e sem contagem animada dos números.
- O foco por teclado fica sempre visível e aparece na hora, sem transição.

**A definir:** o arquivo da música de fundo (`public/musica.mp3`), o filme, a música e a série com as durações, e as fotos e textos pessoais (linha do tempo, números, motivos e carta).
