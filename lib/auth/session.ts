import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/db/config";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import {
  ACTIVE_COMPANY_COOKIE,
  resolveActiveMembership,
  type AuthenticatedMembership,
  type SessionContext,
} from "./tenant-guard";

export async function getSessionContext(): Promise<SessionContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("users")
    .select("full_name, email, is_platform_admin")
    .eq("id", user.id)
    .maybeSingle();

  const { data: membershipRows } = await supabase
    .from("memberships")
    .select(
      `
      role,
      is_active,
      companies:company_id (
        id,
        name,
        slug,
        business_type,
        is_active
      )
    `
    )
    .eq("user_id", user.id)
    .eq("is_active", true);

  const memberships: AuthenticatedMembership[] = [];
  for (const row of membershipRows ?? []) {
    const company = Array.isArray(row.companies) ? row.companies[0] : row.companies;
    if (!company) continue;
    memberships.push({
      companyId: company.id,
      companyName: company.name,
      companySlug: company.slug,
      businessType: company.business_type,
      isActive: company.is_active,
      role: row.role,
    });
  }

  const cookieStore = await cookies();
  const requestedCompanyId = cookieStore.get(ACTIVE_COMPANY_COOKIE)?.value ?? null;
  const active = resolveActiveMembership(memberships, requestedCompanyId) ?? memberships[0] ?? null;

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    fullName: profile?.full_name ?? user.email ?? "Usuário",
    isPlatformAdmin: Boolean(profile?.is_platform_admin),
    memberships,
    activeCompanyId: active?.companyId ?? null,
    activeRole: active?.role ?? null,
  };
}
