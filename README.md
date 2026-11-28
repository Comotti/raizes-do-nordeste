# Raízes do Nordeste

Projeto de Desenvolvimento Front-end do curso de Análise e Desenvolvimento de Sistemas.
Tamires Alves dos Santos, RU 4944667, polo Mogi Guaçu.

O caso é fictício: uma rede de lanchonetes nordestinas que vende por aplicativo, totem, balcão e retirada rápida. Eu fiquei com o front-end e montei um protótipo que mostra o caminho do cliente, da escolha da unidade até a retirada do pedido.

## Links

- Repositório: _[colocar o link do GitHub]_
- Site publicado: _[colocar o link do GitHub Pages]_

## O que o projeto faz

- Três unidades, cada uma com seu cardápio. Caruaru, por exemplo, não vende cuscuz com carne de sol, e a canjica aparece como fora de temporada.
- Busca por nome e filtro por categoria.
- Carrinho com cupom (SABOR10) ou resgate de pontos, sempre um benefício por pedido.
- Pagamento simulado por Pix ou cartão. Dá para escolher se ele vai ser aprovado, recusado ou falhar, para ver como a tela reage.
- Acompanhamento do pedido em quatro etapas.
- Cadastro e entrada com e-mail fictício, pontos de fidelidade e preferências de privacidade.
- Uma área de operação (cozinha, atendente e gerente) só para demonstrar o fluxo.
- Três canais: App, Web e Totem. O totem não guarda nada e tem o botão "Encerrar atendimento".

## Por que HTML, CSS e JavaScript puros

O escopo cabe em poucas telas, o roteiro aceita e assim não precisa instalar nada: basta abrir o `index.html`. A separação dos scripts permite localizar as regras e as telas sem precisar mexer no restante da aplicação. Em um projeto maior, React seria uma alternativa.

## Como o código está dividido

```text
index.html              estrutura da página e carregamento dos scripts
css/tema.css            cores do tema claro
css/base.css            estrutura, tipografia e navegação
css/componentes.css     botões, campos, cartões e avisos
css/canais.css          responsividade e modos App, Web e Totem
js/dados.js             unidades, produtos e funções de formatação
js/regras.js            estado da aplicação e cálculos do carrinho
js/pagamento.js         serviço de pagamento simulado
js/telas.js             funções que montam o HTML de cada tela
js/app.js               eventos, navegação e fluxo do pedido
docs/                   modelagem, wireframes, plano de testes, resultados e prints
tests/regras.test.js    testes automatizados das regras
tests/fluxos.test.js    integração dos scripts em ambiente simulado
tests/interface.py      roteiro executável de testes no navegador
```

## Como rodar

Extraia o zip primeiro e abra o `index.html` da pasta extraída. Abrir direto de dentro do zip não funciona, porque o navegador não carrega as pastas `css` e `js`.

Se preferir um servidor local: `python -m http.server 8000` e acesse `http://localhost:8000`.

Para percorrer o fluxo: escolha a unidade, adicione itens, vá ao pagamento e finalize como aprovado. Depois entre em "Operação (demo)", escolha cozinha e avance até pronto, e troque para atendente para confirmar a retirada. Em "Pedidos" dá para ver cada mudança de etapa.

## Regras de negócio

- O carrinho é de uma unidade só. Trocar de unidade esvazia o carrinho, com confirmação.
- O cupom SABOR10 dá 10% a partir de R$ 20,00, limitado a R$ 12,00.
- Cem pontos valem R$ 5,00 de desconto. Cupom e pontos não se acumulam.
- Cada R$ 1,00 do pedido vira 1 ponto, mas só quando o pedido é retirado.
- Valores ficam em centavos no código, para evitar erro de arredondamento.
- Comprar não exige conta.

## Privacidade (LGPD)

No cadastro o consentimento para usar nome e e-mail é obrigatório, e o de promoções é separado e opcional. Dá para desmarcar as promoções a qualquer momento e apagar os dados da sessão. O totem limpa tudo ao encerrar. Não use dados reais: o site avisa isso no rodapé.

A interface mostra o comportamento esperado, mas isso não prova conformidade com a LGPD. Auditoria, anonimização e base legal dependem de um sistema de verdade.

## Testes

Para executar os testes com Node.js 18 ou superior, abra o terminal na pasta do projeto:

```bash
node --test tests/*.test.js
```

Nesta revisão foram executados 13 testes das regras de negócio e 5 testes de integração dos scripts, todos aprovados. Os resultados estão em `docs/resultado-testes.txt` e `docs/resultado-testes-fluxos.txt`.

Os testes de integração usam um ambiente JavaScript simulado. Eles conferem o fluxo entre as funções, mas não substituem os testes em um navegador.

A versão anterior registra 25 verificações de interface aprovadas em Chromium, com prints em `docs/evidencias/`. Essas evidências foram preservadas. Nesta revisão do HTML, CSS e JavaScript, a abertura da aplicação no Chromium foi bloqueada pelo ambiente de execução; por isso, os testes de interface não foram revalidados. Os prints anteriores não mostram necessariamente a aparência atual.

Para repetir as verificações no navegador, com Python instalado:

```bash
python -m pip install playwright
python -m playwright install chromium
python -m http.server 8000
```

Em outro terminal, na mesma pasta, execute `python tests/interface.py`. O roteiro usa o endereço local `http://localhost:8000/index.html` e dados fictícios.

Ainda faltam testes em celular físico, Safari, Firefox e leitor de tela.

## Limitações

Não existe servidor. Login, pontos, pedidos e pagamento são simulados e ficam só na memória do navegador. Os perfis de cozinha, atendente e gerente não têm controle de acesso de verdade. O botão "Ganhar 120 pontos de teste" na conta existe só para facilitar a demonstração. Em produção, o servidor validaria preços, identidade, permissões e a confirmação do pagamento.

## Publicação

Subir todos os arquivos e pastas para um repositório público e, em Settings > Pages, escolher Deploy from a branch, branch main, pasta / (root).

## Paleta

Nesta versão, somente as cores foram ajustadas. A tipografia, os tamanhos, os botões e a navegação da versão anterior foram mantidos. A aparência ainda precisa ser conferida no navegador.
