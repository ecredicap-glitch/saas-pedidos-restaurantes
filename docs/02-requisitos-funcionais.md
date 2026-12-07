# 02 — Requisitos Funcionais

## 1. Perfis de Usuário

| Perfil | Escopo | Permissões Principais |
| :--- | :--- | :--- |
| **Administrador da Plataforma** | Global | Consultar estabelecimentos, ativar/suspender lojas, suporte operacional com auditoria obrigatória. |
| **Proprietário / Gerente** | Estabelecimento | Gerenciar loja, cardápio, preços, horários, áreas/taxas de entrega, pagamentos, equipe, WhatsApp/IA, pedidos. |
| **Atendente** | Estabelecimento | Consultar pedidos, atualizar status permitidos, consultar clientes, assumir conversas encaminhadas pela IA. |
| **Cozinha** | Estabelecimento | Visualizar pedidos confirmados, atualizar etapas de preparação (`NOVO` → `EM_PREPARACAO` → `PRONTO`), ler observações. |
| **Consumidor** | Público (Loja/WhatsApp) | Consultar cardápio ativo, montar carrinho, informar entrega/retirada, finalizar e confirmar pedido pelo WhatsApp (sem login). |

## 2. Módulos Funcionais do MVP

### 2.1 Estabelecimentos e Autenticação
- Login seguro e gestão de sessão.
- Cadastro de estabelecimento: nome, telefone, endereço, tipo (`pizzeria` ou `snack_bar`), slug único, identidade visual e fuso horário.
- Associação de usuários ao estabelecimento via `memberships` com papéis e permissões.
- Ativação e suspensão de loja.

### 2.2 Cardápio Digital (Pizzarias e Lanchonetes)
- Categorias (CRUD, ordenação, ativação).
- Produtos (nome, descrição, imagem, preço base, disponibilidade, ordem, exclusão lógica).
- Variações e tamanhos (ex.: P, M, G, GG).
- Sabores e bordas configuráveis (para pizzarias: quantidade máxima de sabores por tamanho e regra comercial de preço por múltiplos sabores).
- Adicionais e observações.
- Combos simples.

### 2.3 Loja Digital Pública
- URL exclusiva (`/loja/[slug]`), responsiva para celular, tablet e desktop.
- Exibe apenas estabelecimentos ativos e produtos disponíveis.
- Identidade visual configurável por estabelecimento.
- Carrinho persistente com cálculo 100% no backend.

### 2.4 Entrega, Retirada e Pagamentos
- Modalidades: Entrega ou Retirada.
- Endereço completo, complemento, referência, bairro e cidade.
- Zonas/bairros atendidos com taxa e prazo estimado configurável (sem prometer horário exato).
- Bloqueio de confirmação como entrega quando o endereço estiver fora da área atendida.
- Formas de pagamento registradas: Dinheiro (com campo de troco), Pix, Cartão de Crédito e Cartão de Débito (na entrega/retirada). Sem gateway online no MVP.

### 2.5 Central de Pedidos e Painel da Cozinha
- Central única: número do pedido, cliente, telefone, origem (`web_whatsapp` ou `whatsapp_first`), data/hora, itens, variações, adicionais, observações, modalidade, endereço, pagamento, subtotal, taxa, total, status e histórico de eventos.
- Filtros por status, período, canal e número.
- Cozinha: colunas `NOVO`, `EM_PREPARACAO`, `PRONTO`, `CONCLUIDO` (e cancelados tratados na central). Pedidos não confirmados (`draft`) nunca entram na cozinha.
- Visão geral administrativa com pedidos do dia, faturamento apenas de pedidos confirmados/concluídos (excluindo cancelados e rascunhos), pedidos em aberto e concluídos.

### 2.6 WhatsApp (Evolution API) e Agente de IA
- Infraestrutura compartilhada da Evolution API com **uma instância isolada por estabelecimento**.
- Vinculação via QR Code, monitoramento de status, reconexão e desconexão autorizada.
- Agente de IA individualizado por estabelecimento usando exclusivamente ferramentas de backend para consultar dados reais, recuperar carrinho por token seguro, coletar dados faltantes, apresentar resumo, exigir confirmação explícita e encaminhar para atendimento humano quando necessário.
