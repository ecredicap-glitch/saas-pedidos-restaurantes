# 15 — Registro de Decisões Técnicas (ADR)

| ID | Data | Decisão | Justificativa |
| :--- | :--- | :--- | :--- |
| **ADR-001** | 07/12/2026 | Monólito modular em Next.js App Router + TypeScript | Reduz complexidade operacional no MVP, unifica frontend/BFF/webhooks e facilita validação compartilhada com Zod. |
| **ADR-002** | 07/12/2026 | Motor único de pedidos para Loja Digital e WhatsApp | Evita divergência de preços, regras de pizza, estoque/disponibilidade e duplicação de código entre Fluxo A e Fluxo B. |
| **ADR-003** | 07/12/2026 | PostgreSQL + Supabase Auth + RLS | Fornece isolamento nativo no banco via Row Level Security, autenticação pronta e backups gerenciados no plano Pro. |
| **ADR-004** | 07/12/2026 | Evolution API v2 como provedor inicial com interface `WhatsAppProvider` | Viabiliza onboarding rápido por QR Code sem bloqueio da Cloud API no MVP, mantendo portabilidade futura para Meta Cloud API oficial. |
| **ADR-005** | 07/12/2026 | Valores monetários em centavos (`integer`) e datas em UTC (`timestamptz`) | Elimina imprecisões de ponto flutuante em cálculos financeiros e garante consistência de horários entre servidor e fuso da loja. |
| **ADR-006** | 07/12/2026 | Snapshots completos em `order_items` | Garante que edições ou exclusões no cardápio nunca alterem pedidos históricos ou em preparação. |
| **ADR-007** | 07/12/2026 | Hospedagem recomendada: Cenário 2 (Supabase Pro + VPS Docker 4 GB RAM) | Mantém custo mensal estimado (~R$ 215–260) abaixo do teto de R$ 500, atende uso comercial e suporta Evolution API 24/7 com persistência. |
| **ADR-008** | 07/12/2026 | Uso de `npm.cmd` / `npx.cmd` no ambiente Windows de desenvolvimento | A *ExecutionPolicy* do PowerShell local bloqueia `npm.ps1` e `npx.ps1`; usar `.cmd` evita alterar políticas do sistema operacional. |
| **ADR-009** | 07/12/2026 | Uso de `next build --webpack` no script de build | No ambiente Windows + Node 26.13.0, o Turbopack falhou com `EACCES` ao conectar child processes em loopback TCP (`127.0.0.1`); o bundler Webpack do Next.js 16.5.1 compila de forma estável. |
