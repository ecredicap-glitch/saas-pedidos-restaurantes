import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSessionContext } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/tenant-guard";
import { SupabaseEstablishmentRepository } from "@/modules/establishments/repository";
import { EstablishmentService } from "@/modules/establishments/service";

export async function GET() {
  try {
    const session = await getSessionContext();
    const service = new EstablishmentService(new SupabaseEstablishmentRepository());
    const establishments = await service.listForSession(session);
    return NextResponse.json({ establishments });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Erro ao listar estabelecimentos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionContext();
    const body = await request.json();
    const service = new EstablishmentService(new SupabaseEstablishmentRepository());
    const created = await service.createForSession(session, body);
    return NextResponse.json({ establishment: created }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos.", details: error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro ao criar estabelecimento." },
      { status: 400 }
    );
  }
}
