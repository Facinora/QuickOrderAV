import { validarPedido } from './validacao.js';
import { calcularTotal } from './calculo.js';
import { criarRepositorioPedidos } from './repositorio.js';

/** Orquestra validação → cálculo → registro. O repositório pode ser injetado (testes isolados). */
export function criarServicoPedidos({ repositorio = criarRepositorioPedidos() } = {}) {
  return {
    criarPedido(cliente, tipoCliente, itens, cupom, expresso) {
      validarPedido({ cliente, tipoCliente, itens, cupom, expresso });
      const total = calcularTotal({ itens, tipoCliente, cupom, expresso });
      repositorio.salvar({ cliente, tipoCliente, itens, cupom, expresso, total });
      return { sucesso: true, total };
    },
    listarPedidos: () => repositorio.listar(),
    limparPedidos: () => repositorio.limpar(),
  };
}
