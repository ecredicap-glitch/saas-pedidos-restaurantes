# 01 — Visão do Produto

**Status:** Especificação Definitiva do MVP  
**Data:** 07/12/2026  
**Nome do produto:** Provisório (não definir marca definitiva sem aprovação)

## 1. Propósito

Construir uma plataforma SaaS multitenant, 100% na nuvem e acessível por navegador, para que **pizzarias e lanchonetes brasileiras** recebam, centralizem e operem pedidos vindos do **cardápio digital** e do **WhatsApp** com apoio de um **agente de IA**.

O consumidor não instala aplicativo nem precisa criar conta no MVP. O estabelecimento não instala software local.

## 2. Princípio Central

**Dois caminhos de entrada, um único motor de pedidos e uma única central.**

- **Fluxo A (Cardápio primeiro):** Consumidor → Loja digital (`slug`) → Carrinho → Finalizar pelo WhatsApp → Agente recupera carrinho → Confirmação explícita → Central de pedidos → Cozinha.
- **Fluxo B (WhatsApp primeiro):** Consumidor → WhatsApp do estabelecimento → Agente atende e envia link da loja → Consumidor monta carrinho → Retorna ao WhatsApp → Agente recupera carrinho e contexto → Confirmação explícita → Central de pedidos → Cozinha.

## 3. Objetivos Comerciais do MVP

1. Cadastrar múltiplas pizzarias e lanchonetes isoladas (multitenancy).
2. Disponibilizar URL pública exclusiva e cardápio independente por loja.
3. Permitir montagem de carrinho com cálculo confiável no backend.
4. Centralizar pedidos de ambos os canais em uma única operação.
5. Exibir fila de preparação no painel da cozinha.
6. Oferecer atendimento receptivo assistido por IA no WhatsApp via Evolution API (uma instância isolada por estabelecimento).
7. Reduzir erros de anotação e acelerar o fechamento de pedidos.

## 4. Fora do Escopo do MVP

- Aplicativo nativo (Android/iOS).
- Servidor local, instalação no estabelecimento ou operação offline.
- Integração com iFood ou dezenas de PDVs.
- Aplicativo de entregadores ou roteirização logística.
- Estoque avançado ou fidelidade avançada.
- Pagamento online integrado (gateway).
- Disparos em massa, campanhas promocionais ou prospecção automática no WhatsApp.
- Relatórios avançados ou previsões por IA.
