const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

// Cada cenário começa com um estado vazio para não depender do teste anterior.
function criarAmbiente() {
  const contexto = vm.createContext({
    localStorage: {
      getItem: () => null,
      setItem() {},
      removeItem() {}
    },
    setTimeout: executar => executar()
  });

  for (const arquivo of ['dados', 'regras', 'pagamento']) {
    const codigo = fs.readFileSync(path.join(__dirname, '../js', arquivo + '.js'), 'utf8');
    vm.runInContext(codigo, contexto);
  }
  return codigo => vm.runInContext(codigo, contexto);
}

const cenarios = [
  ['carrinho vazio', 'calcularCarrinho().total', 0],
  ['produto disponível', 'produtoDisponivel(buscarProduto(1))', true],
  ['produto restrito', 'estado.unidadeId="car"; produtoDisponivel(buscarProduto(2))', false],
  ['sazonal indisponível', 'produtoDisponivel(buscarProduto(5))', false],
  ['quantidade e total', 'estado.carrinho={1:2}; calcularCarrinho().total', 2400],
  ['cupom válido', 'estado.carrinho={1:2}; estado.beneficio="cupom"; calcularCarrinho().total', 2160],
  ['cupom abaixo do mínimo', 'estado.carrinho={1:1}; estado.beneficio="cupom"; !!calcularCarrinho().erro', true],
  ['limite de desconto', 'estado.carrinho={1:20}; estado.beneficio="cupom"; calcularCarrinho().desconto', 1200],
  ['pontos insuficientes', 'estado.carrinho={1:1}; estado.usuario={pontos:99}; estado.beneficio="pts"; !!calcularCarrinho().erro', true],
  ['resgate válido', 'estado.carrinho={1:1}; estado.usuario={pontos:100}; estado.beneficio="pts"; calcularCarrinho().total', 700]
];

for (const [nome, codigo, esperado] of cenarios) {
  test(nome, () => {
    const executar = criarAmbiente();
    assert.equal(executar(codigo), esperado);
  });
}

test('pagamento aprovado', async () => {
  assert.equal(await criarAmbiente()('solicitarPagamento("ok")'), true);
});

test('pagamento recusado', async () => {
  assert.equal(await criarAmbiente()('solicitarPagamento("no")'), false);
});

test('falha do provedor', async () => {
  await assert.rejects(criarAmbiente()('solicitarPagamento("err")'), { message: 'timeout' });
});
