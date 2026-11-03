// Verifica o site rodando (npm run build && npm run preview) num Chrome real.
// Uso: node scripts/verificar-navegador.mjs [http://localhost:4173]
// Sai com código 1 se alguma checagem falhar.
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const CHROMES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const executablePath = CHROMES.find((c) => existsSync(c));
if (!executablePath) {
  console.error('Chrome não encontrado. Defina CHROME_PATH.');
  process.exit(2);
}

const resultados = [];
const ok = (nome, passou, detalhe = '') => resultados.push({ nome, passou, detalhe });

const browser = await puppeteer.launch({ executablePath, headless: true });

async function abrir(caminho, { largura = 375, altura = 812, reduzido = false, agora = null } = {}) {
  const page = await browser.newPage();
  const erros = [];
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  page.on('pageerror', (e) => erros.push(String(e)));
  page.on('requestfailed', (r) => {
    if (!r.url().endsWith('/musica.mp3')) erros.push(`falhou: ${r.url()}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && !r.url().endsWith('/musica.mp3')) erros.push(`${r.status()}: ${r.url()}`);
  });
  await page.setViewport({ width: largura, height: altura, deviceScaleFactor: 1, isMobile: largura < 600, hasTouch: largura < 600 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduzido ? 'reduce' : 'no-preference' }]);
  if (agora != null) {
    // Congela o relógio do site num instante escolhido (ms desde 1970)
    await page.evaluateOnNewDocument((t0) => {
      const Real = Date;
      const inicio = Real.now();
      class Falso extends Real {
        constructor(...a) { super(...(a.length ? a : [t0 + (Real.now() - inicio)])); }
        static now() { return t0 + (Real.now() - inicio); }
      }
      globalThis.Date = Falso;
    }, agora);
  }
  await page.goto(BASE + caminho, { waitUntil: 'networkidle0' });
  return { page, erros };
}

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Larguras de celular: rolagem horizontal, elementos cortados, console ----------

for (const caminho of ['/', '/galeria.html']) {
  for (const largura of [375, 414]) {
    const { page, erros } = await abrir(caminho, { largura });
    // rola até o fim para disparar as revelações e o lazy loading
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      scrollTo(0, 0);
    });
    await pausa(800);
    const medida = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const cortados = [];
      for (const el of document.querySelectorAll('body *')) {
        if (el.closest('.fundo-coracoes, .coracao-solto, dialog:not([open]), [hidden], .visually-hidden, .pular')) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.right > w + 1 || r.left < -1) cortados.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} (${Math.round(r.left)}..${Math.round(r.right)})`);
      }
      // texto que não cabe na própria caixa
      const transbordando = [...document.querySelectorAll('h1, h2, h3, p, dd, dt, a, button')]
        .filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible')
        .map((el) => el.tagName.toLowerCase() + '.' + [...el.classList].join('.'));
      return { rolagem: document.documentElement.scrollWidth - w, cortados: cortados.slice(0, 5), transbordando: transbordando.slice(0, 5) };
    });
    const pagina = caminho === '/' ? 'Nós' : 'Galeria';
    ok(`${pagina} ${largura}px: sem rolagem horizontal`, medida.rolagem <= 0, medida.rolagem > 0 ? `${medida.rolagem}px a mais` : '');
    ok(`${pagina} ${largura}px: nada cortado na lateral`, !medida.cortados.length && !medida.transbordando.length, [...medida.cortados, ...medida.transbordando].join(', '));
    ok(`${pagina} ${largura}px: console sem erros`, !erros.length, erros.slice(0, 3).join(' | '));
    await page.close();
  }
}

// ---------- prefers-reduced-motion ----------

for (const caminho of ['/', '/galeria.html']) {
  const { page } = await abrir(caminho, { reduzido: true });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await pausa(400);
  const r = await page.evaluate(() => ({
    rodando: document.getAnimations().filter((a) => a.playState === 'running').length,
    fundo: (() => { const f = document.querySelector('.fundo-coracoes'); return f ? getComputedStyle(f).display : 'none'; })(),
    escondidos: [...document.querySelectorAll('.revelar')].filter((el) => getComputedStyle(el).opacity !== '1').length,
  }));
  const pagina = caminho === '/' ? 'Nós' : 'Galeria';
  ok(`${pagina}: movimento reduzido para as animações`, r.rodando === 0 && r.fundo === 'none' && r.escondidos === 0,
    `animações rodando: ${r.rodando}, fundo: ${r.fundo}, blocos invisíveis: ${r.escondidos}`);
  if (caminho === '/') {
    await page.click('[data-sortear]');
    const coracoes = await page.evaluate(() => {
      document.querySelector('main').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 100 }));
      return document.querySelectorAll('.coracao-solto').length;
    });
    ok('Nós: com movimento reduzido o toque não solta corações', coracoes === 0);
  }
  await page.close();
}

// ---------- Interações da página Nós ----------

{
  const { page } = await abrir('/');
  const antes = await page.$eval('[data-motivo]', (el) => el.textContent);
  await page.click('[data-sortear]');
  await pausa(5600);
  const depois = await page.$eval('[data-motivo]', (el) => el.textContent);
  ok('Nós: a roleta gira e sorteia um motivo', antes !== depois, depois);

  await page.evaluate(() => document.querySelector('#carta').scrollIntoView());
  await page.click('[data-abrir-carta]');
  await pausa(1500);
  const carta = await page.$eval('[data-carta]', (el) => getComputedStyle(el).display !== 'none' && el.classList.contains('aberta'));
  ok('Nós: o envelope abre e mostra a carta', carta);

  const coracoes = await page.evaluate(() => {
    document.querySelector('.totais').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 120, clientY: 200 }));
    return document.querySelectorAll('.coracao-solto').length;
  });
  ok('Nós: tocar na tela solta corações', coracoes > 0);
  await page.close();
}

// ---------- Comemoração do aniversário ----------

{
  const umMinutoAntes = Date.parse('2026-11-27T13:43:00-03:00');
  const exato = Date.parse('2026-11-27T13:44:00-03:00');
  let { page } = await abrir('/', { agora: umMinutoAntes });
  let r = await page.evaluate(() => ({ festa: document.body.classList.contains('em-festa'), anos: document.querySelector('[data-anos]').textContent, falta: document.querySelector('[data-falta]').textContent }));
  ok('27/11 às 13:43: ainda 4 anos, sem comemoração', !r.festa && r.anos === '4' && /Faltam/.test(r.falta), r.falta);
  await page.close();

  ({ page } = await abrir('/', { agora: exato }));
  await pausa(300);
  r = await page.evaluate(() => ({ festa: document.body.classList.contains('em-festa'), anos: document.querySelector('[data-anos]').textContent, titulo: document.querySelector('[data-titulo-hero]').textContent, confete: document.querySelectorAll('.coracao-confete').length }));
  ok('27/11 às 13:44: 5 anos, comemoração e confete', r.festa && r.anos === '5' && r.confete > 0, `${r.titulo} (${r.confete} corações)`);
  await page.close();
}

// ---------- Galeria: lightbox ----------

{
  const { page } = await abrir('/galeria.html');
  const total = await page.$$eval('.mosaico-foto', (b) => b.length);
  if (!total) {
    const vazio = await page.$eval('[data-vazia]', (el) => !el.hidden);
    ok('Galeria: estado vazio aparece sem fotos', vazio);
  } else {
    await page.click('.mosaico-foto');
    await pausa(300);
    const aberto = await page.$eval('[data-lightbox]', (d) => d.open);
    await page.keyboard.press('ArrowRight');
    await pausa(300);
    const pos = await page.$eval('[data-lb-pos]', (el) => el.textContent);
    const carregou = await page.$eval('.lightbox-img', (i) => i.complete && i.naturalWidth > 0);
    await page.keyboard.press('Escape');
    await pausa(200);
    const fechou = await page.$eval('[data-lightbox]', (d) => !d.open);
    ok('Galeria: lightbox abre, avança com a seta e fecha', aberto && pos === `2 de ${total}` && carregou && fechou, `posição "${pos}"`);
  }
  await page.close();
}

await browser.close();

for (const r of resultados) console.log(`${r.passou ? 'PASSOU' : 'FALHOU'}  ${r.nome}${r.detalhe && !r.passou ? `  (${r.detalhe})` : ''}`);
const falhas = resultados.filter((r) => !r.passou).length;
console.log(`\n${resultados.length - falhas} passaram, ${falhas} falharam.`);
process.exit(falhas ? 1 : 0);
