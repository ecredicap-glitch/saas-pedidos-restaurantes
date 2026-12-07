# Regras Permanentes do Projeto — SaaS de Pedidos para Pizzarias e Lanchonetes

Este repositório segue governança estrita por fases e documentação como fonte de verdade.

## Regras Invioláveis de Desenvolvimento

1. Antes de alterar código, ler as regras em `.agents/rules/` e a documentação relevante em `docs/`.
2. Não reescrever módulos funcionais sem justificativa.
3. Não duplicar motor de pedidos.
4. Não duplicar regras de cálculo.
5. Não misturar dados entre estabelecimentos (multitenancy estrito via `company_id`, RLS e validação no backend).
6. Não colocar segredos no frontend.
7. Não usar dados fictícios como dados reais.
8. Não criar botões sem funcionalidade.
9. Não considerar integração simulada como integração real.
10. Não declarar teste aprovado sem executá-lo.
11. Não apagar dados de produção.
12. Não executar migrações destrutivas sem autorização.
13. Não contratar serviços sem aprovação.
14. Não alterar ou migrar número WhatsApp sem autorização.
15. Não implementar campanhas ou disparos em massa.
16. Não permitir confirmação automática de pedidos sem confirmação explícita do consumidor.
17. Não confiar em preços enviados pelo navegador.
18. Não aceitar pedidos com produtos indisponíveis.
19. Não processar webhooks duplicados como novos pedidos.
20. Atualizar a documentação quando houver mudança arquitetural.
21. Manter histórico das decisões técnicas em `docs/15-decisoes-tecnicas.md`.
22. Informar bloqueios e riscos antes de avançar.
23. Priorizar integridade dos pedidos, segurança e estabilidade.
24. Manter a integração WhatsApp desacoplada do motor de pedidos.
25. Preservar a possibilidade de substituir a Evolution API no futuro (ex.: Cloud API oficial da Meta).

## Governança por Fases

- Trabalhar uma fase por vez, seguindo `docs/12-roadmap-e-status.md`.
- Antes de cada fase: apresentar plano, listar arquivos afetados, informar dependências e identificar riscos.
- Depois de cada fase: executar testes, corrigir erros, atualizar documentação e apresentar evidências no formato obrigatório (`CONCLUÍDO`, `PENDENTE`, `BLOQUEIOS`, `TESTES`, `ARQUIVOS ALTERADOS`, `CUSTOS`, `RISCOS`, `PRÓXIMA AÇÃO`).
