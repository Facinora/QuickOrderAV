/** Erro lançado quando os dados de um pedido violam as regras de negócio (R1, R2, R7). */
export class ErroValidacao extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroValidacao';
  }
}
