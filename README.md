# QuickOrder — módulo de pedidos (manutenção e refatoração)

Atividade avaliativa de Engenharia de Software (Prof. Jonathas Walbert).
Autor: João Carlos Baia Vaz — Centro Universitário Meta do Amapá (CEUMAP).

Tipo principal de manutenção: **corretiva** (com refatoração **preventiva** associada).

## Requisitos
- Node.js 18 ou superior (desenvolvido e testado com Node 22)
- npm 9 ou superior

## Instalação e execução
```bash
npm install            # instala o Vitest (e o plugin de cobertura, dependência de desenvolvimento)
npm test               # executa todos os testes (vitest run)
npm run test:coverage  # testes + relatório de cobertura (src/)
```

## Estrutura
```
src/
  pedidos.js          fachada: mantém o contrato público do legado (criarPedido, listarPedidos, limparPedidos)
  servicoPedidos.js   orquestra validação -> cálculo -> registro (repositório injetável)
  validacao.js        regras R1, R2, R7 (lança ErroValidacao com mensagem clara)
  calculo.js          regras R3, R4, R5, R6 (funções puras)
  repositorio.js      armazenamento em memória, sem estado global, com cópias defensivas
  erros.js            ErroValidacao
test/
  pedidos.inicial.test.js   testes iniciais do projeto-base
  caracterizacao.test.js    fixa comportamentos válidos do legado (devem continuar passando)
  regras.test.js            cenários mínimos e regras R1-R7 (vários falham no legado)
  calculo.test.js, validacao.test.js, repositorio.test.js   testes unitários por módulo
docs/legado/pedidos.legacy.js   cópia do código original, apenas para consulta e comparação
evidencias/                     saídas de testes antes/depois, exploração do legado, mutantes, cobertura
```

## Decisões de contrato
- Dados inválidos **lançam `ErroValidacao`** (mensagem em português) e **não registram** o pedido.
- Retorno válido continua `{ sucesso: true, total }`.
- Descontos não cumulativos: prevalece o maior (premium 10% x BLACK20 20%). O frete não recebe desconto.
- Cupom desconhecido não concede desconto (comportamento do legado preservado).
- Total arredondado a duas casas, meio centavo para cima.

## Reproduzir as evidências
```bash
node evidencias/explorar_legado.mjs     # comportamento do código legado
python3 evidencias/mutacao.py           # verificação da força dos testes (mutantes)
git log --oneline                       # histórico: diagnóstico, testes, correções, refatoração
```
