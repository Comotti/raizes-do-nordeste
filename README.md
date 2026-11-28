# Raízes do Nordeste

Aplicação web desenvolvida para a disciplina Projeto de Desenvolvimento Front-end, do curso de Análise e Desenvolvimento de Sistemas.

O estudo de caso apresenta uma rede de lanchonetes nordestinas que precisa integrar seus canais de atendimento, considerando a disponibilidade dos produtos por unidade, a gestão de pedidos e a fidelização dos clientes.

Meu foco foi desenvolver a jornada de compra e sua relação com a operação da loja, desde a consulta ao cardápio até a retirada do pedido.

**Aplicação:** https://comotti.github.io/raizes-do-nordeste/

## Funcionalidades

- Consulta de cardápio e disponibilidade por unidade.
- Busca de produtos e filtros por categoria.
- Gerenciamento do carrinho.
- Compra como visitante ou cliente cadastrado.
- Aplicação de cupons e resgate de pontos.
- Pagamento simulado por Pix ou cartão.
- Acompanhamento das etapas do pedido.
- Fidelização e campanhas promocionais.
- Gerenciamento das preferências de privacidade.
- Atendimento nos canais App, Web e Totem.

Na finalização da compra, é possível simular aprovação, recusa ou falha técnica do pagamento.

Na área **Operação (demo)**, a cozinha atualiza as etapas de preparo, o atendente confirma a retirada e o gerente acompanha os pedidos da unidade.

O cupom `SABOR10` concede 10% de desconto em pedidos a partir de R$ 20,00, limitado a R$ 12,00. O cliente também pode resgatar 100 pontos por R$ 5,00 de desconto.

## Tecnologias e organização

Utilizei HTML, CSS e JavaScript para o desenvolvimento da interface, Google Fonts para a tipografia e LocalStorage para o armazenamento das informações do carrinho. A navegação entre as telas utiliza rotas por hash.

Os testes de regras de negócio utilizam Node.js. Para os testes de interface, foram utilizados Python e Playwright. O código está versionado no GitHub e a aplicação publicada pelo GitHub Pages.

| Arquivo ou diretório | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura principal |
| `css/tema.css` | Cores e variáveis |
| `css/base.css` | Tipografia e estilos gerais |
| `css/componentes.css` | Componentes da interface |
| `css/canais.css` | Responsividade e canais de atendimento |
| `js/dados.js` | Produtos e unidades |
| `js/regras.js` | Validações e cálculos |
| `js/pagamento.js` | Serviço de pagamento simulado |
| `js/telas.js` | Construção das telas |
| `js/app.js` | Navegação e eventos |
| `tests/` | Testes automatizados |
| `docs/` | Documentação e evidências |

## Testes

A validação contempla regras de negócio, integração entre scripts, navegação, responsividade e privacidade.

Para executar os testes de regras e integração, utilizar Node.js 18 ou superior:

```bash
node --test tests/*.test.js
```

Os testes de interface utilizam Playwright com Chromium. As instruções de execução estão disponíveis na documentação do projeto.

Os 13 testes de regras de negócio e os 5 testes de integração foram aprovados. As 25 verificações de interface documentadas correspondem à versão anterior e aguardam revalidação na versão publicada.

## Dados e privacidade

O cadastro é opcional para realizar pedidos. A autorização para receber campanhas promocionais pode ser alterada na área da conta.

O carrinho é vinculado à unidade selecionada e os pontos de fidelidade são creditados após a retirada do pedido. No modo Totem, o encerramento do atendimento limpa os dados da sessão.

A aplicação trabalha com dados fictícios, sem back-end ou integração financeira real. A autenticação e os perfis de operação são demonstrativos.

## Documentação

- [Modelagem do sistema](docs/modelagem.md)
- [Wireframes](docs/wireframes.md)
- [Plano de testes](docs/plano-testes.md)
- [Resultados dos testes de regras](docs/resultado-testes.txt)
- [Resultados dos testes de integração](docs/resultado-testes-fluxos.txt)
- [Evidências](docs/evidencias/)

## Desenvolvimento

Tamires Alves dos Santos

Análise e Desenvolvimento de Sistemas — 2026
