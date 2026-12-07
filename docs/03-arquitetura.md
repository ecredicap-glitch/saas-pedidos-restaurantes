# 03 — Arquitetura Técnica

## 1. Visão Geral

Aplicação web SaaS multitenant em **monólito modular**, operando na nuvem sem instalação local no estabelecimento.

## 2. Stack Tecnológica

| Camada | Tecnologia | Observação |
| :--- | :--- | :--- |
| Frontend & BFF/API | Next.js (App Router), React, TypeScript, Tailwind CSS | SSR/RSC para loja pública e painel administrativo |
| Validação | Zod | Validação estrita no servidor para APIs, webhooks e tools da IA |
| Banco de Dados & Auth | PostgreSQL + Supabase Auth + RLS | Isolamento por `company_id` em nível de banco e aplicação |
| WhatsApp Gateway | Evolution API v2 (infraestrutura compartilhada) | Adaptador desacoplado (`WhatsAppProvider`) |
| Agente de IA | OpenAI API (executada apenas no servidor) | Function calling controlado com validação server-side |
| Testes | Vitest (unitário/integração) + Playwright (E2E) | Cobertura de cálculos, isolamento e fluxos críticos |

## 3. Estrutura de Diretórios Planejada

```text
/
├── app/
│   ├── (auth)/              # Login, cadastro e recuperação
│   ├── (dashboard)/         # Painel administrativo, central de pedidos e cozinha
│   ├── (platform)/          # Administração global da plataforma
│   ├── loja/[slug]/         # Loja digital pública do estabelecimento
│   ├── api/                 # Rotas de API e webhooks (Evolution API)
│   └── layout.tsx
├── components/              # Componentes de UI reutilizáveis
├── modules/
│   ├── establishments/      # Lojas, configurações, horários, equipe
│   ├── catalog/             # Categorias, produtos, variações, sabores, adicionais, combos
│   ├── cart/                # Carrinho, tokens seguros e cálculo no backend
│   ├── orders/              # Motor único de pedidos, snapshots, status e eventos
│   ├── kitchen/             # Fila e transições da cozinha
│   ├── delivery/            # Zonas de entrega e cálculo de taxas
│   ├── whatsapp/            # Interface genérica + EvolutionWhatsAppAdapter + webhooks
│   └── ai-agent/            # Orquestrador OpenAI e ferramentas autorizadas
├── lib/
│   ├── auth/                # Sessão, contexto de tenant e RBAC
│   ├── db/                  # Clientes PostgreSQL/Supabase
│   ├── security/            # Rate limit, tokens CSPRNG, mascaramento de logs
│   └── validations/         # Schemas Zod compartilhados
├── supabase/
│   └── migrations/          # Migrações SQL versionadas e políticas RLS
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/                    # Documentação mestre (fonte de verdade)
├── .agents/rules/           # Regras persistentes do agente
└── AGENTS.md
```

## 4. Desacoplamento e Portabilidade

- **Motor Único de Pedidos (`modules/orders/`):** Tanto a loja digital quanto o agente de IA chamam os mesmos casos de uso para validar itens, calcular totais, criar rascunho e confirmar pedido.
- **Abstração de WhatsApp (`modules/whatsapp/`):** O restante do sistema interage apenas com a interface `WhatsAppProvider`. `EvolutionWhatsAppAdapter` implementa essa interface na v1, permitindo adicionar `MetaCloudWhatsAppAdapter` no futuro sem alterar o motor de pedidos, carrinho ou agente.
