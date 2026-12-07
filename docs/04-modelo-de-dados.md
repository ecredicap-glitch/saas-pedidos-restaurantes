# 04 — Modelo de Dados

## 1. Diretrizes Gerais

- Todas as chaves primárias utilizam `uuid` (`gen_random_uuid()`).
- Todas as datas são armazenadas em **UTC** (`timestamptz`) e convertidas para o fuso horário do estabelecimento (`companies.timezone`, padrão `America/Sao_Paulo`) apenas na apresentação.
- Todas as entidades operacionais possuem `company_id` com chave estrangeira para `companies(id)` e índice composto para consultas por tenant.
- Valores monetários são armazenados em **centavos** (`integer`) para evitar erros de ponto flutuante.
- Exclusão lógica (`deleted_at`) é aplicada em produtos/categorias para manter integridade referencial, além de **snapshots completos** em `order_items`.

## 2. Tabelas Mínimas Obrigatórias

### 2.1 Multitenancy e Acesso
- **`companies`**: `id`, `name`, `slug` (único), `business_type` (`pizzeria` | `snack_bar`), `phone`, `address_json`, `timezone`, `visual_config_json`, `is_active`, `created_at`, `updated_at`.
- **`users`**: `id` (vinculado a `auth.users`), `full_name`, `email`, `is_platform_admin`, `created_at`, `updated_at`.
- **`memberships`**: `id`, `company_id`, `user_id`, `role` (`owner` | `manager` | `attendant` | `kitchen`), `is_active`, `created_at` — `UNIQUE(company_id, user_id)`.
- **`company_settings`**: `id`, `company_id` (único), `pizza_multi_flavor_rule` (`highest` | `average` | `sum_proportional`), `allow_ai_confirm_after_handoff`, `min_order_cents`, `whatsapp_greeting`, `created_at`, `updated_at`.
- **`business_hours`**: `id`, `company_id`, `day_of_week` (0–6), `open_time`, `close_time`, `is_closed`.

### 2.2 Catálogo
- **`catalog_categories`**: `id`, `company_id`, `name`, `description`, `sort_order`, `is_active`, `deleted_at`.
- **`products`**: `id`, `company_id`, `category_id`, `name`, `description`, `image_url`, `product_type` (`standard` | `pizza` | `combo`), `base_price_cents`, `is_available`, `allows_notes`, `sort_order`, `deleted_at`, `created_at`, `updated_at`.
- **`product_variants`**: `id`, `company_id`, `product_id`, `name` (ex.: Broto, Média, Grande), `price_cents`, `max_flavors` (padrão 1), `sort_order`, `is_available`.
- **`product_options`**: `id`, `company_id`, `product_id`, `option_group` (ex.: `flavor`, `crust`), `name`, `price_cents`, `is_available`, `sort_order`.
- **`addons`**: `id`, `company_id`, `name`, `price_cents`, `is_available` + tabela associativa `product_addons(company_id, product_id, addon_id)`.
- **`combos`**: `id`, `company_id`, `product_id`, `components_json`, `discount_cents`.

### 2.3 Clientes, Carrinhos e Pedidos
- **`customers`**: `id`, `company_id`, `name`, `phone`, `default_address_json`, `created_at`, `updated_at` — `UNIQUE(company_id, phone)`.
- **`carts`**: `id`, `company_id`, `public_token` (único, CSPRNG 32 bytes hex), `customer_phone`, `status` (`active` | `converted` | `expired`), `fulfillment_type` (`delivery` | `pickup`), `delivery_zone_id`, `delivery_address_json`, `payment_method`, `change_for_cents`, `subtotal_cents`, `delivery_fee_cents`, `total_cents`, `expires_at`, `created_at`, `updated_at`.
- **`cart_items`**: `id`, `company_id`, `cart_id`, `product_id`, `variant_id`, `quantity`, `selected_options_json`, `selected_addons_json`, `notes`, `unit_price_cents`, `total_price_cents`.
- **`orders`**: `id`, `company_id`, `order_number` (sequencial por `company_id`), `cart_id`, `customer_id`, `channel` (`web_whatsapp` | `whatsapp_first`), `status` (`draft` | `confirmed` | `preparing` | `ready` | `completed` | `cancelled`), `fulfillment_type`, `delivery_address_json`, `payment_method`, `change_for_cents`, `payment_status` (`pending` | `paid`), `subtotal_cents`, `delivery_fee_cents`, `total_cents`, `idempotency_key` (único por `company_id`), `confirmed_at`, `cancelled_at`, `cancellation_reason`, `created_at`, `updated_at`.
- **`order_items`**: `id`, `company_id`, `order_id`, `product_id`, `product_name_snapshot`, `variant_name_snapshot`, `options_snapshot_json`, `addons_snapshot_json`, `unit_price_cents`, `quantity`, `total_price_cents`, `notes`.
- **`order_events`**: `id`, `company_id`, `order_id`, `from_status`, `to_status`, `actor_type` (`customer` | `staff` | `ai_agent` | `system`), `actor_id`, `metadata_json`, `created_at`.

### 2.4 Entrega, WhatsApp e Auditoria
- **`delivery_zones`**: `id`, `company_id`, `neighborhood`, `city`, `fee_cents`, `estimated_minutes_min`, `estimated_minutes_max`, `is_active`.
- **`whatsapp_connections`**: `id`, `company_id` (único por provedor ativo), `provider` (`evolution_api` | `meta_cloud`), `provider_instance_id`, `connection_status` (`disconnected` | `connecting` | `connected` | `error`), `connected_phone`, `last_connected_at`, `last_error`, `created_at`, `updated_at`.
- **`whatsapp_conversations`**: `id`, `company_id`, `connection_id`, `customer_phone`, `customer_id`, `active_cart_id`, `status` (`ai_active` | `human_handoff` | `closed`), `last_customer_message_at`, `created_at`, `updated_at`.
- **`whatsapp_messages`**: `id`, `company_id`, `conversation_id`, `external_message_id`, `direction` (`inbound` | `outbound`), `sender_type` (`customer` | `ai_agent` | `staff` | `system`), `content`, `delivery_status` (`pending` | `sent` | `failed`), `is_simulated`, `created_at`.
- **`webhook_events`**: `id`, `provider`, `provider_instance_id`, `event_id`, `event_type`, `payload_hash`, `status` (`received` | `processed` | `ignored` | `failed`), `error_message`, `processed_at`, `created_at` — `UNIQUE(provider, provider_instance_id, event_id)`.
- **`audit_logs`**: `id`, `company_id`, `actor_id`, `action`, `entity`, `entity_id`, `metadata_json`, `created_at`.

## 3. Políticas de Acesso (RLS)

Todas as tabelas operacionais terão `ENABLE ROW LEVEL SECURITY` no PostgreSQL. Usuários autenticados só acessam linhas cujo `company_id` pertença a um registro ativo em `memberships` para `auth.uid()`. Operações públicas (leitura do cardápio ativo por `slug` e manipulação de carrinho via `public_token`) passam por rotas/serviços server-side validados.
