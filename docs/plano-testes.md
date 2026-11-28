# Plano de testes de interface

Os resultados da tabela correspondem à versão anterior, testada em Chromium com Playwright. O relatório e as imagens foram preservados em `resultado-testes-interface.txt` e `evidencias/`. Após a revisão do código, a execução no navegador ficou pendente por bloqueio do ambiente. O roteiro `tests/interface.py` permite repetir as verificações.

| ID | Entrada / passos | Resultado esperado | Resultado anterior |
|---|---|---|---|
| T01 | Selecionar Caruaru | Cuscuz com carne de sol não aparece | Aprovado |
| T02 | Buscar produto inexistente | Mensagem de nenhum produto encontrado | Aprovado |
| T03 | Adicionar tapioca e alterar para 2 unidades | Total R$ 24,00 | Aprovado |
| T04 | Trocar unidade com carrinho cheio; cancelar | Carrinho preservado | Aprovado |
| T05 | Aplicar SABOR10 a R$ 24 | Total R$ 21,60 | Aprovado |
| T06 | Aplicar cupom a R$ 12 | Aviso de mínimo e pagamento bloqueado | Aprovado |
| T07 | Pagar com resultado aprovado | Pedido recebido, carrinho vazio | Aprovado |
| T08 | Pagar com resultado recusado | Mensagem de recusa, carrinho preservado | Aprovado |
| T09 | Simular falha técnica | Mensagem de falha, nenhum pedido novo | Aprovado |
| T09b | Clicar duas vezes em Pagar | Um único pedido criado | Aprovado |
| T10 | Cadastrar sem consentimento; depois só o obrigatório | Primeiro bloqueia; depois cria conta sem marketing | Aprovado |
| T11 | Cozinha prepara e marca pronto; atendente confirma retirada | Quatro etapas em ordem; pontos creditados uma vez | Aprovado |
| T12 | 360, 768 e 1280 px (App); 768 e 1280 px (Web); Totem a 1024 px | Sem rolagem horizontal; sessão do totem limpa ao encerrar | Aprovado |
| X01 a X04 | Revogar marketing, excluir conta, login inexistente, e-mail inválido | Mensagens claras e dados removidos | Aprovado |
| X05 | Adicionar item só com Tab e Enter | Item entra no carrinho | Aprovado |
| X06 | Bloquear o armazenamento do navegador | Página continua funcionando | Aprovado |

## O que ainda não foi testado
- Aparelho celular físico e navegadores além do Chromium (Safari e Firefox).
- Leitor de tela.
- Sessão de uso com outra pessoa.
