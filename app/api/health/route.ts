import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/db/config";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    phase: 1,
    supabaseConfigured: isSupabaseConfigured(),
    whatsappMode: process.env.WHATSAPP_SIMULATION_MODE === "true" ? "simulation" : "unconfigured",
    timestampUtc: new Date().toISOString(),
  });
}
