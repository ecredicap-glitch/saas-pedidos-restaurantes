# 14 — Adendo Técnico: Evolution API v2 (Multi-Instância)

## 1. Arquitetura Multi-Instância

Na Evolution API v2, **uma única instalação (container + Postgres + Redis)** gerencia **múltiplas instâncias independentes**. Cada estabelecimento do SaaS recebe um `instanceName` único (ex.: `tenant_<company_id_curto>`), gerando sessão Baileys, número de WhatsApp e QR Code próprios.

## 2. Endpoints Oficiais da Evolution API v2 Verificados

Autenticação padrão em todas as requisições via header `apikey: <EVOLUTION_API_KEY>`.

### 2.1 Criar Instância e Configurar Webhook
- **Endpoint:** `POST /instance/create`
- **Payload:**
```json
{
  "instanceName": "tenant_exemplo_01",
  "qrcode": true,
  "integration": "WHATSAPP-BAILEYS",
  "webhook": {
    "url": "https://seu-dominio.com/api/webhooks/evolution",
    "webhookByEvents": false,
    "webhookBase64": false,
    "webhookEvents": [
      "QRCODE_UPDATED",
      "CONNECTION_UPDATE",
      "MESSAGES_UPSERT",
      "MESSAGES_UPDATE",
      "SEND_MESSAGE"
    ]
  }
}
```

### 2.2 Atualizar Webhook Separadamente
- **Endpoint:** `POST /webhook/set/{instanceName}`
- **Payload:** `{ "enabled": true, "url": "...", "webhook_by_events": false, "webhook_base64": false, "events": [...] }`

### 2.3 Conectar / Obter QR Code
- **Endpoint:** `GET /instance/connect/{instanceName}`
- Retorna QR Code em base64 ou código de pareamento para exibição exclusiva ao administrador autenticado do estabelecimento.

### 2.4 Consultar Estado da Conexão
- **Endpoint:** `GET /instance/connectionState/{instanceName}`
- Estados típicos: `open` (conectado), `connecting`, `close` (desconectado).

### 2.5 Enviar Mensagem de Texto
- **Endpoint:** `POST /message/sendText/{instanceName}`
- **Payload:** `{ "number": "5511999999999", "text": "Mensagem..." }`

### 2.6 Desconectar / Logout
- **Endpoint:** `DELETE /instance/logout/{instanceName}`

## 3. Boas Práticas Obrigatórias no SaaS

1. **Verificação de Tenant:** Ao receber um webhook, mapear `instance` → `whatsapp_connections.provider_instance_id` → `company_id`. Nunca aceitar `company_id` arbitrário.
2. **Filtro de Mensagens Próprias:** Ignorar eventos onde `data.key.fromMe === true` para evitar loops infinitos com o agente de IA.
3. **Idempotência:** Usar `data.key.id` (ID da mensagem) + `instanceName` + `event` em `webhook_events` para descartar entregas duplicadas.
4. **Riscos Operacionais:** Por ser integração não oficial, desconexões espontâneas ou restrições de conta WhatsApp podem ocorrer. O sistema deve alertar o estabelecimento no painel e nunca prometer SLA de 100% do canal WhatsApp.
