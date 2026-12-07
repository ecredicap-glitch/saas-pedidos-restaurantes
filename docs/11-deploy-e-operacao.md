# 11 — Deploy e Operação

## 1. Requisitos de Produção

- **HTTPS obrigatório** em domínio próprio (aplicação web e endpoint público de webhook da Evolution API).
- **Banco de Dados:** PostgreSQL com backups automáticos diários e políticas RLS ativas.
- **Evolution API v2:** Serviço persistente 24/7 (Docker + PostgreSQL + Redis), pois sessões Baileys não funcionam em funções serverless efêmeras.
- **Monitoramento:** Healthcheck (`/api/health`), alertas de desconexão de instâncias WhatsApp, logs estruturados sem exposição de segredos ou dados pessoais sensíveis.

## 2. Variáveis de Ambiente

Todas as configurações sensíveis ficam em variáveis de ambiente (ver `.env.example`):
- Banco e Auth: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`.
- IA: `OPENAI_API_KEY`, `OPENAI_MODEL` (padrão sugerido: `gpt-4o-mini` ou `gpt-4.1-mini`).
- Evolution API: `EVOLUTION_API_BASE_URL`, `EVOLUTION_API_KEY`, `EVOLUTION_WEBHOOK_SECRET`, `WHATSAPP_SIMULATION_MODE`.
- Aplicação: `NEXT_PUBLIC_APP_URL`.

## 3. Rotina de Recuperação e Backup

- Backups diários do banco de dados (Supabase Pro inclui backups diários de 7 dias; em VPS auto-gerenciada, configurar `pg_dump` diário criptografado em storage externo).
- Em caso de queda da Evolution API, a loja digital continua operando e pedidos podem ser acompanhados/lançados manualmente na Central de Pedidos enquanto a instância é reconectada via QR Code.
