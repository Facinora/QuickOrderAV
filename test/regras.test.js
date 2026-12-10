// Testes das REGRAS DE NEGÓCIO R1–R7. Oráculos derivados do enunciado, calculados à mão.
// Vários destes testes FALHAM no código legado: revelam os defeitos diagnosticados.
import { describe, it, expect, beforeEach } from 'vitest';
import { criarPedido, listarPedidos, limparPedidos } from '../src/pedidos.js';

const ITENS = () => [{ preco: 50, quantidade: 2 }, { preco: 30, quantidade: 1 }]; // subtotal 130

describe('cenários mínimos do enunciado', () => {
  beforeEach(() => limparPedidos());

  it('pedido comum válido: subtotal 130 + frete padrão 10 = 140 (R5)', () => {
    expect(criarPedido('Ana', 'comum', ITENS(), null, false).total).toBe(140);
  });

  it('cliente premium: 10% de desconto → 117 + 10 = 127 (R3)', () => {
    expect(criarPedido('Bia', 'premium', ITENS(), null, false).total).toBe(127);
  });

  it('cupom BLACK20: 20% de desconto → 104 + 10 = 114 (R4)', () => {
    expect(criarPedido('Caio', 'comum', ITENS(), 'BLACK20', false).total).toBe(114);
  });

  it('premium + BLACK20: aplica somente o MAIOR desconto (20%) → 114, e não 103,60 (R4)', () => {
    expect(criarPedido('Dani', 'premium', ITENS(), 'BLACK20', false).total).toBe(114);
  });

  it('premium expresso com BLACK20: 104 + 25 = 129 (R4 + R5)', () => {
    expect(criarPedido('Dani', 'premium', ITENS(), 'BLACK20', true).total).toBe(129);
  });

  it('pedido vazio é rejeitado com erro claro e nenhum registro é criado (R1, R7)', () => {
    expect(() => criarPedido('Eva', 'comum', [], null, false)).toThrow(/pelo menos um item/i);
    expect(listarPedidos()).toHaveLength(0);
  });

  it.each([
    ['preço zero', { preco: 0, quantidade: 1 }, /preço/i],
    ['preço negativo', { preco: -50, quantidade: 1 }, /preço/i],
    ['quantidade zero', { preco: 50, quantidade: 0 }, /quantidade/i],
    ['quantidade negativa', { preco: 50, quantidade: -2 }, /quantidade/i],
  ])('item inválido (%s) é rejeitado sem registrar pedido (R2, R7)', (_nome, item, mensagem) => {
    expect(() => criarPedido('Fábio', 'comum', [{ preco: 10, quantidade: 1 }, item], null, false)).toThrow(mensagem);
    expect(listarPedidos()).toHaveLength(0);
  });
});

describe('arredondamento monetário (R6)', () => {
  beforeEach(() => limparPedidos());

  it('arredonda para duas casas: 19,99 × 3 = 59,97; premium → 53,973; + 10 = 63,973 → 63,97', () => {
    expect(criarPedido('Gil', 'premium', [{ preco: 19.99, quantidade: 3 }], null, false).total).toBe(63.97);
  });

  it('meio centavo arredonda para cima: 1,005 + 10 = 11,005 → 11,01 (o legado devolve 11,00)', () => {
    expect(criarPedido('Hana', 'comum', [{ preco: 1.005, quantidade: 1 }], null, false).total).toBe(11.01);
  });
});

describe('dados inválidos produzem erro claro e não registram pedido (R7)', () => {
  beforeEach(() => limparPedidos());
  const ok = () => [{ preco: 10, quantidade: 1 }];

  it.each([
    ['itens indefinido', () => criarPedido('Ana', 'comum', undefined, null, false), /itens/i],
    ['itens que não é lista', () => criarPedido('Ana', 'comum', 'abc', null, false), /itens/i],
    ['item nulo', () => criarPedido('Ana', 'comum', [null], null, false), /item/i],
    ['preço em texto', () => criarPedido('Ana', 'comum', [{ preco: '10', quantidade: 1 }], null, false), /preço/i],
    ['preço NaN', () => criarPedido('Ana', 'comum', [{ preco: NaN, quantidade: 1 }], null, false), /preço/i],
    ['preço infinito', () => criarPedido('Ana', 'comum', [{ preco: Infinity, quantidade: 1 }], null, false), /preço/i],
    ['quantidade em texto', () => criarPedido('Ana', 'comum', [{ preco: 10, quantidade: '2' }], null, false), /quantidade/i],
    ['cliente vazio', () => criarPedido('  ', 'comum', ok(), null, false), /cliente/i],
    ['tipo de cliente numérico', () => criarPedido('Ana', 42, ok(), null, false), /tipo de cliente/i],
    ['cupom numérico', () => criarPedido('Ana', 'comum', ok(), 20, false), /cupom/i],
    ['modalidade de entrega em texto', () => criarPedido('Ana', 'comum', ok(), null, 'expresso'), /entrega/i],
  ])('%s', (_nome, chamada, mensagem) => {
    expect(chamada).toThrow(mensagem);
    expect(listarPedidos()).toHaveLength(0);
  });
});

describe('cupom inexistente não gera total inválido', () => {
  beforeEach(() => limparPedidos());
  it.each(['constructor', 'toString', '__proto__', 'black20', ''])("cupom '%s' não concede desconto: 130 + 10 = 140", (cupom) => {
    expect(criarPedido('Ana', 'comum', [{ preco: 130, quantidade: 1 }], cupom, false).total).toBe(140);
  });
});

describe('estado e efeitos colaterais', () => {
  beforeEach(() => limparPedidos());

  it('alterar os itens depois da criação não altera o pedido registrado', () => {
    const itens = [{ preco: 10, quantidade: 1 }];
    criarPedido('Ana', 'comum', itens, null, false);
    itens[0].preco = 9999;
    expect(listarPedidos()[0].itens[0].preco).toBe(10);
  });

  it('alterar a lista devolvida por listarPedidos não altera o armazenamento', () => {
    criarPedido('Ana', 'comum', [{ preco: 10, quantidade: 1 }], null, false);
    listarPedidos().pop();
    expect(listarPedidos()).toHaveLength(1);
  });

  it('limparPedidos zera o armazenamento, e os testes não dependem da ordem de execução', () => {
    criarPedido('Ana', 'comum', [{ preco: 10, quantidade: 1 }], null, false);
    limparPedidos();
    expect(listarPedidos()).toHaveLength(0);
  });
});
