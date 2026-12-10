import { parseExamSearch, examScope, rememberExam, AREA_NAMES } from "@/lib/exams";
import { generatedOptions, generatedAttemptsOptions } from "@/lib/generated-queries";
import { createFileRoute, Outlet, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { FloatingTutor } from "@/components/FloatingTutor";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  validateSearch: parseExamSearch,
  beforeLoad: async ({ search }) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
    return { user: data.session.user, exam: examScope(search) };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(generatedOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(generatedAttemptsOptions(context.user.id, context.exam))]),
  component: Layout,
});

const NAV = [
  { to: "/painel", label: "Painel" },
  { to: "/edital", label: "Edital" },
  { to: "/questoes", label: "Questões" },
  { to: "/revisao", label: "Revisão" },
  { to: "/simulado", label: "Simulado" },
  { to: "/plano", label: "Plano" },
  { to: "/professor", label: "Professor IA" },
  { to: "/gerador", label: "Gerador" },
] as const;

function Layout() {
  const search = Route.useSearch();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Link to="/painel" search={search} className="font-display font-extrabold tracking-tight">PRONTIDÃO <span className="text-sidebar-primary">{search.concurso.toUpperCase()}</span></Link>
          <label className="text-xs">Concurso
            <select aria-label="Concurso" className="ml-2 rounded border border-sidebar-border bg-sidebar px-2 py-1 text-sidebar-foreground" value={search.concurso} onChange={(e) => { const next = { ...search, concurso: e.target.value === "esa" ? "esa" as const : "pmerj" as const }; rememberExam(next); void navigate({ to: "/painel", search: next }); }}>
              <option value="pmerj">PMERJ</option><option value="esa">ESA</option>
            </select>
          </label>
          {search.concurso === "esa" && <select aria-label="Área da ESA" className="max-w-full rounded border border-sidebar-border bg-sidebar px-2 py-1 text-xs text-sidebar-foreground" value={search.area} onChange={(e) => { const next = parseExamSearch({ ...search, area: e.target.value }); rememberExam(next); void navigate({ to: "/painel", search: next }); }}>{Object.entries(AREA_NAMES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>}
          <nav className="order-last flex w-full gap-1 overflow-x-auto">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} search={search} className="rounded px-3 py-1.5 text-sm transition-colors duration-150 hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent text-sidebar-primary font-semibold" }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <Button size="sm" variant="ghost" className="ml-auto hover:bg-sidebar-accent hover:text-sidebar-foreground" onClick={signOut}>Sair</Button>
        </div>
      </header>
      <main className="page-transition mx-auto max-w-6xl px-6 py-10">
        <div key={search.concurso + search.area}><Outlet /></div>
      </main>
      <FloatingTutor key={search.concurso + search.area} />
    </div>
  );
}
