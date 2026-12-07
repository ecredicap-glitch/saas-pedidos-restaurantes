import type { MemberRole } from "@/lib/validations/auth";

export const ACTIVE_COMPANY_COOKIE = "saas_active_company_id";

export interface AuthenticatedMembership {
  companyId: string;
  companyName: string;
  companySlug: string;
  businessType: "pizzeria" | "snack_bar";
  isActive: boolean;
  role: MemberRole;
}

export interface SessionContext {
  userId: string;
  email: string;
  fullName: string;
  isPlatformAdmin: boolean;
  memberships: AuthenticatedMembership[];
  activeCompanyId: string | null;
  activeRole: MemberRole | null;
}

export class AuthorizationError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: 401 | 403 | 404 = 403) {
    super(message);
    this.name = "AuthorizationError";
    this.statusCode = statusCode;
  }
}

export function resolveActiveMembership(
  memberships: AuthenticatedMembership[],
  requestedCompanyId?: string | null
): AuthenticatedMembership | null {
  if (memberships.length === 0) {
    return null;
  }

  if (requestedCompanyId) {
    const matched = memberships.find((m) => m.companyId === requestedCompanyId);
    return matched ?? null;
  }

  return memberships[0];
}

export function assertTenantAccess(
  session: SessionContext | null,
  targetCompanyId: string,
  allowedRoles?: MemberRole[]
): AuthenticatedMembership {
  if (!session) {
    throw new AuthorizationError("Autenticação obrigatória.", 401);
  }

  const membership = session.memberships.find((m) => m.companyId === targetCompanyId);
  if (!membership) {
    throw new AuthorizationError(
      "Acesso negado: estabelecimento não pertence ao usuário autenticado.",
      403
    );
  }

  if (allowedRoles && !allowedRoles.includes(membership.role)) {
    throw new AuthorizationError(
      "Permissão insuficiente para executar esta operação.",
      403
    );
  }

  return membership;
}
