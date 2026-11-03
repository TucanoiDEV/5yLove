// Página "Nós": cronômetro, equivalências, marcos, linha do tempo, números, motivos e carta.
import { config } from './config.js';
import { lerDataBase, decompor, totais, contagemRegressiva, emComemoracao, marco, equivalencia, camposLocais, DIA } from './lib/tempo.js';
import { iniciarComum, revelarAoRolar, confeteDeCoracoes, reduzMovimento, icone, fmt, dois, plural, dataCurta, dataPorExtenso } from './lib/comum.js';
import { fotoPorNome } from './lib/fotos.js';

const base = lerDataBase(config.inicio);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const preencher = (texto) => `<span class="preencher">${texto}</span>`;

iniciarComum();

// ---------- Cronômetro ----------

const inicioLocal = camposLocais(base.ms, base.offset);
$('[data-desde]').textContent =
  `Juntos desde ${dataCurta(inicioLocal)} às ${dois(inicioLocal.hora)}:${dois(inicioLocal.minuto)}, em ${config.cidade}.`;

const el = {
  anos: $('[data-anos]'), anosRotulo: $('[data-anos-rotulo]'),
  dias: $('[data-dias]'), horas: $('[data-horas]'), minutos: $('[data-minutos]'), segundos: $('[data-segundos]'),
  falta: $('[data-falta]'), titulo: $('[data-titulo-hero]'), comemorar: $('[data-comemorar]'),
};
const tituloOriginal = el.titulo.innerHTML;
let comemorando = null;

function atualizarRelogio(agora) {
  const r = decompor(base, agora);
  el.anos.textContent = r.anos;
  el.anosRotulo.textContent = r.anos === 1 ? 'ano' : 'anos';
  el.dias.textContent = r.dias;
  el.horas.textContent = dois(r.horas);
  el.minutos.textContent = dois(r.minutos);
  el.segundos.textContent = dois(r.segundos);

  const festa = emComemoracao(base, agora);
  if (festa) {
    el.falta.textContent = `Hoje, às ${dois(inicioLocal.hora)}:${dois(inicioLocal.minuto)}, completamos ${plural(r.anos, 'ano', 'anos')}.`;
  } else {
    const c = contagemRegressiva(r.proximo, agora);
    const partes = c.dias > 0
      ? `${plural(c.dias, 'dia', 'dias')} e ${plural(c.horas, 'hora', 'horas')}`
      : `${plural(c.horas, 'hora', 'horas')}, ${plural(c.minutos, 'minuto', 'minutos')} e ${plural(c.segundos, 'segundo', 'segundos')}`;
    el.falta.textContent = `Faltam ${partes} para os ${plural(r.anos + 1, 'ano', 'anos')}.`;
  }
  if (festa !== comemorando) {
    comemorando = festa;
    document.body.classList.toggle('em-festa', festa);
    el.titulo.innerHTML = festa ? `Hoje fazemos ${plural(r.anos, 'ano', 'anos')}, meu amor` : tituloOriginal;
    el.comemorar.hidden = !festa || reduzMovimento();
    if (festa) confeteDeCoracoes();
  }
}
el.comemorar.addEventListener('click', () => confeteDeCoracoes());

// ---------- Totais e equivalências (números que contam ao aparecer e depois seguem ao vivo) ----------

const vivos = [];
function numeroVivo(alvo, valorEm) {
  const n = { alvo, valorEm, pronto: reduzMovimento() };
  vivos.push(n);
  if (!n.pronto) alvo.textContent = '0';
  return n;
}
function animarEntrada(n) {
  if (n.pronto) return;
  const t0 = performance.now();
  const dur = 1400;
  const passo = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const suave = 1 - Math.pow(1 - p, 4);
    n.alvo.textContent = fmt(n.valorEm(Date.now()) * suave);
    if (p < 1) requestAnimationFrame(passo);
    else n.pronto = true;
  };
  requestAnimationFrame(passo);
}

for (const dd of $$('[data-total]')) {
  const chave = dd.dataset.total;
  numeroVivo(dd, (agora) => totais(base, agora)[chave]);
}

const listaDaria = $('[data-equivalencias]');
for (const item of config.equivalencias.filter((e) => e.segundos > 0)) {
  const li = document.createElement('li');
  li.className = 'daria-item revelar';
  const [antes, depois = ''] = escapar(item.texto).split('{n}');
  const temN = item.texto.includes('{n}');
  li.innerHTML = `
    <p class="daria-nome">${icone(item.icone)}<span>${escapar(item.nome)}</span></p>
    <p class="daria-numero num" data-n></p>
    <p class="daria-texto">${temN ? `${antes}<span data-n2></span>${depois}` : antes}</p>`;
  listaDaria.append(li);
  const n = numeroVivo($('[data-n]', li), (agora) => equivalencia(base, agora, item.segundos));
  if (temN) numeroVivo($('[data-n2]', li), n.valorEm);
}

// ---------- Marcos ----------

const listaMarcos = $('[data-marcos]');
function desenharMarcos(agora) {
  listaMarcos.innerHTML = config.marcos.map((nDias) => {
    const m = marco(base, nDias, agora);
    const quando = dataCurta(camposLocais(m.data, base.offset));
    const estado = m.passou ? `Completamos em ${quando}` : `Em ${quando}, ${m.faltam === 1 ? 'falta 1 dia' : `faltam ${fmt(m.faltam)} dias`}`;
    return `<li class="marco${m.passou ? ' marco-passou' : ''}">
      <p class="marco-dias num">${fmt(nDias)} dias</p>
      <p class="marco-estado">${estado}</p>
    </li>`;
  }).join('');
}

// ---------- Linha do tempo ----------

const listaHistoria = $('[data-linha-do-tempo]');
const momentos = [...config.linhaDoTempo].sort((a, b) => (a.data ? (b.data ? a.data.localeCompare(b.data) : -1) : b.data ? 1 : 0));
listaHistoria.innerHTML = momentos.map((m) => {
  const foto = m.foto ? fotoPorNome(m.foto) : null;
  const data = m.data ? `<time datetime="${m.data}">${dataPorExtenso(m.data)}</time>` : `<span class="momento-data">${preencher('data a preencher')}</span>`;
  return `<li class="momento revelar${foto ? ' momento-com-foto' : ''}">
    <p class="momento-quando">${data}</p>
    <h3 class="momento-titulo">${escapar(m.titulo)}</h3>
    ${m.descricao ? `<p class="momento-texto">${escapar(m.descricao)}</p>` : `<p class="momento-texto">${preencher('descrição a preencher')}</p>`}
    ${foto ? `<img class="momento-foto" src="${foto.mini}" width="${foto.largura}" height="${foto.altura}" loading="lazy" alt="${escapar(foto.legenda || m.titulo)}">` : ''}
  </li>`;
}).join('');

// ---------- Nossos números ----------

const listaNumeros = $('[data-numeros]');
listaNumeros.innerHTML = config.numeros.map((n, i) => `<div>
  <dt>${escapar(n.rotulo)}</dt>
  <dd class="num" data-numero="${i}">${n.valor == null ? preencher('a preencher') : fmt(n.valor)}</dd>
</div>`).join('');
config.numeros.forEach((n, i) => {
  if (n.valor != null) numeroVivo($(`[data-numero="${i}"]`, listaNumeros), () => n.valor);
});

// ---------- Motivos ----------

// Uma roleta com uma fatia numerada por motivo. A fatia 0 começa centrada no topo,
// embaixo do ponteiro; para sortear a fatia i, o disco termina girado em -i * fatia graus.
const motivo = $('[data-motivo]');
const motivoNumero = $('[data-motivo-numero]');
const botaoGirar = $('[data-sortear]');
const motivos = config.motivos;
const FATIA = 360 / Math.max(motivos.length, 1);
const ponto = (graus, r) => {
  const rad = (graus * Math.PI) / 180;
  return `${(r * Math.sin(rad)).toFixed(2)} ${(-r * Math.cos(rad)).toFixed(2)}`;
};
const fatias = motivos.map((_, i) => {
  const a0 = i * FATIA - FATIA / 2;
  const vizinha = motivos.length % 4 === 1 && i === motivos.length - 1 ? ' vizinha' : '';
  return `<path class="roleta-fatia${vizinha}" d="M0 0L${ponto(a0, 96)}A96 96 0 0 1 ${ponto(a0 + FATIA, 96)}Z"/>`;
}).join('');
const numeros = motivos.map((_, i) =>
  `<text class="roleta-numero" transform="rotate(${i * FATIA}) translate(0 -74)">${i + 1}</text>`).join('');
$('[data-roleta]').innerHTML = `
  <svg class="roleta-disco" viewBox="-100 -100 200 200" aria-hidden="true">
    <g class="roleta-fatias">${fatias}</g>
    <g>${numeros}</g>
    <circle class="roleta-borda" r="97.5"/>
    <circle class="roleta-centro" r="17"/>
    <path class="roleta-coracao" transform="translate(-8 -8.5) scale(0.68)" d="M12 21s-8-5-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 16 12 21 12 21Z"/>
  </svg>
  <svg class="roleta-ponteiro" viewBox="0 0 28 34" aria-hidden="true"><path d="M4 3h20L14 31Z"/></svg>`;
const disco = $('.roleta-disco');

let ultimoMotivo = -1;
let giro = 0;

function mostrarMotivo(i) {
  $$('.roleta .sorteada').forEach((e) => e.classList.remove('sorteada'));
  $$('.roleta-fatia')[i].classList.add('sorteada');
  $$('.roleta-numero')[i].classList.add('sorteada');
  motivoNumero.textContent = `Motivo ${i + 1} de ${motivos.length}`;
  botaoGirar.disabled = false;
  botaoGirar.textContent = 'Girar de novo';
  const trocar = () => { motivo.textContent = motivos[i]; };
  if (reduzMovimento()) return trocar();
  motivo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 160, easing: 'cubic-bezier(0.7, 0, 0.84, 0)' })
    .finished.then(() => {
      trocar();
      motivo.animate([{ opacity: 0, transform: 'translateY(10px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    });
}

botaoGirar.addEventListener('click', () => {
  if (!motivos.length) return;
  let i = Math.floor(Math.random() * motivos.length);
  if (motivos.length > 1 && i === ultimoMotivo) i = (i + 1) % motivos.length;
  ultimoMotivo = i;
  $$('.roleta .sorteada').forEach((e) => e.classList.remove('sorteada'));

  // Para um pouco fora do centro da fatia, para não parecer mecânico.
  const alvo = -i * FATIA + (Math.random() - 0.5) * FATIA * 0.6;
  const falta = (((alvo - giro) % 360) + 360) % 360;
  giro += 360 * 5 + falta;

  if (reduzMovimento()) {
    disco.style.transition = 'none';
    disco.style.transform = `rotate(${giro}deg)`;
    return mostrarMotivo(i);
  }
  botaoGirar.disabled = true;
  disco.style.transition = 'transform 4.8s cubic-bezier(0.15, 0.85, 0.2, 1)';
  disco.style.transform = `rotate(${giro}deg)`;
  disco.addEventListener('transitionend', () => mostrarMotivo(i), { once: true });
});

// ---------- Carta ----------

const carta = config.carta;
$('[data-carta-saudacao]').textContent = carta.saudacao;
$('[data-carta-texto]').innerHTML = carta.paragrafos.map((p) => `<p>${escapar(p)}</p>`).join('');
$('[data-carta-assinatura]').textContent = carta.assinatura;

const envelope = $('[data-envelope]');
const cartaEl = $('[data-carta]');
$('[data-abrir-carta]').addEventListener('click', () => {
  envelope.classList.add('aberto');
  const mostrar = () => {
    envelope.hidden = true;
    cartaEl.classList.add('aberta');
    cartaEl.setAttribute('tabindex', '-1');
    cartaEl.focus({ preventScroll: true });
    if (!reduzMovimento()) {
      $$('p', cartaEl).forEach((p, i) => {
        p.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700, delay: 200 + i * 450, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' });
      });
    }
  };
  if (reduzMovimento()) mostrar();
  else setTimeout(mostrar, 900);
});

// ---------- Relógio de 1 segundo ----------

function tique() {
  const agora = Date.now();
  atualizarRelogio(agora);
  for (const n of vivos) if (n.pronto) n.alvo.textContent = fmt(n.valorEm(agora));
}
let ultimoDia = -1;
function tiqueComMarcos() {
  tique();
  const dia = Math.floor((Date.now() - base.ms) / DIA);
  if (dia !== ultimoDia) { ultimoDia = dia; desenharMarcos(Date.now()); }
  setTimeout(tiqueComMarcos, 1000 - (Date.now() % 1000) + 5);
}
tiqueComMarcos();

// Números começam a contar quando aparecem na tela.
const obs = 'IntersectionObserver' in window && new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (!e.isIntersecting) continue;
    vivos.filter((n) => n.alvo === e.target).forEach(animarEntrada);
    obs.unobserve(e.target);
  }
}, { threshold: 0.4 });
for (const n of vivos) obs ? obs.observe(n.alvo) : (n.pronto = true);

revelarAoRolar();
