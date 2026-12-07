import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { getSessionContext } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/config";
import Link from "next/link";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <h1 className="text-xl font-bold">Supabase não configurado</h1>
          <p className="mt-2 text-sm">
            Configure as variáveis de ambiente em <code>.env.local</code> e execute a migração{" "}
            <code>0001_phase1_foundation_auth_multitenancy.sql</code> para acessar o painel
            autenticado.
          </p>
          <Link href="/" className="mt-4 inline-block text-sm font-medium underline">
            Voltar ao início
          </Link>
        </div>
      </main>
    );
  }

  const session = await getSessionContext();
  if (!session) {
    redirect("/login");
  }

  const activeMembership = session.memberships.find(
    (m) => m.companyId === session.activeCompanyId
  );

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Painel Multitenant — Fase 1
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            {activeMembership ? activeMembership.companyName : "Sem estabelecimento ativo"}
          </h1>
          <p className="text-sm text-slate-600">
            Usuário: {session.fullName} ({session.email})
            {session.activeRole ? ` • Papel: ${session.activeRole}` : ""}
          </p>
        </div>
        <LogoutButton />
      </header>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Seus Estabelecimentos</h2>
        {session.memberships.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Nenhum estabelecimento vinculado à sua conta.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {session.memberships.map((m) => (
              <li key={m.companyId} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-slate-900">{m.companyName}</p>
                  <p className="text-xs text-slate-500">
                    Slug: /loja/{m.companySlug} • Tipo:{" "}
                    {m.businessType === "pizzeria" ? "Pizzaria" : "Lanchonete"} • Papel: {m.role}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    m.companyId === session.activeCompanyId
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {m.companyId === session.activeCompanyId ? "Ativo" : "Vinculado"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
