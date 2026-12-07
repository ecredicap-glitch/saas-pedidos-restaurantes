---
description: As 25 regras permanentes de desenvolvimento, segurança, multitenancy e integridade de pedidos.
---

# Regras Permanentes de Desenvolvimento

1. Antes de alterar código, ler as regras e a documentação relevante em `docs/`.
2. Não reescrever módulos funcionais sem justificativa.
3. Não duplicar motor de pedidos (`modules/orders/`).
4. Não duplicar regras de cálculo (preços, variações, sabores de pizza, adicionais, combos e taxas ficam exclusivamente no backend).
5. Não misturar dados entre estabelecimentos (`company_id` obrigatório, RLS no PostgreSQL e validação server-side).
6. Não colocar segredos no frontend (`NEXT_PUBLIC_*` apenas para dados públicos seguros).
7. Não usar dados fictícios como dados reais.
8. Não criar botões sem funcionalidade.
9. Não considerar integração simulada como integração real.
10. Não declarar teste aprovado sem executá-lo após a última edição.
11. Não apagar dados de produção.
12. Não executar migrações destrutivas sem autorização explícita.
13. Não contratar serviços pagos sem aprovação (teto inicial: R$ 500).
14. Não alterar ou migrar número WhatsApp sem autorização.
15. Não implementar campanhas, prospecção automática ou disparos em massa.
16. Não permitir confirmação automática de pedidos sem confirmação explícita do consumidor.
17. Não confiar em preços, descontos ou totais enviados pelo navegador.
18. Não aceitar pedidos com produtos indisponíveis ou fora da área de entrega.
19. Não processar webhooks duplicados como novos pedidos (idempotência obrigatória).
20. Atualizar a documentação em `docs/` quando houver mudança arquitetural.
21. Manter histórico das decisões técnicas em `docs/15-decisoes-tecnicas.md`.
22. Informar bloqueios e riscos antes de avançar.
23. Priorizar integridade dos pedidos, segurança e estabilidade.
24. Manter a integração WhatsApp desacoplada do motor de pedidos (interface genérica de provedor).
25. Preservar a possibilidade de substituir a Evolution API no futuro (ex.: Meta Cloud API oficial).
