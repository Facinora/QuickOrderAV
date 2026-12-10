import { ErroValidacao } from './erros.js';

const ausente = (v) => v === undefined || v === null;
const numeroPositivo = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

function validarCliente(cliente) {
  if (typeof cliente !== 'string' || cliente.trim() === '') {
    throw new ErroValidacao('O cliente deve ser informado.');
  }
}

function validarOpcionais({ tipoCliente, cupom, expresso }) {
  if (!ausente(tipoCliente) && typeof tipoCliente !== 'string') {
    throw new ErroValidacao('O tipo de cliente deve ser um texto.');
  }
  if (!ausente(cupom) && typeof cupom !== 'string') {
    throw new ErroValidacao('O cupom deve ser um texto.');
  }
  if (!ausente(expresso) && typeof expresso !== 'boolean') {
    throw new ErroValidacao('A modalidade de entrega (expresso) deve ser verdadeiro ou falso.');
  }
}

function validarItem(item, posicao) {
  if (item === null || typeof item !== 'object') {
    throw new ErroValidacao(`Item ${posicao}: item inválido.`);
  }
  if (!numeroPositivo(item.preco)) {
    throw new ErroValidacao(`Item ${posicao}: o preço deve ser um número maior que zero.`);
  }
  if (!numeroPositivo(item.quantidade)) {
    throw new ErroValidacao(`Item ${posicao}: a quantidade deve ser um número maior que zero.`);
  }
}

function validarItens(itens) {
  if (!Array.isArray(itens)) throw new ErroValidacao('A lista de itens deve ser informada.');
  if (itens.length === 0) throw new ErroValidacao('O pedido deve possuir pelo menos um item.');
  itens.forEach((item, indice) => validarItem(item, indice + 1));
}

/** Valida os dados de entrada de um pedido. Lança ErroValidacao com mensagem clara. */
export function validarPedido({ cliente, tipoCliente, itens, cupom, expresso }) {
  validarCliente(cliente);
  validarOpcionais({ tipoCliente, cupom, expresso });
  validarItens(itens);
}
