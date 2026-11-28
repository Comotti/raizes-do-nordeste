// Navegação, eventos e fluxo do pedido.

// Atualiza o menu junto com a tela para o contador do carrinho não ficar desatualizado.
function atualizarTela() {
  document.body.className = 'canal-' + estado.canal;
  document.getElementById('canal-atendimento').value = estado.canal;
  montarMenu();

  const telas = {
    cardapio: montarCardapio,
    carrinho: montarCarrinho,
    checkout: montarPagamento,
    pedido: montarPedidos,
    conta: montarConta,
    login: montarLogin,
    operacao: () => estado.canal === 'totem' ? '<h1>Operação indisponível no Totem</h1>' : montarOperacao(),
    promocoes: montarPromocoes
  };
  const naoEncontrada = () => `<h1>Página não encontrada</h1><p><a href="#cardapio">Voltar ao cardápio</a></p>`;

  document.getElementById('conteudo').innerHTML = (telas[obterRotaAtual()] || naoEncontrada)();
}

// Enquanto o pagamento está em andamento, não deixa o usuário sair da tela.
window.addEventListener('hashchange', () => {
  if (estado.processandoPagamento) {
    history.replaceState(null, '', '#checkout');
    return;
  }
  estado.mensagem = null;
  atualizarTela();
  document.getElementById('conteudo').focus();
});

function atualizarCarrinho() {
  estado.mensagem = null;
  salvarCarrinho();
  atualizarTela();
}

// Fluxo de pagamento: pede ao serviço simulado e trata os três resultados.
function realizarPagamento() {
  // 1. Bloqueio uma segunda cobrança enquanto a primeira está em andamento.
  if (estado.processandoPagamento) return;
  const resumo = calcularCarrinho();
  if (!resumo.itens.length || resumo.erro) return;

  estado.processandoPagamento = true;
  estado.mensagem = null;
  atualizarTela();

  // 2. O provedor é simulado, mas a interface aguarda a resposta antes de criar o pedido.
  solicitarPagamento(estado.resultadoSimulado)
    .then(aprovado => {
      estado.processandoPagamento = false;

      // 3. Se a cobrança for recusada, mantenho o carrinho para uma nova tentativa.
      if (!aprovado) {
        estado.mensagem = { tipo: 'erro', texto: 'Pagamento recusado pelo provedor. Seu carrinho foi mantido: troque a forma de pagamento e tente de novo.' };
        atualizarTela();
        return;
      }

      // 4. Só registro o pedido quando a cobrança for aprovada.
      const id = 'RN-' + (++estado.numeroPedido);
      const unidade = unidades.find(unidade => unidade.id === estado.unidadeId).nome;
      const pedido = {
        id,
        unidade: unidade,
        historico: [{ status: 0, horario: new Date().toISOString() }],
        itens: resumo.itens.map(item => item.quantidade + '× ' + item.produto.nome).join(', '),
        total: resumo.total,
        formaPagamento: estado.formaPagamento,
        etapa: 0,
        pontosAReceber: estado.usuario ? Math.floor(resumo.total / 100) : 0,   // pontos que entram na retirada
        titular: estado.usuario
      };

      // 5. O resgate só é descontado depois da aprovação. Os pontos novos entram na retirada.
      if (estado.beneficio === 'pts' && estado.usuario) estado.usuario.pontos -= 100;

      // 6. Com o pedido registrado, limpo o carrinho e abro o acompanhamento.
      estado.pedidos.push(pedido);
      estado.ultimoPedidoId = id;
      estado.carrinho = {};
      estado.beneficio = null;
      estado.avisoCupom = '';
      salvarCarrinho();
      navegarPara('pedido');
    })
    .catch(() => {
      // Se o provedor falhar, libero a tela sem descartar os itens.
      estado.processandoPagamento = false;
      estado.mensagem = { tipo: 'erro', texto: 'O provedor de pagamento não respondeu. Na simulação, nenhum pedido foi criado. Em produção, consulte o status antes de tentar novamente.' };
      atualizarTela();
    });
}

// Cliques: cada botão traz a ação em data-acao.
document.addEventListener('click', evento => {
  // O atalho de teclado não muda a rota do cardápio.
  if (evento.target.id === 'atalho-conteudo') {
    evento.preventDefault();
    document.getElementById('conteudo').focus();
    return;
  }

  const botao = evento.target.closest('button[data-acao]');
  if (!botao || botao.disabled) return;
  const acao = botao.dataset.acao;
  const id = botao.dataset.id;

  if (estado.processandoPagamento && acao !== 'pagar') return;

  if (acao === 'adicionar') {
    const produto = buscarProduto(id);
    if (!produtoDisponivel(produto)) return;
    if ((estado.carrinho[id] || 0) >= 99) { alert('Limite de 99 unidades por item.'); return; }
    estado.carrinho[id] = Math.min(99, (estado.carrinho[id] || 0) + 1);
    atualizarCarrinho();

  } else if (acao === 'aumentar') {
    if (estado.carrinho[id] >= 99) { alert('Limite de 99 unidades por item.'); return; }
    estado.carrinho[id] = Math.min(99, estado.carrinho[id] + 1);
    atualizarCarrinho();

  } else if (acao === 'diminuir') {
    estado.carrinho[id]--;
    if (estado.carrinho[id] < 1) delete estado.carrinho[id];
    atualizarCarrinho();

  } else if (acao === 'remover') {
    delete estado.carrinho[id];
    atualizarCarrinho();

  } else if (acao === 'filtrar-categoria') {
    estado.categoria = id;
    atualizarTela();

  } else if (acao === 'aplicar-cupom') {
    const codigo = (document.getElementById('codigo-cupom').value || '').trim().toUpperCase();
    if (codigo === 'SABOR10') {
      estado.avisoCupom = '';
      estado.beneficio = 'cupom';
    } else {
      estado.avisoCupom = codigo ? 'Cupom inválido ou expirado. Confira o código e tente de novo.' : 'Digite o código do cupom.';
    }
    atualizarTela();

  } else if (acao === 'resgatar-pontos') {
    if (!estado.usuario) estado.avisoCupom = 'Entre na sua conta para usar pontos.';
    else if (estado.usuario.pontos < 100) estado.avisoCupom = 'Saldo insuficiente: você tem ' + estado.usuario.pontos + ' pontos e a recompensa custa 100.';
    else { estado.beneficio = 'pts'; estado.avisoCupom = ''; }
    atualizarTela();

  } else if (acao === 'remover-beneficio') {
    estado.beneficio = null;
    estado.avisoCupom = '';
    atualizarTela();

  } else if (acao === 'pagar') {
    realizarPagamento();

  } else if (acao === 'avancar-pedido') {
    // A cozinha marca o preparo; só o atendente confirma a retirada.
    const pedido = estado.pedidos.find(registro => registro.id === id);
    const permitido = pedido && ((estado.perfilOperacao === 'cozinha' && pedido.etapa < 2) || (estado.perfilOperacao === 'atendente' && pedido.etapa === 2));
    if (permitido) {
      pedido.etapa++;
      pedido.historico.push({ status: pedido.etapa, horario: new Date().toISOString() });
      // Credito os pontos aqui, e não no pagamento, para não premiar pedidos não retirados.
      if (pedido.etapa === 3 && pedido.titular && !pedido.pontosCreditados) {
        pedido.titular.pontos += pedido.pontosAReceber;
        pedido.pontosCreditados = 1;
      }
    }
    atualizarTela();

  } else if (acao === 'trocar-perfil') {
    estado.perfilOperacao = id;
    atualizarTela();

  } else if (acao === 'entrar') {
    const email = document.getElementById('email-login').value.trim().toLowerCase();
    const conta = estado.contas.find(registro => registro.email === email);
    if (!conta) {
      document.getElementById('erro-acesso').textContent = 'Conta não encontrada nesta sessão.';
      return;
    }
    estado.usuario = conta;
    navegarPara('conta');

  } else if (acao === 'cadastrar') {
    const nome = document.getElementById('nome-cadastro').value.trim();
    const email = document.getElementById('email-cadastro').value.trim();
    const aceitou = document.getElementById('aceite-cadastro').checked;     // consentimento obrigatório
    const erro = document.getElementById('erro-acesso');

    const problema = !nome ? 'Informe um nome.'
      : !/^\S+@\S+\.\S+$/.test(email) ? 'Informe um e-mail no formato nome@dominio.com.'
      : !aceitou ? 'Para criar a conta, marque o consentimento obrigatório.'
      : '';
    if (problema) {
      erro.innerHTML = `<p class="aviso erro">${problema}</p>`;
      return;
    }
    if (estado.contas.some(registro => registro.email === email.toLowerCase())) {
      erro.textContent = 'E-mail já cadastrado. Entre na conta.';
      return;
    }
    estado.usuario = { nome, email: email.toLowerCase(), pontos: 0, marketing: document.getElementById('aceite-promocoes').checked };
    estado.contas.push(estado.usuario);
    atualizarTela();

  } else if (acao === 'sair') {
    estado.usuario = null;
    if (estado.beneficio === 'pts') estado.beneficio = null;
    atualizarTela();

  } else if (acao === 'excluir-conta') {
    // Retiro a conta e os pedidos ligados a ela da memória desta sessão.
    estado.contas = estado.contas.filter(conta => conta !== estado.usuario);
    estado.pedidos = estado.pedidos.filter(pedido => pedido.titular !== estado.usuario);
    estado.usuario = null;
    estado.beneficio = null;
    atualizarTela();

  } else if (acao === 'creditar-pontos-teste') {
    estado.usuario.pontos += 120;      // atalho só para facilitar a demonstração
    atualizarTela();

  } else if (acao === 'encerrar-atendimento') {
    // encerra o atendimento do totem e limpa tudo
    if (Object.keys(estado.carrinho).length && !confirm('Encerrar e apagar o atendimento atual?')) return;
    Object.assign(estado, { carrinho: {}, beneficio: null, usuario: null, contas: [], perfilOperacao: 'cliente', pedidos: [], mensagem: null, busca: '', categoria: 'Todos' });
    salvarCarrinho();
    navegarPara('cardapio');
    atualizarTela();
  }
});

// Selects e caixas de seleção.
document.addEventListener('change', evento => {
  const campo = evento.target;
  const acao = campo.dataset.acao;

  // troca de canal (App, Web, Totem)
  if (campo.id === 'canal-atendimento') {
    if (estado.processandoPagamento) { campo.value = estado.canal; return; }
    const anterior = estado.canal;
    estado.canal = campo.value;
    if (estado.canal === 'totem' || anterior === 'totem') {
      if (Object.keys(estado.carrinho).length && !confirm('Entrar no modo Totem apaga o carrinho. Continuar?')) {
        estado.canal = anterior;
      } else {
        Object.assign(estado, { carrinho: {}, beneficio: null, usuario: null, contas: [], perfilOperacao: 'cliente', pedidos: [] });
      }
    }
    salvarCarrinho();
    atualizarTela();
    return;
  }

  if (acao === 'trocar-unidade') {
    if (Object.keys(estado.carrinho).length && !confirm('Trocar de unidade esvazia o carrinho. Continuar?')) {
      atualizarTela();
      return;
    }
    estado.unidadeId = campo.value;
    estado.carrinho = {};
    estado.beneficio = null;
    estado.categoria = 'Todos';
    estado.busca = '';
    salvarCarrinho();
    atualizarTela();
  }
  if (acao === 'escolher-pagamento') estado.formaPagamento = campo.value;
  if (acao === 'simular-resultado') estado.resultadoSimulado = campo.value;
  if (acao === 'alterar-promocoes') estado.usuario.marketing = campo.checked;
});

// Atualizo somente os produtos durante a busca, senão o campo perde o foco a cada letra.
document.addEventListener('input', evento => {
  if (evento.target.id === 'busca-produto') {
    estado.busca = evento.target.value;
    document.getElementById('produtos-cardapio').innerHTML = montarGradeProdutos();
  }
});

atualizarTela();
