import {
  AuthorizationError,
  assertTenantAccess,
  type SessionContext,
} from "@/lib/auth/tenant-guard";
import { createEstablishmentSchema } from "@/lib/validations/auth";
import type { EstablishmentRecord, EstablishmentRepository } from "./repository";

export class EstablishmentService {
  constructor(private readonly repo: EstablishmentRepository) {}

  async listForSession(session: SessionContext | null) {
    if (!session) {
      throw new AuthorizationError("Autenticação obrigatória.", 401);
    }
    return this.repo.listForUser(session.userId);
  }

  async getByIdForSession(session: SessionContext | null, companyId: string): Promise<EstablishmentRecord> {
    assertTenantAccess(session, companyId);
    const record = await this.repo.findByIdForUser(companyId, session!.userId);
    if (!record) {
      throw new AuthorizationError("Estabelecimento não encontrado ou sem permissão.", 404);
    }
    return record;
  }

  async createForSession(
    session: SessionContext | null,
    rawInput: unknown
  ): Promise<EstablishmentRecord> {
    if (!session) {
      throw new AuthorizationError("Autenticação obrigatória.", 401);
    }

    const parsed = createEstablishmentSchema.parse(rawInput);
    const existing = await this.repo.findBySlug(parsed.slug);
    if (existing) {
      throw new Error("Já existe um estabelecimento utilizando este slug.");
    }

    const created = await this.repo.createWithOwner({
      ownerUserId: session.userId,
      name: parsed.name,
      slug: parsed.slug,
      businessType: parsed.businessType,
      phone: parsed.phone,
    });

    await this.repo.logAudit({
      companyId: created.id,
      actorId: session.userId,
      action: "establishment.created",
      entity: "companies",
      entityId: created.id,
      metadata: { slug: created.slug, businessType: created.businessType },
    });

    return created;
  }
}
