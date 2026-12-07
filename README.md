# Plataforma SaaS de Pedidos com IA para Pizzarias e Lanchonetes

Plataforma SaaS multitenant na nuvem para centralizar pedidos de **pizzarias e lanchonetes** recebidos pelo **cardápio digital** e pelo **WhatsApp** com atendimento assistido por **IA**.

> **Status atual:** Fase 0 (Planejamento, Arquitetura e Documentação) concluída. A implementação da aplicação inicia na Fase 1 após aprovação.

## Princípio Central

Dois caminhos de entrada (**Loja Digital** e **WhatsApp**), um **único motor de pedidos** no backend, uma **única central de pedidos** e um **painel de cozinha**.

## Stack Tecnológica

- **Frontend / BFF:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Banco e Autenticação:** PostgreSQL + Supabase Auth + Row Level Security (RLS)
- **Validação:** Zod
- **WhatsApp:** Evolution API v2 (infraestrutura compartilhada com instâncias isoladas por estabelecimento, atrás de interface desacoplada)
- **Agente de IA:** OpenAI API (executada apenas no servidor)
- **Testes:** Vitest + Playwright

## Documentação (Fonte de Verdade)

Toda a especificação técnica e funcional está organizada em `docs/`:

1. [Visão do Produto](docs/01-visao-do-produto.md)
2. [Requisitos Funcionais](docs/02-requisitos-funcionais.md)
3. [Arquitetura](docs/03-arquitetura.md)
4. [Modelo de Dados](docs/04-modelo-de-dados.md)
5. [Regras de Negócio](docs/05-regras-de-negocio.md)
6. [Fluxos de Usuário](docs/06-fluxos-de-usuario.md)
7. [WhatsApp e Evolution API](docs/07-whatsapp-e-evolution-api.md)
8. [Agente de IA](docs/08-agente-ia.md)
9. [Segurança e LGPD](docs/09-seguranca-e-lgpd.md)
10. [Plano de Testes](docs/10-plano-de-testes.md)
11. [Deploy e Operação](docs/11-deploy-e-operacao.md)
12. [Roadmap e Status](docs/12-roadmap-e-status.md)
13. [Adendo: WhatsApp e Hospedagem](docs/13-adendo-configuracao-whatsapp-hospedagem.md)
14. [Adendo: Evolution API v2](docs/14-adendo-evolution-api.md)
15. [Decisões Técnicas (ADR)](docs/15-decisoes-tecnicas.md)

## Configuração Inicial (A partir da Fase 1)

1. Copie `.env.example` para `.env.local` e preencha as variáveis sem expor segredos no controle de versão.
2. No Windows PowerShell com *ExecutionPolicy* restrita, utilize `npm.cmd` e `npx.cmd` em vez de `npm` / `npx`.
3. As instruções completas de execução, migrações e testes serão atualizadas neste `README.md` conforme o avanço da Fase 1.
