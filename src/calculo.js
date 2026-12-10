// Regras de cálculo do pedido: funções puras, sem estado e sem validação.
export const DESCONTO_PREMIUM = 0.10; // R3
export const DESCONTOS_CUPOM = Object.freeze({ BLACK20: 0.20 }); // R4
export const FRETE_PADRAO = 10; // R5
export const FRETE_EXPRESSO = 25; // R5

export function calcularSubtotal(itens) {
  return itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

/** R3 e R4: descontos não são cumulativos; prevalece o maior. */
export function obterTaxaDesconto(tipoCliente, cupom) {
  const premium = tipoCliente === 'premium' ? DESCONTO_PREMIUM : 0;
  // hasOwn evita que nomes herdados (ex.: 'constructor', 'toString') sejam tratados como cupom
  const doCupom = Object.hasOwn(DESCONTOS_CUPOM, cupom) ? DESCONTOS_CUPOM[cupom] : 0;
  return Math.max(premium, doCupom);
}

/** R5: o frete não sofre desconto. */
export function obterFrete(expresso) {
  return expresso ? FRETE_EXPRESSO : FRETE_PADRAO;
}

/** R6: duas casas decimais, meio centavo para cima, sem ruído de ponto flutuante. */
export function arredondarMoeda(valor) {
  return Math.round(Number(valor.toPrecision(12)) * 100) / 100;
}

export function calcularTotal({ itens, tipoCliente, cupom, expresso }) {
  const subtotal = calcularSubtotal(itens);
  const taxa = obterTaxaDesconto(tipoCliente, cupom);
  const total = subtotal - subtotal * taxa + obterFrete(expresso);
  return arredondarMoeda(total);
}
