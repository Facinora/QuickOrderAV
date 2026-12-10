// Testes de CARACTERIZAÇÃO: fixam comportamentos válidos do legado que devem ser preservados.
// Oráculo: valores calculados à mão a partir das regras R3–R6 (não pela implementação).
import { describe, it, expect, beforeEach } from 'vitest';
import { criarPedido, listarPedidos, limparPedidos } from '../src/pedidos.js';

const ITENS = () => [{ preco: 50, quantidade: 2 }, { preco: 30, quantidade: 1 }]; // subtotal 130

describe('caracterização do comportamento válido (deve passar no legado e na versão final)', () => {
  beforeEach(() => limparPedidos());

  it('pedido comum com frete padrão: 130 + 10 = 140', () => {
    expect(criarPedido('Ana', 'comum', ITENS(), null, false)).toEqual({ sucesso: true, total: 140 });
  });

  it('cliente premium recebe 10%: 130 * 0,9 + 10 = 127', () => {
    expect(criarPedido('Bia', 'premium', ITENS(), null, false)).toEqual({ sucesso: true, total: 127 });
  });

  it('cupom BLACK20 sozinho concede 20%: 130 * 0,8 + 10 = 114', () => {
    expect(criarPedido('Caio', 'comum', ITENS(), 'BLACK20', false)).toEqual({ sucesso: true, total: 114 });
  });

  it('frete expresso custa 25: 130 + 25 = 155', () => {
    expect(criarPedido('Dani', 'comum', ITENS(), null, true)).toEqual({ sucesso: true, total: 155 });
  });

  it('o desconto incide sobre os itens e não sobre o frete (premium expresso: 117 + 25 = 142)', () => {
    expect(criarPedido('Eva', 'premium', ITENS(), null, true).total).toBe(142);
  });

  it('o retorno de um pedido válido contém exatamente sucesso e total', () => {
    expect(Object.keys(criarPedido('Fábio', 'comum', ITENS(), null, false)).sort()).toEqual(['sucesso', 'total']);
  });

  it('um pedido válido é registrado com cliente, tipo, itens, cupom, expresso e total', () => {
    criarPedido('Gil', 'premium', ITENS(), 'BLACK20', true);
    const [p] = listarPedidos();
    expect(listarPedidos()).toHaveLength(1);
    expect(p).toMatchObject({ cliente: 'Gil', tipoCliente: 'premium', cupom: 'BLACK20', expresso: true });
    expect(p.itens).toEqual(ITENS());
  });

  it('cupom desconhecido não concede desconto (comportamento atual mantido: 130 + 10 = 140)', () => {
    expect(criarPedido('Hana', 'comum', ITENS(), 'PROMO10', false).total).toBe(140);
  });
});
