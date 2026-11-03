// Cálculos de tempo do relacionamento. Funções puras: recebem "agora" em ms
// e nunca dependem do fuso do aparelho, só do deslocamento escrito na data base.

export const SEG = 1000;
export const MIN = 60 * SEG;
export const HORA = 60 * MIN;
export const DIA = 24 * HORA;

// "2021-11-27T13:44:00-03:00" -> instante em ms, campos do relógio local e deslocamento em minutos
export function lerDataBase(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|([+-])(\d{2}):(\d{2}))$/.exec(iso);
  if (!m) throw new Error(`Data base inválida: ${iso}. Use o formato 2021-11-27T13:44:00-03:00`);
  const [, a, me, d, h, mi, s = '0', z, sinal, oh, om] = m;
  const offset = z === 'Z' ? 0 : (sinal === '-' ? -1 : 1) * (Number(oh) * 60 + Number(om));
  const campos = { ano: +a, mes: +me - 1, dia: +d, hora: +h, minuto: +mi, segundo: +s };
  return { ms: instante(campos, offset), campos, offset };
}

function instante({ ano, mes, dia, hora, minuto, segundo }, offset) {
  return Date.UTC(ano, mes, dia, hora, minuto, segundo) - offset * MIN;
}

// O instante do n-ésimo aniversário de namoro, no mesmo horário local da data base.
export function aniversario(base, n) {
  return instante({ ...base.campos, ano: base.campos.ano + n }, base.offset);
}

// Anos pelo calendário (aniversários completos) e o resto desde o último aniversário.
export function decompor(base, agora) {
  if (agora < base.ms) return { anos: 0, dias: 0, horas: 0, minutos: 0, segundos: 0, ultimo: base.ms, proximo: base.ms };
  let anos = base.campos.ano > 0 ? Math.floor((agora - base.ms) / (365.25 * DIA)) : 0;
  while (anos > 0 && aniversario(base, anos) > agora) anos--;
  while (aniversario(base, anos + 1) <= agora) anos++;
  const ultimo = aniversario(base, anos);
  let resto = agora - ultimo;
  const dias = Math.floor(resto / DIA); resto -= dias * DIA;
  const horas = Math.floor(resto / HORA); resto -= horas * HORA;
  const minutos = Math.floor(resto / MIN); resto -= minutos * MIN;
  const segundos = Math.floor(resto / SEG);
  return { anos, dias, horas, minutos, segundos, ultimo, proximo: aniversario(base, anos + 1) };
}

export function totais(base, agora) {
  const ms = Math.max(0, agora - base.ms);
  return {
    dias: Math.floor(ms / DIA),
    horas: Math.floor(ms / HORA),
    minutos: Math.floor(ms / MIN),
    segundos: Math.floor(ms / SEG),
  };
}

export function contagemRegressiva(alvo, agora) {
  let resto = Math.max(0, alvo - agora);
  const dias = Math.floor(resto / DIA); resto -= dias * DIA;
  const horas = Math.floor(resto / HORA); resto -= horas * HORA;
  const minutos = Math.floor(resto / MIN); resto -= minutos * MIN;
  return { dias, horas, minutos, segundos: Math.floor(resto / SEG) };
}

// Dia da comemoração: do horário exato do aniversário até a meia-noite local daquele dia.
export function emComemoracao(base, agora) {
  const { anos, ultimo } = decompor(base, agora);
  if (anos < 1) return false;
  const c = base.campos;
  const fimDoDia = instante({ ano: c.ano + anos, mes: c.mes, dia: c.dia + 1, hora: 0, minuto: 0, segundo: 0 }, base.offset);
  return agora >= ultimo && agora < fimDoDia;
}

// Data em que se completam N dias juntos e quanto falta (em dias, arredondando para cima).
export function marco(base, nDias, agora) {
  const data = base.ms + nDias * DIA;
  const passou = agora >= data;
  return { nDias, data, passou, faltam: passou ? 0 : Math.ceil((data - agora) / DIA) };
}

export function equivalencia(base, agora, segundosPorVez) {
  return Math.max(0, agora - base.ms) / SEG / segundosPorVez;
}

// Campos do relógio local da data base (para escrever "27/11/2021 às 13:44" em qualquer fuso).
export function camposLocais(ms, offset) {
  const d = new Date(ms + offset * MIN);
  return { ano: d.getUTCFullYear(), mes: d.getUTCMonth(), dia: d.getUTCDate(), hora: d.getUTCHours(), minuto: d.getUTCMinutes() };
}
