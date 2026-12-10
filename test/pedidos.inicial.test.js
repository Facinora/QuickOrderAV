// Testes iniciais do projeto-base (reconstituídos a partir da descrição do enunciado).
import { describe, it, expect, beforeEach } from 'vitest';
import { criarPedido, listarPedidos, limparPedidos } from '../src/pedidos.js';

describe('testes iniciais do projeto-base', () => {
  beforeEach(() => limparPedidos());

  it('calcula pedido comum válido com frete padrão', () => {
    const r = criarPedido('Ana', 'comum', [{ preco: 50, quantidade: 2 }], null, false);
    expect(r).toEqual({ sucesso: true, total: 110 });
  });

  it('aplica 10% ao cliente premium', () => {
    const r = criarPedido('Bia', 'premium', [{ preco: 100, quantidade: 1 }], null, false);
    expect(r).toEqual({ sucesso: true, total: 100 });
  });

  it('registra o pedido válido', () => {
    criarPedido('Caio', 'comum', [{ preco: 10, quantidade: 1 }], null, true);
    expect(listarPedidos()).toHaveLength(1);
  });
});
