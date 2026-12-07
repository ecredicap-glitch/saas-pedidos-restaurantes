import { describe, expect, it } from "vitest";
import { AuthorizationError, type SessionContext } from "@/lib/auth/tenant-guard";
import type {
  CreateEstablishmentInput,
  EstablishmentRecord,
  EstablishmentRepository,
} from "@/modules/establishments/repository";
import { EstablishmentService } from "@/modules/establishments/service";
import type { MemberRole } from "@/lib/validations/auth";

class InMemoryTestEstablishmentRepository implements EstablishmentRepository {
  private companies: EstablishmentRecord[] = [];
  private memberships: Array<{ companyId: string; userId: string; role: MemberRole }> = [];
  public audits: Array<{ companyId: string | null; actorId: string; action: string }> = [];

  async findBySlug(slug: string): Promise<EstablishmentRecord | null> {
    return this.companies.find((c) => c.slug === slug) ?? null;
  }

  async findByIdForUser(companyId: string, userId: string): Promise<EstablishmentRecord | null> {
    const hasMembership = this.memberships.some(
      (m) => m.companyId === companyId && m.userId === userId
    );
    if (!hasMembership) return null;
    return this.companies.find((c) => c.id === companyId) ?? null;
  }

  async listForUser(userId: string) {
    return this.memberships
      .filter((m) => m.userId === userId)
      .map((m) => {
        const company = this.companies.find((c) => c.id === m.companyId)!;
        return { ...company, role: m.role };
      });
  }

  async createWithOwner(input: CreateEstablishmentInput): Promise<EstablishmentRecord> {
    const record: EstablishmentRecord = {
      id: `comp-${this.companies.length + 1}`,
      name: input.name,
      slug: input.slug,
      businessType: input.businessType,
      phone: input.phone ?? null,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    this.companies.push(record);
    this.memberships.push({
      companyId: record.id,
      userId: input.ownerUserId,
      role: "owner",
    });
    return record;
  }

  async logAudit(entry: { companyId: string | null; actorId: string; action: string }) {
    this.audits.push({
      companyId: entry.companyId,
      actorId: entry.actorId,
      action: entry.action,
    });
  }
}

describe("Isolamento multitenant entre dois estabelecimentos", () => {
  it("impede que usuário do estabelecimento A acesse dados do estabelecimento B", async () => {
    const repo = new InMemoryTestEstablishmentRepository();
    const service = new EstablishmentService(repo);

    const baseUserA: SessionContext = {
      userId: "user-a",
      email: "a@pizzaria.com",
      fullName: "Dono A",
      isPlatformAdmin: false,
      memberships: [],
      activeCompanyId: null,
      activeRole: null,
    };

    const baseUserB: SessionContext = {
      userId: "user-b",
      email: "b@lanchonete.com",
      fullName: "Dono B",
      isPlatformAdmin: false,
      memberships: [],
      activeCompanyId: null,
      activeRole: null,
    };

    const pizzariaA = await service.createForSession(baseUserA, {
      name: "Pizzaria Alfa",
      slug: "pizzaria-alfa",
      businessType: "pizzeria",
    });

    const lanchoneteB = await service.createForSession(baseUserB, {
      name: "Lanchonete Beta",
      slug: "lanchonete-beta",
      businessType: "snack_bar",
    });

    const sessionA: SessionContext = {
      ...baseUserA,
      memberships: [
        {
          companyId: pizzariaA.id,
          companyName: pizzariaA.name,
          companySlug: pizzariaA.slug,
          businessType: pizzariaA.businessType,
          isActive: true,
          role: "owner",
        },
      ],
      activeCompanyId: pizzariaA.id,
      activeRole: "owner",
    };

    const sessionB: SessionContext = {
      ...baseUserB,
      memberships: [
        {
          companyId: lanchoneteB.id,
          companyName: lanchoneteB.name,
          companySlug: lanchoneteB.slug,
          businessType: lanchoneteB.businessType,
          isActive: true,
          role: "owner",
        },
      ],
      activeCompanyId: lanchoneteB.id,
      activeRole: "owner",
    };

    // Cada usuário lista apenas seu próprio estabelecimento
    const listA = await service.listForSession(sessionA);
    const listB = await service.listForSession(sessionB);
    expect(listA).toHaveLength(1);
    expect(listA[0].id).toBe(pizzariaA.id);
    expect(listB).toHaveLength(1);
    expect(listB[0].id).toBe(lanchoneteB.id);

    // Acesso permitido ao próprio tenant
    expect((await service.getByIdForSession(sessionA, pizzariaA.id)).slug).toBe("pizzaria-alfa");
    expect((await service.getByIdForSession(sessionB, lanchoneteB.id)).slug).toBe("lanchonete-beta");

    // Acesso cruzado bloqueado (403)
    await expect(service.getByIdForSession(sessionA, lanchoneteB.id)).rejects.toThrowError(
      AuthorizationError
    );
    await expect(service.getByIdForSession(sessionB, pizzariaA.id)).rejects.toThrowError(
      AuthorizationError
    );

    // Slug duplicado bloqueado
    await expect(
      service.createForSession(sessionA, {
        name: "Outra Pizzaria",
        slug: "lanchonete-beta",
        businessType: "pizzeria",
      })
    ).rejects.toThrow("Já existe um estabelecimento utilizando este slug.");

    // Auditoria registrada para ambos
    expect(repo.audits).toHaveLength(2);
  });

  it("bloqueia listagem e criação sem autenticação", async () => {
    const service = new EstablishmentService(new InMemoryTestEstablishmentRepository());
    await expect(service.listForSession(null)).rejects.toThrowError(AuthorizationError);
    await expect(
      service.createForSession(null, {
        name: "Sem Auth",
        slug: "sem-auth",
        businessType: "pizzeria",
      })
    ).rejects.toThrowError(AuthorizationError);
  });
});
