# 05 — Regras de Negócio e Integridade

1. **Backend como Fonte de Verdade:** Nenhum preço, desconto, taxa ou total enviado pelo navegador é aceito. Todo cálculo ocorre no servidor.
2. **Snapshot Imutável:** Ao confirmar um pedido, `order_items` grava nomes, opções, adicionais e valores aplicados no momento. Alterações futuras no cardápio não afetam pedidos existentes.
3. **Confirmação Explícita Obrigatória:** Um pedido nasce como `draft` (rascunho) e só passa para `confirmed` após confirmação afirmativa inequívoca do consumidor e revalidação completa no backend.
4. **Disponibilidade e Horário:** Produtos indisponíveis (`is_available = false` ou `deleted_at IS NOT NULL`) ou estabelecimentos fechados/inativos bloqueiam a confirmação do pedido, retornando mensagem clara ao consumidor.
5. **Regras de Pizza com Múltiplos Sabores:** A regra de cálculo é configurada por estabelecimento em `company_settings.pizza_multi_flavor_rule`:
   - `highest`: prevalece o maior preço entre os sabores selecionados para o tamanho.
   - `average`: média aritmética dos sabores selecionados (arredondamento padrão em centavos).
   - `sum_proportional`: soma proporcional à fração de cada sabor.
6. **Entrega e Retirada:** Se a modalidade for `delivery`, o bairro/zona deve estar ativo em `delivery_zones`. Endereços fora da área atendida impedem confirmação como entrega. A taxa é recalculada antes da confirmação.
7. **Pagamentos no MVP:** Dinheiro, Pix e Cartão (crédito/débito na entrega ou retirada) são registrados apenas como forma de pagamento escolhida (`payment_status = 'pending'`). Selecionar Pix não marca o pedido como pago.
8. **Faturamento Real:** Pedidos em `draft` ou `cancelled` nunca são contabilizados como venda/faturamento nos indicadores.
9. **Cozinha Limpa:** Apenas pedidos com status `confirmed` ou posterior (`preparing`, `ready`, `completed`) aparecem no painel da cozinha.
10. **Transições de Status e Auditoria:**
    - Fluxo principal: `draft` → `confirmed` → `preparing` → `ready` → `completed`.
    - Cancelamento permitido a partir de `draft`, `confirmed` ou `preparing` (mediante permissão e motivo), gerando registro obrigatório em `order_events`.
11. **Idempotência:** Webhooks repetidos (`webhook_events`) e requisições repetidas de confirmação (`orders.idempotency_key`) nunca geram pedidos duplicados.
12. **Expiração de Carrinho:** Carrinhos expirados (`expires_at < now()`) não podem ser confirmados sem revalidação de preços e disponibilidade.
