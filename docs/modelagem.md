# Modelagem da solução

## Casos de uso
```mermaid
flowchart LR
 C[Cliente] --> A((Consultar cardápio)) & B((Montar pedido)) & D((Acompanhar pedido)) & E((Gerenciar conta e benefícios))
 B --> F((Solicitar pagamento))
 F --> G[Sistema de pagamento externo]
 H[Cozinha] --> I((Atualizar preparo))
 J[Atendente] --> K((Confirmar retirada))
 L[Gerente] --> M((Consultar indicadores da unidade))
```
Representação simplificada das associações; o diagrama UML formal deve constar no PDF.

## Jornada
```mermaid
flowchart TD
 A[Escolher unidade] --> B[Consultar cardápio] --> C[Montar carrinho] --> D[Revisar e pagar] --> E[Provedor simulado]
 E --> F{Aprovado?}
 F -->|Não| G[Exibir recusa ou falha; manter carrinho] --> D
 F -->|Sim| H[Pedido recebido] --> I[Em preparo] --> J[Pronto] --> K[Retirada confirmada]
 K --> L[Creditar pontos se houver conta]
```
## Feature: pagamento
Pré-condições: carrinho válido, unidade selecionada e benefício aplicável. O cliente escolhe Pix ou cartão e solicita o pagamento. A interface bloqueia cliques durante o processamento e recebe o resultado simulado. Se aprovado, cria o pedido e debita eventual recompensa. Se recusado ou indisponível, conserva o carrinho e informa o erro. Em produção, o back-end consultaria o provedor e verificaria idempotência antes de registrar a compra.
