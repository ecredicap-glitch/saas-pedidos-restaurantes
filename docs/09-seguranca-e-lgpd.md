# 09 — Segurança e LGPD

## 1. Isolamento Multitenant

- **Banco de Dados:** Row Level Security (RLS) habilitado em todas as tabelas operacionais vinculadas a `company_id` via `memberships`.
- **Backend:** Todo endpoint autenticado extrai `user_id` da sessão Supabase e valida `membership` e `role` no servidor. Nenhum `company_id` enviado pelo cliente é confiado sem validação.
- **Testes Obrigatórios:** Suíte automatizada com dois estabelecimentos tentando acesso cruzado em APIs, banco e webhooks.

## 2. Segurança de Aplicação e Infraestrutura

- **Segredos:** Chaves (`OPENAI_API_KEY`, `EVOLUTION_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) ficam exclusivamente em variáveis de ambiente no servidor. Nunca prefixar segredos com `NEXT_PUBLIC_`.
- **Tokens de Carrinho:** Gerados com CSPRNG (`crypto.randomBytes(32).toString('hex')`), não sequenciais e com expiração (`expires_at`).
- **Webhooks:** Verificação de token/assinatura de origem + proteção contra replay/duplicidade via `webhook_events`.
- **Validação e Rate Limiting:** Schemas Zod em todas as rotas de API; rate limiting em rotas públicas (`/loja`, carrinho) e webhooks.
- **Logs Seguros:** Nunca registrar senhas, API keys, QR Codes brutos ou dados pessoais completos desnecessários em logs técnicos; mascarar telefones quando exibidos em logs de erro.

## 3. Privacidade e LGPD

- **Coleta Mínima:** Solicitar apenas nome, telefone e endereço (quando entrega) estritamente necessários para o pedido.
- **Transparência:** Disponibilizar Política de Privacidade clara na loja digital informando uso dos dados para processamento do pedido e atendimento.
- **Retenção e Exclusão:**
  - Carrinhos expirados não convertidos: limpeza/expiração periódica (ex.: 30 dias).
  - Mensagens e logs de webhook: retenção documentada (ex.: 90–180 dias) com rotina de expurgo/anonimização.
  - Pedidos: mantidos pelo prazo legal/fiscal aplicável, com possibilidade de anonimização de dados pessoais do cliente mediante solicitação do titular.
- **Auditoria:** Ações administrativas sensíveis e acessos de suporte da plataforma registrados em `audit_logs`.
- **Nota:** Este documento define controles técnicos; a conformidade legal definitiva depende de revisão jurídica da operação (controlador vs. operador e termos de uso).
