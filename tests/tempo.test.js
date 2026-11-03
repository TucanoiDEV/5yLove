import { describe, it, expect } from 'vitest';
import { lerDataBase, decompor, totais, contagemRegressiva, emComemoracao, marco, aniversario, equivalencia, DIA } from '../src/lib/tempo.js';
import { config } from '../src/config.js';

const base = lerDataBase('2021-11-27T13:44:00-03:00');
const em = (iso) => Date.parse(iso);

describe('data base', () => {
  it('é a mesma do config', () => {
    expect(config.inicio).toBe('2021-11-27T13:44:00-03:00');
  });
  it('vale 16:44 UTC, independente do fuso', () => {
    expect(base.ms).toBe(Date.UTC(2021, 10, 27, 16, 44, 0));
  });
});

describe('anos pelo calendário', () => {
  it('cada aniversário cai em 27/11 às 13:44 de Teresina', () => {
    expect(aniversario(base, 1)).toBe(em('2022-11-27T13:44:00-03:00'));
    expect(aniversario(base, 5)).toBe(em('2026-11-27T13:44:00-03:00'));
  });

  it('não usa blocos de 365 dias (2024 é bissexto)', () => {
    // 4 × 365 dias depois da data base ainda é 26/11/2025 13:44, um dia antes do 4º aniversário
    const quatroBlocos = base.ms + 4 * 365 * DIA;
    expect(new Date(quatroBlocos).toISOString()).toBe('2025-11-26T16:44:00.000Z');
    const r = decompor(base, quatroBlocos);
    expect(r.anos).toBe(3);
    expect(r.dias).toBe(364); // de 27/11/2024 a 26/11/2025 (2025 não é bissexto)
  });
});

describe('casos contra cálculo manual', () => {
  it('29/02/2024 às 12:00 de Teresina', () => {
    // último aniversário: 27/11/2023 13:44. Até 29/02/2024 13:44 são 4 (nov) + 31 (dez) + 31 (jan) + 29 (fev) = 94 dias
    // 12:00 é 1h44 antes de 13:44, então 93 dias e 22h16min
    const r = decompor(base, em('2024-02-29T12:00:00-03:00'));
    expect(r).toMatchObject({ anos: 2, dias: 93, horas: 22, minutos: 16, segundos: 0 });
  });

  it('véspera do aniversário, 26/11/2026 às 13:44', () => {
    // de 27/11/2025 a 26/11/2026: 364 dias (2026 não é bissexto)
    const r = decompor(base, em('2026-11-26T13:44:00-03:00'));
    expect(r).toMatchObject({ anos: 4, dias: 364, horas: 0, minutos: 0, segundos: 0 });
  });

  it('um minuto antes, 27/11/2026 às 13:43', () => {
    const r = decompor(base, em('2026-11-27T13:43:00-03:00'));
    expect(r).toMatchObject({ anos: 4, dias: 364, horas: 23, minutos: 59, segundos: 0 });
    expect(emComemoracao(base, em('2026-11-27T13:43:00-03:00'))).toBe(false);
    expect(contagemRegressiva(r.proximo, em('2026-11-27T13:43:00-03:00'))).toEqual({ dias: 0, horas: 0, minutos: 1, segundos: 0 });
  });

  it('o momento exato, 27/11/2026 às 13:44', () => {
    const r = decompor(base, em('2026-11-27T13:44:00-03:00'));
    expect(r).toMatchObject({ anos: 5, dias: 0, horas: 0, minutos: 0, segundos: 0 });
    expect(emComemoracao(base, em('2026-11-27T13:44:00-03:00'))).toBe(true);
  });

  it('a comemoração vai até 23:59:59 de Teresina e acaba à meia-noite', () => {
    expect(emComemoracao(base, em('2026-11-27T23:59:59-03:00'))).toBe(true);
    expect(emComemoracao(base, em('2026-11-28T00:00:00-03:00'))).toBe(false);
  });

  it('o mesmo instante dá o mesmo resultado escrito em outro fuso', () => {
    expect(decompor(base, em('2026-11-27T16:44:00Z'))).toEqual(decompor(base, em('2026-11-28T01:44:00+09:00')));
  });
});

describe('totais e marcos', () => {
  it('totais em 27/11/2026 13:44: 1826 dias (5 × 365 + 1 de 29/02/2024)', () => {
    const t = totais(base, em('2026-11-27T13:44:00-03:00'));
    expect(t.dias).toBe(1826);
    expect(t.horas).toBe(1826 * 24);
    expect(t.minutos).toBe(1826 * 24 * 60);
    expect(t.segundos).toBe(1826 * 24 * 60 * 60);
  });

  it('1000 dias juntos em 23/08/2024', () => {
    const m = marco(base, 1000, em('2026-11-03T12:00:00-03:00'));
    expect(m.data).toBe(em('2024-08-23T13:44:00-03:00'));
    expect(m.passou).toBe(true);
  });

  it('2000 dias juntos em 20/05/2027, contando os dias que faltam', () => {
    const m = marco(base, 2000, em('2026-11-03T13:44:00-03:00'));
    expect(m.data).toBe(em('2027-05-20T13:44:00-03:00'));
    expect(m.faltam).toBe(198);
  });

  it('equivalência: batimentos a 70 bpm em um dia', () => {
    expect(equivalencia(base, base.ms + DIA, 60 / 70)).toBeCloseTo(100800, 6);
  });
});
