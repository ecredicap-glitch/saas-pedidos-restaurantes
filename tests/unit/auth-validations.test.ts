import { describe, expect, it } from "vitest";
import {
  AuthorizationError,
  assertTenantAccess,
  resolveActiveMembership,
  type SessionContext,
} from "@/lib/auth/tenant-guard";
import { registerEstablishmentSchema, slugSchema } from "@/lib/validations/auth";

describe("Validações de autenticação e slug", () => {
  it("aceita slugs válidos em minúsculas com hífen", () => {
    expect(slugSchema.parse("pizzaria-central-01")).toBe("pizzaria-central-01");
  });

  it("rejeita slugs com espaços ou caracteres inválidos", () => {
    expect(() => slugSchema.parse("Pizzaria Central!")).toThrow();
  });

  it("valida cadastro completo de estabelecimento", () => {
    const parsed = registerEstablishmentSchema.parse({
      fullName: "Maria Silva",
      email: "MARIA@PIZZARIA.COM",
      password: "SenhaForte123",
      companyName: "Pizzaria Central",
      companySlug: "pizzaria-central",
      businessType: "pizzeria",
    });
    expect(parsed.email).toBe("maria@pizzaria.com");
    expect(parsed.businessType).toBe("pizzeria");
  });
});

describe("Guardas de acesso multitenant (RBAC)", () => {
  const session: SessionContext = {
    userId: "user-1",
    email: "dono@loja1.com",
    fullName: "Dono Loja 1",
    isPlatformAdmin: false,
    memberships: [
      {
        companyId: "comp-1",
        companyName: "Pizzaria 1",
        companySlug: "pizzaria-1",
        businessType: "pizzeria",
        isActive: true,
        role: "owner",
      },
    ],
    activeCompanyId: "comp-1",
    activeRole: "owner",
  };

  it("bloqueia sessão nula com 401", () => {
    expect(() => assertTenantAccess(null, "comp-1")).toThrowError(AuthorizationError);
  });

  it("bloqueia acesso a estabelecimento de outro tenant com 403", () => {
    expect(() => assertTenantAccess(session, "comp-2")).toThrowError(AuthorizationError);
  });

  it("bloqueia papel sem permissão quando roles restritas são exigidas", () => {
    const kitchenSession: SessionContext = {
      ...session,
      memberships: [{ ...session.memberships[0], role: "kitchen" }],
      activeRole: "kitchen",
    };
    expect(() => assertTenantAccess(kitchenSession, "comp-1", ["owner", "manager"])).toThrowError(
      AuthorizationError
    );
  });

  it("ignora cookie forjado de companyId não pertencente ao usuário", () => {
    expect(resolveActiveMembership(session.memberships, "comp-invasor")).toBeNull();
    expect(resolveActiveMembership(session.memberships, "comp-1")?.companyId).toBe("comp-1");
  });
});
