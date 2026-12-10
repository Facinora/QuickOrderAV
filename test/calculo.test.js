// Testes unitários isolados das regras de cálculo (funções puras). Oráculos feitos à mão.
import { describe, it, expect } from 'vitest';
import { calcularSubtotal, obterTaxaDesconto, obterFrete, arredondarMoeda, calcularTotal } from '../src/calculo.js';

describe('calcularSubtotal', () => {
  it('soma preço × quantidade: 2×50 + 1×30 = 130', () => {
    expect(calcularSubtotal([{ preco: 50, quantidade: 2 }, { preco: 30, quantidade: 1 }])).toBe(130);
  });
});

describe('obterTaxaDesconto (R3, R4)', () => {
  it.each([
    ['comum sem cupom', 'comum', undefined, 0],
    ['premium sem cupom', 'premium', null, 0.10],
    ['comum com BLACK20', 'comum', 'BLACK20', 0.20],
    ['premium com BLACK20: prevalece o maior, sem acumular', 'premium', 'BLACK20', 0.20],
    ['cupom desconhecido não concede desconto', 'comum', 'XYZ', 0],
    ['premium com cupom desconhecido mantém 10%', 'premium', 'XYZ', 0.10],
    ['nome de propriedade herdada não é cupom', 'comum', 'toString', 0],
  ])('%s', (_n, tipo, cupom, esperado) => {
    expect(obterTaxaDesconto(tipo, cupom)).toBe(esperado);
  });
});

describe('obterFrete (R5)', () => {
  it('padrão custa 10 e expresso custa 25', () => {
    expect(obterFrete(false)).toBe(10);
    expect(obterFrete(undefined)).toBe(10);
    expect(obterFrete(true)).toBe(25);
  });
});

describe('arredondarMoeda (R6)', () => {
  it.each([
    [11.005, 11.01], [63.973, 63.97], [2.675, 2.68], [0.1 + 0.2, 0.3], [1.004, 1], [100, 100], [10.995, 11],
  ])('%s → %s', (entrada, esperado) => {
    expect(arredondarMoeda(entrada)).toBe(esperado);
  });
});

describe('calcularTotal', () => {
  const itens = [{ preco: 50, quantidade: 2 }, { preco: 30, quantidade: 1 }];
  it.each([
    ['comum padrão', 'comum', null, false, 140],
    ['premium padrão', 'premium', null, false, 127],
    ['BLACK20 padrão', 'comum', 'BLACK20', false, 114],
    ['premium + BLACK20 padrão', 'premium', 'BLACK20', false, 114],
    ['comum expresso', 'comum', null, true, 155],
    ['premium + BLACK20 expresso', 'premium', 'BLACK20', true, 129],
  ])('%s = %s', (_n, tipo, cupom, expresso, esperado) => {
    expect(calcularTotal({ itens, tipoCliente: tipo, cupom, expresso })).toBe(esperado);
  });
});
