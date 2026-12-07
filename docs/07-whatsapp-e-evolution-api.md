# 07 — WhatsApp e Evolution API

## 1. Estratégia de Integração

- **Provedor MVP:** **Evolution API v2** hospedada em infraestrutura compartilhada na nuvem.
- **Isolamento por Estabelecimento:** A infraestrutura é compartilhada, mas **cada estabelecimento possui sua própria instância**, número próprio, sessão própria, QR Code próprio e histórico isolado em `whatsapp_connections`, `whatsapp_conversations` e `whatsapp_messages`.
- **Portabilidade:** Toda a lógica de negócio conversa apenas com a interface `WhatsAppProvider`. `EvolutionWhatsAppAdapter` é a implementação inicial, preservando a possibilidade de adotar a **Meta Cloud API oficial** no futuro sem reescrever o motor de pedidos ou o agente.

## 2. Interface `WhatsAppProvider` e `EvolutionWhatsAppAdapter`

Métodos mínimos obrigatórios:
- `createInstance(companyId, instanceName, webhookUrl)`
- `connectInstance(instanceName)` (retorna QR Code base64 / pairing code)
- `getConnectionStatus(instanceName)` (`open` | `connecting` | `close`)
- `sendTextMessage(instanceName, toPhone, text)`
- `disconnectInstance(instanceName)`
- `receiveWebhook(payload, headers)` / `processIncomingMessage(normalizedEvent)`
- `sendTypingIndicator(instanceName, toPhone)` (quando suportado pela versão instalada)

## 3. Processamento Seguro de Webhooks

1. Receber evento HTTP POST da Evolution API.
2. Validar origem (token/chave secreta configurada no cabeçalho ou rota).
3. Identificar a instância e buscar `whatsapp_connections` → `company_id`.
4. Validar que a instância pertence ao estabelecimento ativo.
5. **Ignorar eventos irrelevantes** e **nunca processar mensagens próprias (`fromMe === true`)** como mensagens de clientes.
6. Verificar idempotência em `webhook_events` (`UNIQUE(provider, provider_instance_id, event_id)`).
7. Normalizar remetente e conteúdo, registrar em `whatsapp_messages` e encaminhar ao agente.
8. Registrar resposta enviada e seu status real (`sent` ou `failed`).

## 4. Limites, Políticas e Riscos

- **Proibido:** disparos em massa, campanhas promocionais ou prospecção automática. Uso estritamente receptivo e operacional de pedidos.
- **Risco documentado:** A Evolution API é uma integração não oficial baseada em protocolo WhatsApp Web (Baileys). Pode sofrer desconexões, necessidade de releitura de QR Code, limitações ou bloqueios de número pela plataforma WhatsApp.
- **Resiliência:** O painel deve exibir status de conexão em tempo real, registrar `last_error`, alertar desconexões e permitir operação manual pela Central de Pedidos em caso de queda.
- **Modo Simulado:** Enquanto não houver instância real conectada, o ambiente de desenvolvimento/teste usará modo simulado explicitamente identificado (`is_simulated = true`).
