// Fachada que preserva o contrato público do módulo legado:
// criarPedido(cliente, tipoCliente, itens, cupom, expresso), listarPedidos(), limparPedidos().
import { criarServicoPedidos } from './servicoPedidos.js';

const servico = criarServicoPedidos();

export const criarPedido = servico.criarPedido;
export const listarPedidos = servico.listarPedidos;
export const limparPedidos = servico.limparPedidos;
export { criarServicoPedidos } from './servicoPedidos.js';
export { ErroValidacao } from './erros.js';
