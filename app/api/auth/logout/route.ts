import { NextResponse } from "next/server";
import { ACTIVE_COMPANY_COOKIE } from "@/lib/auth/tenant-guard";
import { isSupabaseConfigured } from "@/lib/db/config";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ACTIVE_COMPANY_COOKIE);
  return response;
}
