# 06 — Fluxos de Usuário

## 1. Fluxo A — Cardápio Primeiro (Loja Digital → WhatsApp)

1. Consumidor acessa `https://<dominio>/loja/<slug>`.
2. Sistema carrega dados públicos do estabelecimento ativo e seu cardápio disponível.
3. Consumidor escolhe produtos, tamanhos, sabores, adicionais e observações.
4. Cada alteração atualiza o carrinho no backend, que retorna subtotal e itens recalculados.
5. Consumidor escolhe **Entrega** (informando endereço/bairro) ou **Retirada**, além da **forma de pagamento** (Dinheiro + troco, Pix, Crédito ou Débito).
6. Consumidor clica em **Finalizar pelo WhatsApp**.
7. Sistema gera/recupera o `public_token` seguro do carrinho e monta link `wa.me/<numero>?text=...` contendo o resumo e o identificador do carrinho.
8. **Atenção:** abrir o WhatsApp com texto preenchido não envia a mensagem automaticamente — o consumidor precisa pressionar enviar.
9. Ao receber a mensagem via Evolution API, o agente identifica o token do carrinho, consulta os dados reais no backend, coleta eventual dado faltante e apresenta o resumo final.
10. Agente pergunta: *"Posso confirmar esse pedido?"*
11. Consumidor responde afirmativamente de forma explícita.
12. Backend revalida disponibilidade, preços e taxa de entrega, grava o pedido confirmado (`orders` + `order_items` snapshot) e registra evento.
13. Pedido entra imediatamente na **Central de Pedidos** e no **Painel da Cozinha**.

## 2. Fluxo B — WhatsApp Primeiro (WhatsApp → Loja Digital → WhatsApp)

1. Consumidor envia mensagem para o WhatsApp do estabelecimento.
2. Evolution API envia webhook para o backend, que identifica a instância e o `company_id` correspondente.
3. Agente identifica a intenção, responde dúvidas usando ferramentas reais e envia o link da loja (`.../loja/<slug>?cart=<token>` ou sessão vinculada).
4. Consumidor abre o link no navegador, monta seu carrinho e volta ao WhatsApp.
5. Agente recupera o carrinho pelo `public_token` / sessão, consulta valores atualizados no backend, coleta dados faltantes e apresenta o resumo final.
6. Após confirmação explícita do consumidor, o backend cria o pedido confirmado, que aparece na mesma Central e Cozinha.

## 3. Fluxo de Atendimento Humano (Handoff)

1. Quando o agente não encontra resposta confiável, detecta solicitação do cliente ou erro crítico, chama `request_human_handoff`.
2. Conversa muda para `status = 'human_handoff'`.
3. Agente informa ao cliente que um atendente humano irá continuar.
4. Enquanto estiver em `human_handoff`, o agente automático **não responde nem confirma pedidos**, evitando conflito com o atendente humano, até que o painel autorize o retorno ao modo automático.
