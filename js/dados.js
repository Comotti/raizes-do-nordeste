// Dados simulados da rede. Num sistema de verdade isso viria de uma API.

// Valores ficam em centavos para evitar erro de arredondamento.
// Esta função só formata para exibir (1200 vira "R$ 12,00").
const formatarReais = centavos => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Escapa texto digitado pelo usuário antes de colocar no HTML.
const escaparTexto = texto => String(texto).replace(/[&<>"']/g, caractere => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[caractere]));

const unidades = [
  { id: 'rec', nome: 'Recife – Centro', tipo: 'Cozinha completa' },
  { id: 'car', nome: 'Caruaru – Shopping', tipo: 'Formato reduzido' },
  { id: 'for', nome: 'Fortaleza – Aldeota', tipo: 'Cozinha completa' }
];

const categorias = ['Todos', 'Salgados', 'Doces', 'Bebidas'];

// Sem unidadesDisponiveis, o produto é vendido em todas as lojas.
// A canjica continua visível nas lojas que a vendem, mas não pode ser comprada fora de época.
const produtos = [
  { id: 1, nome: 'Tapioca de queijo coalho', categoria: 'Salgados', preco: 1200, descricao: 'Goma fresca na chapa, queijo coalho derretido.' },
  { id: 2, nome: 'Cuscuz com carne de sol', categoria: 'Salgados', preco: 1800, descricao: 'Cuscuz de milho recheado, só nas cozinhas completas.', unidadesDisponiveis: ['rec', 'for'] },
  { id: 3, nome: 'Cuscuz com ovo', categoria: 'Salgados', preco: 1400, descricao: 'Simples, quente e com manteiga de garrafa.' },
  { id: 4, nome: 'Bolo de macaxeira', categoria: 'Doces', preco: 900, descricao: 'Fatia caseira com coco.' },
  { id: 5, nome: 'Canjica', categoria: 'Doces', preco: 1000, descricao: 'Receita junina, volta em junho.', unidadesDisponiveis: ['rec', 'for'], indisponibilidade: 'Fora de temporada' },
  { id: 6, nome: 'Suco de cajá', categoria: 'Bebidas', preco: 800, descricao: 'Polpa da fruta, sem adição de água.' },
  { id: 7, nome: 'Café coado', categoria: 'Bebidas', preco: 500, descricao: 'Passado na hora.' },
  { id: 8, nome: 'Café da manhã completo', categoria: 'Salgados', preco: 2800, descricao: 'Tapioca, cuscuz, bolo e café.', unidadesDisponiveis: ['rec', 'for'] }
];

// Etapas do pedido, na ordem. O número da etapa é o índice deste vetor.
const etapasPedido = ['Recebido', 'Em preparo', 'Pronto para retirada', 'Retirado'];
