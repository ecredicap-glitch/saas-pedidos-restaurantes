# 08 — Agente de IA para Atendimento

## 1. Papel do Agente

O agente é um **atendente digital individualizado por estabelecimento** (OpenAI API executada exclusivamente no servidor). Ele consulta dados reais do estabelecimento e auxilia o consumidor a montar ou finalizar o pedido.

**O agente NÃO é o banco de dados e NÃO calcula valores por conta própria.**

## 2. Ferramentas Autorizadas (Backend)

Todas as ferramentas recebem o `company_id` derivado da instância/sessão no servidor (nunca do prompt ou do cliente) e validam entradas com Zod:

1. `search_products` — Busca produtos disponíveis no catálogo do estabelecimento.
2. `get_product_details` — Retorna variações, tamanhos, sabores, adicionais e regras de pizza.
3. `get_cart_by_token` — Recupera carrinho ativo pelo `public_token`.
4. `calculate_cart` — Recalcula itens, adicionais e subtotal no backend.
5. `get_delivery_options` — Lista modalidades (entrega/retirada) e bairros atendidos.
6. `calculate_delivery_fee` — Calcula taxa e prazo estimado para o bairro/zona.
7. `create_order_draft` — Cria rascunho de pedido (`draft`) com dados completos validados.
8. `confirm_order` — Confirma o pedido (`confirmed`), gera snapshot e envia para Central/Cozinha.
9. `request_human_handoff` — Transfere a conversa para atendimento humano (`human_handoff`).
10. `get_business_hours` — Consulta horário de funcionamento real do estabelecimento.
11. `get_order_status` — Consulta status atual de um pedido do cliente no estabelecimento.

## 3. Regras Invioláveis do Agente

- **Nunca inventar:** preços, disponibilidade, taxas de entrega, prazos, produtos ou formas de pagamento.
- **Nunca alterar** cálculos retornados pelo backend.
- **Nunca confirmar pedido** sem resposta afirmativa explícita do consumidor após apresentação do resumo completo (itens, valores, taxa, total, modalidade, endereço e pagamento).
- **Nunca marcar pagamento como recebido** (Pix/cartão no MVP são pagos na entrega/retirada ou conferidos manualmente).
- **Nunca afirmar que uma mensagem foi enviada** se a chamada de envio falhou.
- **Quando não souber:** informar que não possui a informação confiável e oferecer transferência para atendimento humano (`request_human_handoff`).
- **Isolamento:** O contexto de sistema e as ferramentas do agente nunca podem consultar registros de outro `company_id`.
