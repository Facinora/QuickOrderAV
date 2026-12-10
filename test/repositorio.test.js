// Testes do repositório e do serviço: isolamento de estado e independência entre testes.
import { describe, it, expect } from 'vitest';
import { criarRepositorioPedidos } from '../src/repositorio.js';
import { criarServicoPedidos } from '../src/servicoPedidos.js';

describe('repositório', () => {
  it('instâncias diferentes não compartilham estado', () => {
    const a = criarRepositorioPedidos();
    const b = criarRepositorioPedidos();
    a.salvar({ total: 1 });
    expect(a.listar()).toHaveLength(1);
    expect(b.listar()).toHaveLength(0);
  });

  it('guarda cópias: mutar o objeto salvo ou o resultado de listar não afeta o armazenamento', () => {
    const repo = criarRepositorioPedidos();
    const original = { itens: [{ preco: 1 }] };
    repo.salvar(original);
    original.itens[0].preco = 99;
    repo.listar()[0].itens[0].preco = 77;
    expect(repo.listar()[0].itens[0].preco).toBe(1);
  });
});

describe('serviço com repositório injetado', () => {
  it('registra apenas pedidos válidos e permite espiar o repositório injetado', () => {
    const repo = criarRepositorioPedidos();
    const servico = criarServicoPedidos({ repositorio: repo });
    servico.criarPedido('Ana', 'comum', [{ preco: 20, quantidade: 1 }], null, false);
    expect(() => servico.criarPedido('Ana', 'comum', [], null, false)).toThrow();
    expect(repo.listar()).toHaveLength(1);
    expect(repo.listar()[0].total).toBe(30);
  });

  it('dois serviços independentes não se contaminam (ordem de execução irrelevante)', () => {
    const s1 = criarServicoPedidos();
    const s2 = criarServicoPedidos();
    s1.criarPedido('Ana', 'comum', [{ preco: 20, quantidade: 1 }], null, false);
    expect(s2.listarPedidos()).toHaveLength(0);
  });
});
