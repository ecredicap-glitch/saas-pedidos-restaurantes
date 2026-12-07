# 10 — Plano de Testes

## 1. Ferramentas

- **Vitest:** Testes unitários e de integração.
- **Playwright:** Testes ponta a ponta (E2E) no navegador.

## 2. Testes Unitários Obrigatórios

- Cálculo de preço unitário e total de itens.
- Variações e tamanhos.
- Adicionais e combos.
- Regras de pizza com múltiplos sabores (`highest`, `average`, `sum_proportional`).
- Cálculo de taxa de entrega e bloqueio fora da área atendida.
- Expiração e revalidação de carrinho.
- Transições válidas e inválidas de status de pedido.
- Chaves de idempotência.

## 3. Testes de Integração Obrigatórios

- Autenticação e proteção de rotas.
- **Isolamento multitenant:** Estabelecimento A tentando ler/alterar produtos, pedidos, carrinhos, conversas e instâncias do Estabelecimento B (deve falhar com 403/404).
- Criação/atualização de carrinho com cálculo exclusivamente no backend (tentativa de adulteração de preço pelo cliente ignorada).
- Produto ficando indisponível ou mudando de preço entre a montagem do carrinho e a confirmação.
- Alteração posterior do cardápio não alterando `order_items` de pedidos já confirmados.
- Webhook duplicado da Evolution API gerando apenas um processamento e nenhum pedido duplicado.
- Mensagem própria (`fromMe: true`) ignorada pelo webhook.
- Instância desconectada e falha no envio de mensagem registradas corretamente.
- Encaminhamento humano bloqueando respostas automáticas da IA.

## 4. Testes Ponta a Ponta (Playwright)

- **Cenário 1 (Fluxo A):** Cadastro de estabelecimento → cardápio → loja pública → carrinho → geração do link WhatsApp → simulação de recebimento → confirmação → Central de Pedidos → Cozinha.
- **Cenário 2 (Fluxo B):** Mensagem simulada no WhatsApp → agente envia link → montagem do carrinho → retorno ao WhatsApp → recuperação por token → confirmação → Central e Cozinha.
- **Cenário 3 (Multitenancy):** Duas lojas (pizzaria e lanchonete), dois cardápios, duas URLs, duas instâncias WhatsApp independentes, sem vazamento de dados.
