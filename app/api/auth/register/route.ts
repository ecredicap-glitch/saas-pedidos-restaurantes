import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ACTIVE_COMPANY_COOKIE } from "@/lib/auth/tenant-guard";
import { isSupabaseConfigured } from "@/lib/db/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/db/supabase-server";
import { registerEstablishmentSchema } from "@/lib/validations/auth";
import { SupabaseEstablishmentRepository } from "@/modules/establishments/repository";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase não configurado no ambiente (.env.local)." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerEstablishmentSchema.parse(body);

    const repo = new SupabaseEstablishmentRepository();
    const existingSlug = await repo.findBySlug(parsed.companySlug);
    if (existingSlug) {
      return NextResponse.json(
        { error: "Este slug já está em uso por outro estabelecimento." },
        { status: 409 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: createdAuth, error: signUpError } = await admin.auth.admin.createUser({
      email: parsed.email,
      password: parsed.password,
      email_confirm: true,
    });

    if (signUpError || !createdAuth.user) {
      return NextResponse.json(
        { error: signUpError?.message ?? "Não foi possível criar a conta." },
        { status: 400 }
      );
    }

    const userId = createdAuth.user.id;

    const { error: profileError } = await admin.from("users").insert({
      id: userId,
      full_name: parsed.fullName,
      email: parsed.email,
    });

    if (profileError) {
      await admin.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    let company;
    try {
      company = await repo.createWithOwner({
        ownerUserId: userId,
        name: parsed.companyName,
        slug: parsed.companySlug,
        businessType: parsed.businessType,
        phone: parsed.phone,
      });
    } catch (err) {
      await admin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Erro ao criar estabelecimento." },
        { status: 500 }
      );
    }

    await repo.logAudit({
      companyId: company.id,
      actorId: userId,
      action: "auth.register_with_establishment",
      entity: "companies",
      entityId: company.id,
    });

    const supabase = await createSupabaseServerClient();
    await supabase.auth.signInWithPassword({
      email: parsed.email,
      password: parsed.password,
    });

    const response = NextResponse.json({ userId, company }, { status: 201 });
    response.cookies.set(ACTIVE_COMPANY_COOKIE, company.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos.", details: error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Erro interno ao registrar conta." }, { status: 500 });
  }
}
