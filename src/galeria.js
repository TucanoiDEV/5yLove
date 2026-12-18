// Página "Galeria": mosaico, lightbox com swipe e setas.
import { iniciarComum, reduzMovimento, icone, dataPorExtenso, fmt } from './lib/comum.js';
import { fotos } from './lib/fotos.js';

iniciarComum();

const $ = (s, r = document) => r.querySelector(s);
const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const descricao = (f) => f.legenda || (f.data ? `Foto de ${dataPorExtenso(f.data)}` : 'Foto nossa');

const mosaico = $('[data-mosaico]');
$('[data-contagem]').textContent = fotos.length
  ? `${fmt(fotos.length)} ${fotos.length === 1 ? 'foto' : 'fotos'}, da mais antiga para a mais recente.`
  : '';
$('[data-vazia]').hidden = fotos.length > 0;

// ---------- Mosaico: cada foto entra na coluna mais baixa, mantendo a ordem por data ----------

const botoes = fotos.map((f, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mosaico-foto';
  b.setAttribute('aria-label', `Abrir: ${descricao(f)}`);
  b.innerHTML = `<img src="${f.mini}" width="${f.largura}" height="${f.altura}" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async" alt="">`;
  b.addEventListener('click', () => abrir(i));
  return b;
});

function colunasAgora() {
  const w = mosaico.clientWidth;
  return w >= 1100 ? 4 : w >= 700 ? 3 : 2;
}
let colunasMontadas = 0;
function montar() {
  const n = colunasAgora();
  if (n === colunasMontadas || !fotos.length) return;
  colunasMontadas = n;
  const cols = Array.from({ length: n }, () => {
    const c = document.createElement('div');
    c.className = 'mosaico-coluna';
    return c;
  });
  const alturas = new Array(n).fill(0);
  fotos.forEach((f, i) => {
    const menor = alturas.indexOf(Math.min(...alturas));
    cols[menor].append(botoes[i]);
    alturas[menor] += f.altura / f.largura;
  });
  mosaico.replaceChildren(...cols);
  mosaico.style.setProperty('--colunas', n);
}
montar();
new ResizeObserver(montar).observe(mosaico);

// ---------- Lightbox ----------

const lb = $('[data-lightbox]');
const img = new Image();
img.className = 'lightbox-img';
img.draggable = false;
$('[data-palco]').append(img);
const legenda = $('[data-lb-legenda]');
const data = $('[data-lb-data]');
const pos = $('[data-lb-pos]');
$('[data-lb-fechar]').innerHTML = icone('fechar');
$('[data-lb-anterior]').innerHTML = icone('anterior');
$('[data-lb-proxima]').innerHTML = icone('proxima');

let atual = 0;
function mostrar(i, direcao = 0) {
  atual = (i + fotos.length) % fotos.length;
  const f = fotos[atual];
  img.src = f.src;
  img.width = f.largura;
  img.height = f.altura;
  img.alt = descricao(f);
  legenda.textContent = f.legenda || '';
  legenda.hidden = !f.legenda;
  data.textContent = f.data ? dataPorExtenso(f.data) : '';
  if (f.data) data.setAttribute('datetime', f.data); else data.removeAttribute('datetime');
  pos.textContent = `${atual + 1} de ${fotos.length}`;
  if (direcao && !reduzMovimento()) {
    img.animate([{ opacity: 0, transform: `translateX(${direcao * 24}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }
  // pré-carrega as vizinhas
  for (const d of [1, -1]) new Image().src = fotos[(atual + d + fotos.length) % fotos.length].src;
}

function abrir(i) {
  mostrar(i);
  lb.showModal();
  document.body.classList.add('sem-rolagem');
}
lb.addEventListener('close', () => {
  document.body.classList.remove('sem-rolagem');
  botoes[atual]?.focus();
});
$('[data-lb-fechar]').addEventListener('click', () => lb.close());
$('[data-lb-anterior]').addEventListener('click', () => mostrar(atual - 1, -1));
$('[data-lb-proxima]').addEventListener('click', () => mostrar(atual + 1, 1));
lb.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(atual - 1, -1);
  if (e.key === 'ArrowRight') mostrar(atual + 1, 1);
});

// Swipe: arrastar para os lados troca de foto; para baixo fecha.
const palco = $('[data-palco]');
let toque = null;
palco.addEventListener('pointerdown', (e) => {
  toque = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
palco.addEventListener('pointermove', (e) => {
  if (!toque || e.pointerId !== toque.id || reduzMovimento()) return;
  const dx = e.clientX - toque.x;
  if (Math.abs(dx) > Math.abs(e.clientY - toque.y)) img.style.transform = `translateX(${dx * 0.6}px)`;
});
const soltar = (e) => {
  if (!toque || e.pointerId !== toque.id) return;
  const dx = e.clientX - toque.x;
  const dy = e.clientY - toque.y;
  toque = null;
  img.style.transform = '';
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrar(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) lb.close();
  else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.target === palco) lb.close();
};
palco.addEventListener('pointerup', soltar);
palco.addEventListener('pointercancel', () => { toque = null; img.style.transform = ''; });
