// Peças usadas pelas duas páginas: formatação, ícones, corações, música e revelação ao rolar.
import { config } from '../config.js';

export const reduzMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const fmt = (n) => inteiro.format(Math.floor(n));
export const dois = (n) => String(n).padStart(2, '0');
export const plural = (n, um, varios) => `${fmt(n)} ${n === 1 ? um : varios}`;

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// 'AAAA-MM-DD' -> '14 de maio de 2023'
export function dataPorExtenso(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}
export const dataCurta = ({ ano, mes, dia }) => `${dois(dia)}/${dois(mes + 1)}/${ano}`;

const TRACOS = {
  lol: '<path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 15h-4l-1 .6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4Z"/><path d="M7 10.5v3M5.5 12h3"/><path d="M16 11.5h.01M18 13.5h.01"/>',
  filme: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/>',
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  serie: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 3 4 4 4-4"/>',
  coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  respiracao: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/>',
  terra: '<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="8.5"/><circle cx="20.5" cy="12" r="1.6" fill="currentColor"/>',
  lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  sol: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7v3M5.6 10.6l1.8 1.8M18.4 10.6l-1.8 1.8"/>',
  estrela: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
  play: '<path d="M8 5v14l11-7Z"/>',
  pausa: '<path d="M8 5v14M16 5v14"/>',
  fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
  anterior: '<path d="M15 5l-7 7 7 7"/>',
  proxima: '<path d="m9 5 7 7-7 7"/>',
};
export const icone = (nome) =>
  `<svg class="icone" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[nome] || TRACOS.estrela}</svg>`;

const CORACAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 16 12 21 12 21Z"/></svg>';

// Poucos corações subindo devagar no fundo. Somem com prefers-reduced-motion (CSS).
function coracoesDeFundo() {
  const camada = document.createElement('div');
  camada.className = 'fundo-coracoes';
  camada.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 7; i++) {
    const c = document.createElement('span');
    c.innerHTML = CORACAO;
    c.style.setProperty('--x', `${8 + i * 13 + Math.random() * 6}%`);
    c.style.setProperty('--tam', `${10 + Math.random() * 14}px`);
    c.style.setProperty('--dur', `${22 + Math.random() * 14}s`);
    c.style.setProperty('--atraso', `${-Math.random() * 30}s`);
    camada.append(c);
  }
  document.body.prepend(camada);
}

// Easter egg: corações saem de onde ela tocar (fora de botões e links).
function coracoesNoToque() {
  document.addEventListener('pointerdown', (e) => {
    if (reduzMovimento() || e.target.closest('a, button, input, dialog, .lightbox')) return;
    soltarCoracoes(e.clientX, e.clientY, 6);
  });
}

export function soltarCoracoes(x, y, n, { espalhar = 70, subir = 110, duracao = 1100 } = {}) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span');
    c.className = 'coracao-solto';
    c.innerHTML = CORACAO;
    c.style.left = `${x}px`;
    c.style.top = `${y}px`;
    document.body.append(c);
    const dx = (Math.random() - 0.5) * espalhar * 2;
    const dy = -subir * (0.6 + Math.random() * 0.6);
    const giro = (Math.random() - 0.5) * 60;
    c.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3}px)) scale(1)`, opacity: 1, offset: 0.2 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${giro}deg) scale(0.8)`, opacity: 0 },
      ],
      { duration: duracao * (0.8 + Math.random() * 0.4), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    ).finished.then(() => c.remove());
  }
}

// Confete de corações caindo do topo da tela (comemoração do aniversário).
export function confeteDeCoracoes(n = 48) {
  if (reduzMovimento()) return;
  const w = innerWidth;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span');
    c.className = 'coracao-solto coracao-confete';
    c.innerHTML = CORACAO;
    c.style.left = `${Math.random() * w}px`;
    c.style.top = '-24px';
    c.style.setProperty('--tam', `${12 + Math.random() * 16}px`);
    document.body.append(c);
    const queda = innerHeight + 60;
    const deriva = (Math.random() - 0.5) * 120;
    c.animate(
      [
        { transform: 'translate(-50%, 0) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${deriva}px), ${queda}px) rotate(${(Math.random() - 0.5) * 540}deg)`, opacity: 0.9 },
      ],
      { duration: 2600 + Math.random() * 2200, delay: Math.random() * 900, easing: 'cubic-bezier(0.3, 0, 0.7, 1)', fill: 'backwards' },
    ).finished.then(() => c.remove());
  }
}

// Música opcional: o botão só aparece se o arquivo existir. Nunca toca sozinha.
function musica() {
  const botao = document.querySelector('[data-musica]');
  if (!botao || !config.musica?.arquivo) return;
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'metadata';
  audio.addEventListener('loadedmetadata', () => { botao.hidden = false; }, { once: true });
  audio.src = config.musica.arquivo;
  const titulo = config.musica.titulo ? `: ${config.musica.titulo}` : '';
  const atualizar = () => {
    const tocando = !audio.paused;
    botao.setAttribute('aria-pressed', String(tocando));
    botao.setAttribute('aria-label', `${tocando ? 'Pausar' : 'Tocar'} a música${titulo}`);
    botao.innerHTML = icone(tocando ? 'pausa' : 'play');
  };
  botao.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
  audio.addEventListener('play', atualizar);
  audio.addEventListener('pause', atualizar);
  atualizar();
}

// Uma única revelação: blocos marcados com .revelar sobem 12px ao entrar na tela.
// Sem JS (ou com movimento reduzido) tudo aparece normalmente.
export function revelarAoRolar(raiz = document) {
  const itens = raiz.querySelectorAll('.revelar:not(.visto)');
  if (reduzMovimento() || !('IntersectionObserver' in window)) {
    itens.forEach((el) => el.classList.add('visto'));
    return;
  }
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('visto');
      obs.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  itens.forEach((el) => obs.observe(el));
}

export function iniciarComum() {
  document.documentElement.classList.add('js');
  document.querySelectorAll('[data-nome-ela]').forEach((el) => { el.textContent = config.nomes.ela; });
  document.querySelectorAll('[data-nome-ele]').forEach((el) => { el.textContent = config.nomes.ele; });
  // Na marca do topo, só o primeiro nome de cada um fica visível em telas estreitas.
  for (const quem of ['ela', 'ele']) {
    const [primeiro, ...resto] = config.nomes[quem].split(' ');
    document.querySelectorAll(`[data-nome-${quem}-marca]`).forEach((el) => {
      el.innerHTML = `${primeiro}<span class="marca-resto">${resto.length ? ' ' + resto.join(' ') : ''}</span>`;
    });
  }
  coracoesDeFundo();
  coracoesNoToque();
  musica();
}
