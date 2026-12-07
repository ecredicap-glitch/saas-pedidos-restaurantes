import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth/session";
import {
  ACTIVE_COMPANY_COOKIE,
  AuthorizationError,
  assertTenantAccess,
} from "@/lib/auth/tenant-guard";

const switchSchema = z.object({
  companyId: z.string().uuid("ID de estabelecimento inválido."),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionContext();
    const body = await request.json();
    const { companyId } = switchSchema.parse(body);

    const membership = assertTenantAccess(session, companyId);

    const response = NextResponse.json({ activeCompanyId: membership.companyId });
    response.cookies.set(ACTIVE_COMPANY_COOKIE, membership.companyId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    return response;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
