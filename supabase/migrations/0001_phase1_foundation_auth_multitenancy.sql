-- ============================================================================
-- FASE 1: Fundação, Autenticação, Estabelecimentos e Multitenancy (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Função auxiliar para atualizar updated_at em UTC
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. Estabelecimentos (Tenants)
CREATE TABLE IF NOT EXISTS public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) >= 2),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  business_type text NOT NULL CHECK (business_type IN ('pizzeria', 'snack_bar')),
  phone text,
  address_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
  visual_config_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Perfis de Usuários (vinculados a auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email text NOT NULL,
  is_platform_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Vínculos Usuário <-> Estabelecimento (RBAC)
CREATE TABLE IF NOT EXISTS public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'manager', 'attendant', 'kitchen')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (company_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_memberships_user_id ON public.memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_memberships_company_id ON public.memberships(company_id);

-- 4. Configurações por Estabelecimento
CREATE TABLE IF NOT EXISTS public.company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL UNIQUE REFERENCES public.companies(id) ON DELETE CASCADE,
  pizza_multi_flavor_rule text NOT NULL DEFAULT 'highest'
    CHECK (pizza_multi_flavor_rule IN ('highest', 'average', 'sum_proportional')),
  allow_ai_confirm_after_handoff boolean NOT NULL DEFAULT false,
  min_order_cents integer NOT NULL DEFAULT 0 CHECK (min_order_cents >= 0),
  whatsapp_greeting text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_company_settings_updated_at
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Logs de Auditoria
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  actor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_company_created
  ON public.audit_logs(company_id, created_at DESC);

-- ============================================================================
-- FUNÇÃO DE AUTORIZAÇÃO MULTITENANT & ROW LEVEL SECURITY (RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.user_has_company_access(
  target_company_id uuid,
  allowed_roles text[] DEFAULT NULL
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.company_id = target_company_id
      AND m.user_id = auth.uid()
      AND m.is_active = true
      AND (allowed_roles IS NULL OR m.role = ANY(allowed_roles))
  );
$$;

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policies: users
CREATE POLICY users_select_own ON public.users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY users_update_own ON public.users
  FOR UPDATE USING (id = auth.uid());

-- Policies: companies
CREATE POLICY companies_select_member ON public.companies
  FOR SELECT USING (public.user_has_company_access(id, NULL));

CREATE POLICY companies_update_admin ON public.companies
  FOR UPDATE USING (public.user_has_company_access(id, ARRAY['owner', 'manager']));

-- Policies: memberships
CREATE POLICY memberships_select_own_or_admin ON public.memberships
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.user_has_company_access(company_id, ARRAY['owner', 'manager'])
  );

CREATE POLICY memberships_manage_owner ON public.memberships
  FOR ALL USING (public.user_has_company_access(company_id, ARRAY['owner']))
  WITH CHECK (public.user_has_company_access(company_id, ARRAY['owner']));

-- Policies: company_settings
CREATE POLICY company_settings_select_member ON public.company_settings
  FOR SELECT USING (public.user_has_company_access(company_id, NULL));

CREATE POLICY company_settings_update_admin ON public.company_settings
  FOR UPDATE USING (public.user_has_company_access(company_id, ARRAY['owner', 'manager']));

-- Policies: audit_logs
CREATE POLICY audit_logs_select_admin ON public.audit_logs
  FOR SELECT USING (
    company_id IS NOT NULL
    AND public.user_has_company_access(company_id, ARRAY['owner', 'manager'])
  );
