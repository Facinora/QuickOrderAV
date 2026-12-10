// Testes unitários da validação: cada regra isolada, com mensagem verificável.
import { describe, it, expect } from 'vitest';
import { validarPedido } from '../src/validacao.js';
import { ErroValidacao } from '../src/erros.js';

const base = () => ({ cliente: 'Ana', tipoCliente: 'comum', itens: [{ preco: 10, quantidade: 1 }], cupom: null, expresso: false });

describe('validarPedido', () => {
  it('aceita um pedido válido, inclusive com opcionais ausentes e quantidade fracionária', () => {
    expect(() => validarPedido(base())).not.toThrow();
    expect(() => validarPedido({ cliente: 'Ana', itens: [{ preco: 0.01, quantidade: 0.5 }] })).not.toThrow();
  });

  it('lança ErroValidacao (não um TypeError genérico) com mensagem específica', () => {
    const chamada = () => validarPedido({ ...base(), itens: [] });
    expect(chamada).toThrow(ErroValidacao);
    expect(chamada).toThrow('O pedido deve possuir pelo menos um item.');
  });

  it('indica a posição do item inválido', () => {
    const itens = [{ preco: 10, quantidade: 1 }, { preco: 10, quantidade: 1 }, { preco: -1, quantidade: 1 }];
    expect(() => validarPedido({ ...base(), itens })).toThrow('Item 3: o preço deve ser um número maior que zero.');
  });

  it.each([
    ['preço zero', { preco: 0, quantidade: 1 }],
    ['preço negativo', { preco: -0.01, quantidade: 1 }],
    ['preço NaN', { preco: NaN, quantidade: 1 }],
    ['preço texto', { preco: '5', quantidade: 1 }],
    ['quantidade zero', { preco: 5, quantidade: 0 }],
    ['quantidade negativa', { preco: 5, quantidade: -1 }],
    ['quantidade Infinity', { preco: 5, quantidade: Infinity }],
    ['quantidade ausente', { preco: 5 }],
    ['item sem campos', {}],
  ])('rejeita %s', (_n, item) => {
    expect(() => validarPedido({ ...base(), itens: [item] })).toThrow(ErroValidacao);
  });
});
