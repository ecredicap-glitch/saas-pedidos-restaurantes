import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/db/config";

export default function HomePage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          Fase 1 — Fundação, Autenticação e Multitenancy
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          SaaS de Pedidos para Pizzarias e Lanchonetes
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Plataforma multitenant na nuvem para centralizar pedidos do cardápio digital e do
          WhatsApp em um único motor de pedidos.
        </p>

        {!supabaseReady && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Ambiente sem credenciais Supabase:</strong> configure{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code> a partir de{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5">.env.example</code> e aplique a
            migração <code className="rounded bg-amber-100 px-1 py-0.5">0001</code> para habilitar
            autenticação e banco reais.
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Entrar no Painel
          </Link>
          <Link
            href="/cadastro"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
          >
            Cadastrar Estabelecimento
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Ir para Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
