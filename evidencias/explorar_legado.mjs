// Exploração do comportamento do código LEGADO (engenharia reversa por observação).
import { criarPedido, listarPedidos, limparPedidos } from '../docs/legado/pedidos.legacy.js';
const tenta = (rotulo, fn) => {
  try { console.log(rotulo.padEnd(52), '=>', JSON.stringify(fn())); }
  catch (e) { console.log(rotulo.padEnd(52), '=> EXCEÇÃO:', e.constructor.name + ':', e.message); }
};
limparPedidos();
tenta('pedido vazio (R1)', () => criarPedido('Ana', 'comum', [], null, false));
tenta('preço negativo (R2)', () => criarPedido('Ana', 'comum', [{ preco: -50, quantidade: 1 }], null, false));
tenta('quantidade zero (R2)', () => criarPedido('Ana', 'comum', [{ preco: 50, quantidade: 0 }], null, false));
tenta('preço como texto "abc" (R2/R7)', () => criarPedido('Ana', 'comum', [{ preco: 'abc', quantidade: 1 }], null, false));
tenta('itens indefinido (R7)', () => criarPedido('Ana', 'comum', undefined, null, false));
tenta('premium + BLACK20, subtotal 130 (R4: esperado 114)', () => criarPedido('Bia', 'premium', [{ preco: 130, quantidade: 1 }], 'BLACK20', false));
tenta('só BLACK20, subtotal 130 (esperado 114)', () => criarPedido('Bia', 'comum', [{ preco: 130, quantidade: 1 }], 'BLACK20', false));
tenta('arredondamento 1,005 + frete (R6: esperado 11.01)', () => criarPedido('Caio', 'comum', [{ preco: 1.005, quantidade: 1 }], null, false));
console.log('\nPedidos registrados após as chamadas acima (R1/R2/R7 exigem 0 registros inválidos):', listarPedidos().length);
console.log(JSON.stringify(listarPedidos().map(p => ({ itens: p.itens.length, total: p.total }))));
const itens = [{ preco: 10, quantidade: 1 }];
criarPedido('Dani', 'comum', itens, null, false);
itens[0].preco = 9999; // alteração externa
console.log('Estado compartilhado: preço do item armazenado após mutação externa =', listarPedidos().at(-1).itens[0].preco);
