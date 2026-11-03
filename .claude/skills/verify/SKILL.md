---
name: verify
description: Verifica o site antes de publicar ou depois de mudar algo, rodando os testes do cronômetro contra um cálculo manual, o build e as checagens no navegador (375px e 414px, console, prefers-reduced-motion, carta, galeria, comemoração do 27/11). Use quando pedirem para testar, verificar ou conferir o site, ou depois de editar src/config.js, src/lib/tempo.js, o CSS ou as páginas.
---

# Verificar o site

Rode na raiz do projeto, nesta ordem. Não altere código para fazer um teste passar sem antes mostrar a falha.

1. **Cronômetro contra cálculo manual:** `npm test`.
   Os testes ficam em `tests/tempo.test.js` e usam a data base `2021-11-27T13:44:00-03:00`. Eles conferem:
   - 29/02/2024 às 12:00: o resultado esperado é 2 anos, 93 dias e 22h16.
   - A véspera, 26/11/2026 às 13:44: 4 anos e 364 dias.
   - Um minuto antes, 27/11/2026 às 13:43: 4 anos, 364 dias e 23h59, sem comemoração.
   - O momento exato, 27/11/2026 às 13:44: 5 anos e 0 dias, com comemoração.
   - Que os anos contam por aniversário, e não por blocos de 365 dias.
   - Que a mudança de fuso não altera o resultado.
   - Os totais e os marcos de 1000 e 2000 dias.

   Se a data base em `src/config.js` mudar, o primeiro teste falha de propósito. Nesse caso, avise o usuário em vez de corrigir o teste.
2. **Build:** `npm run build`. Uma falha aqui para tudo.
3. **Navegador:** suba `npm run preview -- --port 4173 --strictPort` em segundo plano e rode `npm run verificar`. O script `scripts/verificar-navegador.mjs` usa o Chrome ou o Edge instalado e confere:
   - nas páginas Nós e Galeria, em 375px e 414px: rolagem horizontal, elementos cortados na lateral e erros no console (a falta do `musica.mp3` não conta);
   - com `prefers-reduced-motion: reduce`: nenhuma animação rodando, sem corações no fundo nem no toque, e todo o conteúdo visível;
   - o sorteio de motivos, o envelope abrindo a carta e os corações ao tocar na tela;
   - a comemoração com o relógio falso: às 13:43 de 27/11 não há festa, e às 13:44 aparecem 5 anos e o confete;
   - o lightbox da galeria (abrir, avançar com a seta e fechar) ou, sem fotos, o estado vazio.

   Depois de rodar, encerre o servidor de preview.
4. **Opcional, se o visual mudou:** `node .claude/skills/hallmark/scripts/sloplint.mjs index.html galeria.html src/styles/site.css --genre editorial`. O resultado esperado é 0 FAIL.

## Relatório

No final, mostre duas listas curtas, **Passou** e **Falhou**. Para cada falha, inclua a mensagem exata e o arquivo provável. Não diga que algo passou se não rodou: se o Chrome não foi encontrado ou o preview não subiu, coloque essa etapa como "não rodou" e explique o motivo.
