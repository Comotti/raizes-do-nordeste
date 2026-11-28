const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Ambiente reduzido para conferir a ligação entre os scripts sem abrir um navegador.
// Não mede layout, acessibilidade ou comportamento real do DOM.
function criarAplicacao() {
  const campos = {};
  const eventos = {};
  const armazenamento = new Map();
  const documento = {
    body: {},
    getElementById(id) {
      if (!campos[id]) campos[id] = { value: '', checked: false, innerHTML: '', focus() {} };
      return campos[id];
    },
    addEventListener(nome, funcao) { eventos[nome] = funcao; }
  };
  const contexto = vm.createContext({
    document: documento,
    window: { addEventListener(nome, funcao) { eventos[nome] = funcao; } },
    location: { hash: '#cardapio' },
    history: { replaceState() {} },
    localStorage: {
      getItem: chave => armazenamento.get(chave) ?? null,
      setItem: (chave, valor) => armazenamento.set(chave, valor),
      removeItem: chave => armazenamento.delete(chave)
    },
    setTimeout: funcao => funcao(),
    confirm: () => true,
    alert() {}
  });

  for (const arquivo of ['dados', 'regras', 'pagamento', 'telas', 'app']) {
    const codigo = fs.readFileSync(path.join(__dirname, '../js', arquivo + '.js'), 'utf8');
    vm.runInContext(codigo, contexto);
  }
  return {
    executar: codigo => vm.runInContext(codigo, contexto),
    campo: id => documento.getElementById(id),
    abrir(rota) {
      contexto.location.hash = '#' + rota;
      eventos.hashchange();
      return documento.getElementById('conteudo').innerHTML;
    },
    clicar(acao, id) {
      eventos.click({ target: { closest: () => ({ dataset: { acao, id } }) } });
    },
    mudar(campo) { eventos.change({ target: campo }); }
  };
}

const aguardarPagamento = () => new Promise(resolver => setImmediate(resolver));

test('as oito rotas montam suas telas', () => {
  const app = criarAplicacao();
  for (const rota of ['cardapio', 'carrinho', 'checkout', 'pedido', 'conta', 'login', 'operacao', 'promocoes']) {
    assert.match(app.abrir(rota), /<h1>/);
  }
});

test('adicionar item, calcular cupom e montar pagamento', () => {
  const app = criarAplicacao();
  app.clicar('adicionar', '1');
  app.clicar('aumentar', '1');
  app.abrir('carrinho');
  app.campo('codigo-cupom').value = 'SABOR10';
  app.clicar('aplicar-cupom');
  assert.equal(app.executar('calcularCarrinho().total'), 2160);
  assert.match(app.abrir('checkout'), /21,60/);
});

test('recusa e falha não esvaziam o carrinho', async () => {
  const app = criarAplicacao();
  app.clicar('adicionar', '1');
  app.abrir('checkout');
  for (const resultado of ['no', 'err']) {
    app.mudar({ dataset: { acao: 'simular-resultado' }, value: resultado });
    app.clicar('pagar');
    await aguardarPagamento();
    assert.equal(app.executar('estado.pedidos.length'), 0);
    assert.equal(app.executar('estado.carrinho[1]'), 1);
    assert.equal(app.executar('estado.processandoPagamento'), false);
  }
});

test('cadastro, pagamento único, preparo, retirada e pontos', async () => {
  const app = criarAplicacao();
  app.abrir('conta');
  app.campo('nome-cadastro').value = 'Pessoa Teste';
  app.campo('email-cadastro').value = 'teste@example.invalid';
  app.clicar('cadastrar');
  assert.equal(app.executar('estado.usuario'), null);
  app.campo('aceite-cadastro').checked = true;
  app.clicar('cadastrar');
  assert.equal(app.executar('estado.usuario.marketing'), false);
  app.clicar('adicionar', '1');
  app.abrir('checkout');
  app.clicar('pagar');
  app.clicar('pagar');
  await aguardarPagamento();
  assert.equal(app.executar('estado.pedidos.length'), 1);
  assert.match(app.abrir('pedido'), /RN-1001/);
  app.abrir('operacao');
  app.clicar('trocar-perfil', 'cozinha');
  app.clicar('avancar-pedido', 'RN-1001');
  app.clicar('avancar-pedido', 'RN-1001');
  app.clicar('trocar-perfil', 'atendente');
  app.clicar('avancar-pedido', 'RN-1001');
  app.clicar('avancar-pedido', 'RN-1001');
  assert.equal(app.executar('estado.usuario.pontos'), 12);
  assert.equal(app.executar('estado.pedidos[0].etapa'), 3);
  assert.match(app.abrir('conta'), /12 pontos/);
});

test('troca para totem encerra a sessão anterior', () => {
  const app = criarAplicacao();
  app.clicar('adicionar', '1');
  app.mudar({ id: 'canal-atendimento', dataset: {}, value: 'totem' });
  assert.equal(app.executar('Object.keys(estado.carrinho).length'), 0);
  assert.equal(app.executar('localStorage.getItem("rn:v1")'), null);
  assert.match(app.abrir('operacao'), /indisponível no Totem/);
  app.clicar('encerrar-atendimento');
  assert.equal(app.executar('estado.contas.length'), 0);
});
