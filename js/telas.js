// Funções que montam o HTML de cada tela.

function navegarPara(rota) { location.hash = rota; }

// rota atual, a partir do hash da URL (ex.: #carrinho -> "carrinho")
const obterRotaAtual = () => (location.hash.slice(1) || 'cardapio').split('?')[0];

// Menu principal. No totem a área de operação não aparece.
function montarMenu() {
  const rotaAtual = obterRotaAtual();
  const quantidade = Object.values(estado.carrinho).reduce((soma, quantidadeItem) => soma + quantidadeItem, 0);
  const itens = [
    ['promocoes', 'Promoções'],
    ['cardapio', 'Cardápio'],
    ['carrinho', 'Carrinho' + (quantidade ? ' (' + quantidade + ')' : '')],
    ['pedido', 'Pedidos'],
    ['conta', estado.usuario ? 'Minha conta' : 'Entrar'],
    ['operacao', 'Operação (demo)']
  ];
  const links = itens
    .filter(([rota]) => estado.canal !== 'totem' || rota !== 'operacao')
    .map(([rota, texto]) => {
      const atual = rotaAtual === rota || (rotaAtual === 'checkout' && rota === 'carrinho');
      return `<a href="#${rota}" ${atual ? 'aria-current="page"' : ''}>${texto}</a>`;
    })
    .join('');
  const botaoTotem = estado.canal === 'totem' ? ' <button class="botao-secundario" data-acao="encerrar-atendimento">Encerrar atendimento</button>' : '';
  document.getElementById('menu-principal').innerHTML = links + botaoTotem;
}

// Seletor de unidade, usado no cardápio e na operação.
function montarSeletorUnidade() {
  const opcoes = unidades.map(unidade =>
    `<option value="${unidade.id}" ${unidade.id === estado.unidadeId ? 'selected' : ''}>${unidade.nome} (${unidade.tipo})</option>`
  ).join('');
  return `<label class="grupo-controles"><span class="texto-secundario">Unidade</span>
    <select data-acao="trocar-unidade" ${estado.processandoPagamento ? 'disabled' : ''}>${opcoes}</select></label>`;
}

// Assim, buscar "cuscuz" ou "CUScUZ" dá o mesmo resultado, mesmo sem acentos.
const normalizarBusca = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Grade de produtos, já filtrada por unidade, categoria e busca.
function montarGradeProdutos() {
  const busca = normalizarBusca(estado.busca);
  const lista = produtos.filter(produto =>
    (produto.unidadesDisponiveis ? produto.unidadesDisponiveis.includes(estado.unidadeId) : true) &&
    (estado.categoria === 'Todos' || produto.categoria === estado.categoria) &&
    normalizarBusca(produto.nome).includes(busca)
  );

  if (!lista.length) {
    return '<p class="aviso">Nenhum produto encontrado nesta unidade. Limpe a busca ou escolha outra categoria.</p>';
  }

  return lista.map(produto => {
    const disponivel = produtoDisponivel(produto);
    const botao = disponivel
      ? `<button data-acao="adicionar" data-id="${produto.id}">Adicionar ao carrinho</button>`
      : `<button disabled>${produto.indisponibilidade || 'Indisponível'}</button>`;
    return `<article class="produto ${disponivel ? '' : 'indisponivel'}">
      <span class="texto-auxiliar">${produto.categoria}</span>
      <h3>${produto.nome}</h3>
      <p class="texto-secundario descricao-produto">${produto.descricao}</p>
      <span class="valor">${formatarReais(produto.preco)}</span>
      ${botao}
    </article>`;
  }).join('');
}

function montarCardapio() {
  const unidade = unidades.find(unidade => unidade.id === estado.unidadeId);
  const filtros = categorias.map(categoria =>
    `<button data-acao="filtrar-categoria" data-id="${categoria}" aria-pressed="${estado.categoria === categoria}">${categoria}</button>`
  ).join('');
  return `<h1>O cardápio muda com a unidade.</h1>
    <p class="texto-secundario">${unidade.nome}: ${unidade.tipo.toLowerCase()}. Produtos que a loja não faz não aparecem aqui.</p>
    ${montarSeletorUnidade()}
    <div class="grupo-controles busca-cardapio">
      <input type="search" id="busca-produto" placeholder="Buscar produto" aria-label="Buscar produto" value="${escaparTexto(estado.busca)}">
    </div>
    <div class="grupo-controles filtros categorias-cardapio" role="group" aria-label="Categorias">${filtros}</div>
    <div class="lista-produtos" id="produtos-cardapio">${montarGradeProdutos()}</div>`;
}

function montarCarrinho() {
  const resumo = calcularCarrinho();
  if (!resumo.itens.length) {
    return `<h1>Carrinho</h1><p class="aviso">Seu carrinho está vazio. <a href="#cardapio">Escolha algo no cardápio</a>.</p>`;
  }
  const bloqueado = !!resumo.erro;

  const itens = resumo.itens.map(item => `<div class="linha-resumo">
      <div><strong>${item.produto.nome}</strong><br><span class="texto-secundario">${formatarReais(item.produto.preco)} cada</span></div>
      <div class="controle-quantidade">
        <button class="botao-secundario" data-acao="diminuir" data-id="${item.produto.id}" aria-label="Diminuir ${item.produto.nome}">−</button>
        <span aria-live="polite">${item.quantidade}</span>
        <button class="botao-secundario" data-acao="aumentar" data-id="${item.produto.id}" aria-label="Aumentar ${item.produto.nome}">+</button>
        <button class="botao-secundario" data-acao="remover" data-id="${item.produto.id}">Remover</button>
      </div>
    </div>`).join('');

  const beneficio = estado.beneficio
    ? `<p>Aplicado: <strong>${estado.beneficio === 'cupom' ? 'cupom SABOR10' : '100 pontos de fidelidade'}</strong>
        <button class="botao-secundario" data-acao="remover-beneficio">Remover</button></p>`
    : `<div class="grupo-controles">
        <input type="text" id="codigo-cupom" placeholder="Código do cupom" aria-label="Código do cupom">
        <button class="botao-secundario" data-acao="aplicar-cupom">Aplicar cupom</button>
        <button class="botao-secundario" data-acao="resgatar-pontos">Usar 100 pontos (R$ 5,00)</button>
      </div>`;

  return `<h1>Carrinho</h1>
    <p class="texto-secundario">Unidade: ${unidades.find(unidade => unidade.id === estado.unidadeId).nome}</p>
    <div class="painel">${itens}
      <div class="linha-resumo"><span>Subtotal</span><span>${formatarReais(resumo.subtotal)}</span></div>
      <div class="linha-resumo"><span>Desconto</span><span>− ${formatarReais(resumo.desconto)}</span></div>
      <div class="total-pedido"><span>Total</span><span>${formatarReais(resumo.total)}</span></div>
    </div>
    <div class="painel"><h3>Um benefício por pedido</h3>${beneficio}
      ${estado.avisoCupom ? `<p class="aviso erro" role="alert">${estado.avisoCupom}</p>` : ''}
      ${resumo.erro ? `<p class="aviso erro" role="alert">${resumo.erro}</p>` : ''}
      <p class="texto-auxiliar">Cupom de teste: SABOR10 (10% a partir de R$ 20,00, máximo de R$ 12,00).</p>
    </div>
    <a class="botao" href="${bloqueado ? '#carrinho' : '#checkout'}" aria-disabled="${bloqueado}">Ir para o pagamento</a>`;
}

function montarPagamento() {
  const resumo = calcularCarrinho();
  if (!resumo.itens.length) {
    return `<h1>Pagamento</h1><p class="aviso">Nada para pagar. <a href="#cardapio">Volte ao cardápio</a>.</p>`;
  }
  if (resumo.erro) {
    return `<h1>Pagamento</h1><p class="aviso erro">${resumo.erro} <a href="#carrinho">Voltar ao carrinho</a></p>`;
  }

  const aviso = estado.usuario
    ? `<p class="texto-auxiliar">Você ganha ${Math.floor(resumo.total / 100)} pontos quando retirar o pedido.</p>`
    : '<p class="texto-auxiliar">Sem login você paga normalmente, mas não acumula pontos.</p>';
  const desabilitado = estado.processandoPagamento ? 'disabled' : '';

  return `<h1>Pagamento</h1>
    <div class="painel">
      <p>${resumo.itens.map(item => item.quantidade + '× ' + item.produto.nome).join('<br>')}</p>
      <div class="total-pedido"><span>Total</span><span>${formatarReais(resumo.total)}</span></div>
      ${aviso}
    </div>
    <div class="painel">
      <label class="rotulo-campo" for="forma-pagamento">Forma de pagamento</label>
      <select id="forma-pagamento" data-acao="escolher-pagamento" ${desabilitado}>
        <option ${estado.formaPagamento === 'Pix' ? 'selected' : ''}>Pix</option>
        <option ${estado.formaPagamento === 'Cartão' ? 'selected' : ''}>Cartão</option>
      </select>
      <label class="rotulo-campo" for="resultado-pagamento">Resultado da simulação (só no protótipo)</label>
      <select id="resultado-pagamento" data-acao="simular-resultado" ${desabilitado}>
        <option value="ok" ${estado.resultadoSimulado === 'ok' ? 'selected' : ''}>Aprovado</option>
        <option value="no" ${estado.resultadoSimulado === 'no' ? 'selected' : ''}>Recusado</option>
        <option value="err" ${estado.resultadoSimulado === 'err' ? 'selected' : ''}>Falha técnica do provedor</option>
      </select>
      <p class="texto-auxiliar">O sistema só pede o pagamento e recebe a resposta. Quem processa é um serviço externo, e aqui ele é simulado.</p>
    </div>
    <div aria-live="polite">
      ${estado.processandoPagamento ? '<p class="aviso">Processando pagamento. Não feche esta tela.</p>' : ''}
      ${estado.mensagem ? `<p class="aviso ${estado.mensagem.tipo}">${estado.mensagem.texto}</p>` : ''}
    </div>
    <button data-acao="pagar" ${desabilitado}>${estado.processandoPagamento ? 'Processando…' : 'Pagar ' + formatarReais(resumo.total)}</button>
    <a class="botao botao-secundario" href="#carrinho" ${estado.processandoPagamento ? 'aria-disabled="true"' : ''}>Voltar ao carrinho</a>`;
}

// Linha do tempo das 4 etapas do pedido.
function montarEtapasPedido(pedido) {
  const etapas = etapasPedido.map((etapa, indice) => {
    const classe = indice < pedido.etapa ? 'concluida' : indice === pedido.etapa ? 'atual' : '';
    const nota = indice < pedido.etapa ? ' (concluído)' : indice === pedido.etapa ? ' (agora)' : '';
    return `<li class="${classe}">${etapa}${nota}</li>`;
  }).join('');
  return `<ol class="etapas-pedido" aria-label="Etapas do pedido">${etapas}</ol>`;
}

function montarPedidos() {
  if (!estado.pedidos.length) {
    return `<h1>Pedidos</h1><p class="aviso">Você ainda não fez pedidos nesta sessão. <a href="#cardapio">Ver cardápio</a>.</p>`;
  }
  // Exibo os pedidos recentes primeiro, sem alterar a ordem do registro original.
  const cartoes = estado.pedidos.slice().reverse().map(pedido => `<section class="painel">
      <h2 class="numero-pedido">${pedido.id}</h2>
      <p class="texto-secundario">${pedido.unidade} · ${pedido.itens} · ${formatarReais(pedido.total)} · ${pedido.formaPagamento}</p>
      ${montarEtapasPedido(pedido)}
      ${pedido.etapa === 2 ? `<p class="aviso sucesso">Vá ao balcão de ${pedido.unidade} e informe o número ${pedido.id}.</p>` : ''}
      ${pedido.etapa < 3 ? '<p class="texto-auxiliar">Acompanhe as atualizações da operação.</p>' : '<p class="texto-auxiliar">Pedido finalizado.</p>'}
    </section>`).join('');
  return `<h1>Pedidos</h1>${cartoes}`;
}

// Cadastro (sem usuário logado) ou resumo da conta (logado).
function montarConta() {
  if (!estado.usuario) {
    return `<h1>Criar conta</h1>
      <p><a href="#login">Já tenho conta</a></p>
      <p class="texto-secundario">Use dados inventados. Nada é enviado a servidor.</p>
      <div class="painel">
        <label class="rotulo-campo" for="nome-cadastro">Nome</label>
        <input type="text" id="nome-cadastro" autocomplete="off">
        <label class="rotulo-campo" for="email-cadastro">E-mail fictício</label>
        <input type="email" id="email-cadastro" autocomplete="off">
        <div class="campo-consentimento"><input type="checkbox" id="aceite-cadastro">
          <label for="aceite-cadastro"><strong>Obrigatório:</strong> aceito que meu nome e e-mail sejam usados para criar a conta e acumular pontos.</label></div>
        <div class="campo-consentimento"><input type="checkbox" id="aceite-promocoes">
          <label for="aceite-promocoes"><strong>Opcional:</strong> quero receber promoções. Posso desmarcar quando quiser e continuar usando o app.</label></div>
        <div id="erro-acesso" role="alert"></div>
        <button data-acao="cadastrar">Criar conta</button>
      </div>`;
  }
  const usuario = estado.usuario;
  return `<h1>Olá, ${escaparTexto(usuario.nome.split(' ')[0])}</h1>
    <div class="painel">
      <h3>Fidelidade</h3>
      <p class="valor">${usuario.pontos} pontos</p>
      <p class="texto-auxiliar">Cada R$ 1,00 do total vira 1 ponto, creditado na retirada. 100 pontos valem R$ 5,00 de desconto.</p>
      <button class="botao-secundario" data-acao="creditar-pontos-teste">Ganhar 120 pontos de teste</button>
    </div>
    <div class="painel">
      <h3>Privacidade</h3>
      <div class="campo-consentimento"><input type="checkbox" id="preferencia-promocoes" data-acao="alterar-promocoes" ${usuario.marketing ? 'checked' : ''}>
        <label for="preferencia-promocoes">Receber promoções (opcional)</label></div>
      <p class="texto-auxiliar">Você pode apagar a conta e todos os dados guardados nesta sessão.</p>
      <button class="botao-secundario" data-acao="excluir-conta">Apagar meus dados</button>
      <button data-acao="sair">Sair</button>
    </div>`;
}

function montarLogin() {
  if (estado.usuario) return montarConta();
  return `<h1>Entrar</h1>
    <p class="texto-secundario">Autenticação demonstrativa, sem senha ou servidor. Use o e-mail fictício cadastrado nesta sessão.</p>
    <div class="painel">
      <label class="rotulo-campo" for="email-login">E-mail fictício</label>
      <input type="email" id="email-login">
      <div id="erro-acesso" role="alert"></div>
      <button data-acao="entrar">Entrar</button> <a href="#conta">Criar conta</a>
    </div>`;
}

// Área de operação: cozinha, atendente e gerente (só demonstração, sem permissão real).
function montarOperacao() {
  const perfis = ['cozinha', 'atendente', 'gerente'];
  const nomeUnidade = unidades.find(unidade => unidade.id === estado.unidadeId).nome;
  const lista = estado.pedidos.filter(pedido => pedido.unidade === nomeUnidade);
  const perfil = estado.perfilOperacao;

  // Cada perfil vê as etapas que consegue resolver; o gerente acompanha a unidade inteira.
  const podeAvancar = pedido => (perfil === 'cozinha' && pedido.etapa < 2) || (perfil === 'atendente' && pedido.etapa === 2);
  const visivel = pedido => perfil === 'cozinha' ? pedido.etapa < 2 : perfil === 'atendente' ? pedido.etapa === 2 : true;

  const resumo = perfil === 'gerente'
    ? `<div class="painel"><h2>Resumo da unidade</h2>
        <p>Pedidos pagos: ${lista.length} · Retirados: ${lista.filter(pedido => pedido.etapa === 3).length}</p>
        <p>Total recebido: ${formatarReais(lista.reduce((soma, pedido) => soma + pedido.total, 0))}</p></div>`
    : '';

  const cartoes = lista.filter(visivel).map(pedido => `<section class="painel">
      <h2>${pedido.id}</h2>
      <p>${pedido.itens}</p>
      ${montarEtapasPedido(pedido)}
      ${podeAvancar(pedido) ? `<button data-acao="avancar-pedido" data-id="${pedido.id}">${['Iniciar preparo', 'Marcar como pronto', 'Confirmar retirada'][pedido.etapa]}</button>` : ''}
    </section>`).join('');

  return `<h1>Operação da unidade</h1>
    <p class="aviso">Área demonstrativa: a seleção de perfil não representa autorização real.</p>
    ${montarSeletorUnidade()}
    <div class="grupo-controles filtros perfis-operacao">${perfis.map(opcaoPerfil => `<button data-acao="trocar-perfil" data-id="${opcaoPerfil}" aria-pressed="${perfil === opcaoPerfil}">${opcaoPerfil}</button>`).join('')}</div>
    ${resumo}
    ${cartoes || '<p class="aviso">Nenhum pedido para este perfil na unidade.</p>'}`;
}

function montarPromocoes() {
  return `<h1>Promoções</h1>
    <div class="painel"><h2>SABOR10</h2>
      <p>10% de desconto em pedidos a partir de R$ 20,00, limitado a R$ 12,00. Não cumulativo com pontos.</p>
      <a class="botao" href="#cardapio">Ver cardápio</a></div>
    <div class="painel"><h2>Recompensas</h2>
      <p>100 pontos valem R$ 5,00 de desconto.</p>
      <a href="#conta">Minha conta</a></div>`;
}

