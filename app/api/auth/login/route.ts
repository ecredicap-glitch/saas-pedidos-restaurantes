import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isSupabaseConfigured } from "@/lib/db/config";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase não configurado no ambiente (.env.local)." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.parse(body);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.email,
      password: parsed.password,
    });

    if (error || !data.user) {
      return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
    }

    return NextResponse.json({ ok: true, userId: data.user.id });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos.", details: error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Erro interno ao autenticar." }, { status: 500 });
  }
}
