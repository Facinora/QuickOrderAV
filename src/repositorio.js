// Armazenamento em memória. Cada repositório tem seu próprio estado (sem variável global de módulo)
// e guarda/entrega cópias, para que alterações externas não corrompam os pedidos registrados.
export function criarRepositorioPedidos() {
  const pedidos = [];
  return {
    salvar(pedido) { pedidos.push(structuredClone(pedido)); },
    listar() { return structuredClone(pedidos); },
    limpar() { pedidos.length = 0; },
  };
}
