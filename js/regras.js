// Estado da aplicação e regras de cálculo.
// Tudo fica em memória; só carrinho, unidade e canal vão para o localStorage.
const estado = {
  unidadeId: 'rec',
  canal: 'mobile',
  carrinho: {}, // ID do produto e quantidade
  beneficio: null,
  avisoCupom: '',
  busca: '',
  categoria: 'Todos',
  usuario: null,
  contas: [],
  perfilOperacao: 'cliente',
  pedidos: [],
  processandoPagamento: false,
  mensagem: null,
  numeroPedido: 1000,
  formaPagamento: 'Pix',
  resultadoSimulado: 'ok',
  ultimoPedidoId: null
};

// Só recuperamos a unidade e o carrinho de uso individual. O totem começa vazio.
try {
  const salvo = JSON.parse(localStorage.getItem('rn:v1') || 'null');
  if (salvo && unidades.some(unidade => unidade.id === salvo.unit)) {
    estado.unidadeId = salvo.unit;
    estado.carrinho = salvo.cart || {};
    estado.canal = salvo.mode || 'mobile';
    if (estado.canal === 'totem') estado.carrinho = {};
  }
} catch (erro) {
  // Sem armazenamento, o pedido ainda pode ser feito nesta sessão.
}

function salvarCarrinho() {
  try {
    // Removo a chave no totem para não deixar o carrinho disponível ao próximo cliente.
    if (estado.canal === 'totem') {
      localStorage.removeItem('rn:v1');
      return;
    }
    localStorage.setItem('rn:v1', JSON.stringify({ unit: estado.unidadeId, cart: estado.carrinho, mode: estado.canal }));
  } catch (erro) {
    // Não interrompe o atendimento se o navegador bloquear o armazenamento.
  }
}

const buscarProduto = idProduto => produtos.find(produto => produto.id == idProduto);

// produto disponível = não é sazonal fora de época e a unidade vende
const produtoDisponivel = produto => !produto.indisponibilidade && (!produto.unidadesDisponiveis || produto.unidadesDisponiveis.includes(estado.unidadeId));

// itens do carrinho que ainda são válidos para a unidade atual
function listarItensValidos() {
  return Object.entries(estado.carrinho)
    .map(([idProduto, quantidade]) => ({ produto: buscarProduto(idProduto), quantidade }))
    .filter(item => item.produto && produtoDisponivel(item.produto) && item.quantidade > 0);
}

// Calcula subtotal, desconto e total (tudo em centavos) e valida o benefício.
function calcularCarrinho() {
  const itens = listarItensValidos();
  const subtotal = itens.reduce((soma, item) => soma + item.produto.preco * item.quantidade, 0);
  let desconto = 0;
  let erro = '';

  // cupom SABOR10: 10% a partir de R$ 20,00, limitado a R$ 12,00
  if (estado.beneficio === 'cupom') {
    if (subtotal >= 2000) desconto = Math.min(Math.round(subtotal * 0.1), 1200);
    else erro = 'O cupom SABOR10 exige pedido a partir de R$ 20,00. Adicione itens ou remova o cupom.';
  }

  // resgate de 100 pontos = R$ 5,00 de desconto
  if (estado.beneficio === 'pts') {
    if (!estado.usuario || estado.usuario.pontos < 100) erro = 'Saldo insuficiente: a recompensa custa 100 pontos.';
    else if (subtotal > 0) desconto = Math.min(500, subtotal);
  }

  // Limito o desconto ao subtotal para não gerar um valor negativo.
  desconto = Math.min(desconto, subtotal);
  return { itens, subtotal, desconto, total: subtotal - desconto, erro };
}
