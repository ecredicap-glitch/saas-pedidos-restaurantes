import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/tenant-guard";
import { SupabaseEstablishmentRepository } from "@/modules/establishments/repository";
import { EstablishmentService } from "@/modules/establishments/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> }
) {
  try {
    const { companyId } = await context.params;
    const session = await getSessionContext();
    const service = new EstablishmentService(new SupabaseEstablishmentRepository());
    const establishment = await service.getByIdForSession(session, companyId);
    return NextResponse.json({ establishment });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Erro ao consultar estabelecimento." }, { status: 500 });
  }
}
