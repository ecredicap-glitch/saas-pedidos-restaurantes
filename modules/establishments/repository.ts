import { createSupabaseAdminClient } from "@/lib/db/supabase-server";
import type { BusinessType, MemberRole } from "@/lib/validations/auth";

export interface EstablishmentRecord {
  id: string;
  name: string;
  slug: string;
  businessType: BusinessType;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateEstablishmentInput {
  ownerUserId: string;
  name: string;
  slug: string;
  businessType: BusinessType;
  phone?: string;
}

export interface EstablishmentRepository {
  findBySlug(slug: string): Promise<EstablishmentRecord | null>;
  findByIdForUser(companyId: string, userId: string): Promise<EstablishmentRecord | null>;
  listForUser(userId: string): Promise<Array<EstablishmentRecord & { role: MemberRole }>>;
  createWithOwner(input: CreateEstablishmentInput): Promise<EstablishmentRecord>;
  logAudit(entry: {
    companyId: string | null;
    actorId: string;
    action: string;
    entity: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void>;
}

export class SupabaseEstablishmentRepository implements EstablishmentRepository {
  private get admin() {
    return createSupabaseAdminClient();
  }

  async findBySlug(slug: string): Promise<EstablishmentRecord | null> {
    const { data, error } = await this.admin
      .from("companies")
      .select("id, name, slug, business_type, phone, is_active, created_at")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      businessType: data.business_type,
      phone: data.phone,
      isActive: data.is_active,
      createdAt: data.created_at,
    };
  }

  async findByIdForUser(companyId: string, userId: string): Promise<EstablishmentRecord | null> {
    const { data, error } = await this.admin
      .from("memberships")
      .select(
        `
        companies:company_id (
          id,
          name,
          slug,
          business_type,
          phone,
          is_active,
          created_at
        )
      `
      )
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) return null;
    const company = Array.isArray(data.companies) ? data.companies[0] : data.companies;
    if (!company) return null;

    return {
      id: company.id,
      name: company.name,
      slug: company.slug,
      businessType: company.business_type,
      phone: company.phone,
      isActive: company.is_active,
      createdAt: company.created_at,
    };
  }

  async listForUser(userId: string): Promise<Array<EstablishmentRecord & { role: MemberRole }>> {
    const { data, error } = await this.admin
      .from("memberships")
      .select(
        `
        role,
        companies:company_id (
          id,
          name,
          slug,
          business_type,
          phone,
          is_active,
          created_at
        )
      `
      )
      .eq("user_id", userId)
      .eq("is_active", true);

    if (error || !data) return [];

    const results: Array<EstablishmentRecord & { role: MemberRole }> = [];
    for (const row of data) {
      const company = Array.isArray(row.companies) ? row.companies[0] : row.companies;
      if (!company) continue;
      results.push({
        id: company.id,
        name: company.name,
        slug: company.slug,
        businessType: company.business_type,
        phone: company.phone,
        isActive: company.is_active,
        createdAt: company.created_at,
        role: row.role as MemberRole,
      });
    }
    return results;
  }

  async createWithOwner(input: CreateEstablishmentInput): Promise<EstablishmentRecord> {
    const { data: company, error: companyError } = await this.admin
      .from("companies")
      .insert({
        name: input.name,
        slug: input.slug,
        business_type: input.businessType,
        phone: input.phone ?? null,
      })
      .select("id, name, slug, business_type, phone, is_active, created_at")
      .single();

    if (companyError || !company) {
      throw new Error(companyError?.message ?? "Falha ao criar estabelecimento.");
    }

    const { error: membershipError } = await this.admin.from("memberships").insert({
      company_id: company.id,
      user_id: input.ownerUserId,
      role: "owner",
      is_active: true,
    });

    if (membershipError) {
      await this.admin.from("companies").delete().eq("id", company.id);
      throw new Error(membershipError.message);
    }

    const { error: settingsError } = await this.admin.from("company_settings").insert({
      company_id: company.id,
      pizza_multi_flavor_rule: "highest",
    });

    if (settingsError) {
      await this.admin.from("companies").delete().eq("id", company.id);
      throw new Error(settingsError.message);
    }

    return {
      id: company.id,
      name: company.name,
      slug: company.slug,
      businessType: company.business_type,
      phone: company.phone,
      isActive: company.is_active,
      createdAt: company.created_at,
    };
  }

  async logAudit(entry: {
    companyId: string | null;
    actorId: string;
    action: string;
    entity: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    await this.admin.from("audit_logs").insert({
      company_id: entry.companyId,
      actor_id: entry.actorId,
      action: entry.action,
      entity: entry.entity,
      entity_id: entry.entityId ?? null,
      metadata_json: entry.metadata ?? {},
    });
  }
}
