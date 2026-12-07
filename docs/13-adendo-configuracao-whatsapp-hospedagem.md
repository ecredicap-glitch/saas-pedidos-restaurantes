# 13 — Adendo: Configuração de WhatsApp e Comparativo de Hospedagem

**Orçamento máximo informado:** R$ 500,00 / mês.  
**Regra:** Nenhuma contratação paga deve ser feita sem aprovação explícita.

## 1. Requisitos Técnicos de Hospedagem

- **Next.js (App Router):** Pode rodar em PaaS serverless (Vercel) ou container Node.js em VPS/PaaS (Railway, Fly.io, VPS Docker).
- **PostgreSQL + Auth:** Supabase (gerenciado com RLS e Auth prontos) ou PostgreSQL dedicado.
- **Evolution API v2:** Exige servidor **persistente 24/7** (Docker + PostgreSQL + Redis) para manter sessões WebSocket/Baileys de múltiplas instâncias. **Não funciona em serverless puro.**
- **OpenAI API:** Consumo sob demanda no backend (`gpt-4o-mini`: ~US$ 0,15 / 1M tokens de entrada e US$ 0,60 / 1M tokens de saída; `gpt-4.1-mini`: ~US$ 0,40 / 1M entrada e US$ 1,60 / 1M saída). Para dezenas de milhares de mensagens/mês, o custo típico fica entre US$ 2 e US$ 10/mês.

## 2. Análise de Planos e Limites Comerciais

- **Vercel Hobby (US$ 0):** **Proibido para uso comercial** pelos Termos de Serviço da Vercel. Limite de 100 GB egress e 4 CPU-hours. Para uso comercial, exige **Vercel Pro (US$ 20/mês por assento)**.
- **Supabase Free (US$ 0):** Permite uso comercial para protótipos/MVPs, mas **pausa o projeto após 7 dias de inatividade**, limita o banco a **500 MB** e **não inclui backups automáticos** — inadequado para produção comercial real. **Supabase Pro (US$ 25/mês)** remove pausa, inclui 8 GB de banco, 100k MAUs, 250 GB egress e backups diários de 7 dias.
- **Hetzner Cloud VPS:** Instância CX23 (2 vCPU, 4 GB RAM, 20 TB tráfego na UE) por **~€ 5,49/mês** (+ € 0,50 IPv4 ≈ € 6/mês). Suporta Docker com Evolution API v2 + Redis + Postgres local (para a Evolution) e até o próprio Next.js via Coolify/Dokploy/Nginx, exigindo administração Linux/Docker.
- **Railway:** Plano Hobby (US$ 5/mês + uso); Evolution API + Postgres + Redis 24/7 costumam custar **US$ 12 a US$ 20+/mês**. Plano Pro inicia em **US$ 20/mês**.
- **Fly.io:** Compute ~US$ 6,70/mês (1 GB RAM) + volumes (US$ 0,15/GB), porém Postgres gerenciado inicia em US$ 38/mês.

## 3. Comparativo dos 3 Cenários (Valores Estimados)

*(Estimativa considerando câmbio aproximado de 1 USD ≈ R$ 5,80–6,00 e 1 EUR ≈ R$ 6,20–6,40; valores exatos dependem da cotação e IOF no momento da contratação.)*

| Cenário | Composição | Custo Mensal Estimado | Adequado para Uso Comercial? | Prós e Contras |
| :--- | :--- | :--- | :--- | :--- |
| **1. Protótipo de Menor Custo** | Next.js local/homologação + Supabase Free (US$ 0) + Evolution API em VPS mínima (€ 6) ou Docker local + OpenAI (~US$ 2) | **~R$ 15 a R$ 55/mês** (ou R$ 0 em Docker local) | **Não** (apenas testes e piloto controlado) | Custo mínimo; porém Supabase Free pausa em 7 dias sem uso e não tem backup. |
| **2. Melhor Equilíbrio para Produção (RECOMENDADO)** | **Supabase Pro** (US$ 25/mês: Banco + Auth + Backups) + **VPS Hetzner/Contabo/equivalente 4 GB RAM** (~€ 6–8/mês: Next.js + Evolution API v2 + Redis em Docker com HTTPS/Nginx ou Coolify) + **OpenAI API** (~US$ 5/mês) | **~R$ 215 a R$ 260/mês** (bem abaixo do teto de R$ 500) | **Sim** (uso comercial estável com backups) | Evita pagar US$ 20 na Vercel Pro + US$ 20 no Railway; mantém Supabase gerenciado com RLS/Auth/Backups e Evolution API 24/7 estável. |
| **3. Estrutura Preparada para Crescimento** | **Vercel Pro** (US$ 20/mês) + **Supabase Pro** (US$ 25/mês) + **VPS dedicada 8 GB RAM ou Railway Pro** (~US$ 15–25/mês) para Evolution API + **OpenAI API** (~US$ 10/mês) | **~R$ 410 a R$ 480/mês** (no limite do teto de R$ 500) | **Sim** (alta escalabilidade e menor carga operacional no Next.js) | Deploy global automático na Vercel e separação total entre app web e servidor de WhatsApp. |

## 4. Recomendação Técnica

Recomenda-se iniciar o desenvolvimento (Fases 1 a 8) **sem custos de nuvem paga** (ambiente local + Docker para Evolution API + Supabase Free apenas para desenvolvimento), e ao chegar na **Fase 9/10 (Piloto/Produção)** adotar o **Cenário 2 (Melhor Equilíbrio)**:
- **Supabase Pro (US$ 25/mês)** para PostgreSQL, Auth, RLS e backups automáticos diários.
- **1 VPS Linux com 4 GB RAM (~€ 6–8/mês)** rodando Docker (Evolution API v2 + Redis + container Next.js com proxy reverso HTTPS), mantendo tudo dentro de ~R$ 220–260/mês — menos da metade do teto de R$ 500, sem violações de termos comerciais e com folga financeira para créditos da OpenAI e domínio `.com.br` (~R$ 40/ano).
