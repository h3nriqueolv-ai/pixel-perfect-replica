import { parseExamSearch, examScope, rememberExam, AREA_NAMES } from "@/lib/exams";
import { generatedOptions, generatedAttemptsOptions } from "@/lib/generated-queries";
import { createFileRoute, Outlet, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { FloatingTutor } from "@/components/FloatingTutor";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Check, ChevronDown, GraduationCap, Shield } from "lucide-react";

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
    <div className={`study-shell ${search.concurso === "pmerj" ? "study-shell-pmerj" : "study-shell-esa"}`} data-exam={search.concurso}>
      <header className="study-topbar sticky top-0 z-20">
        <div className="study-topbar-inner mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link to="/painel" search={search} className="study-brand font-display font-extrabold tracking-tight"><span className="study-brand-mark">P</span><span>PRONTIDÃO <span className="study-brand-exam">{search.concurso.toUpperCase()}</span><small className="study-brand-caption">CENTRO DE PREPARAÇÃO OPERACIONAL</small></span></Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Trocar concurso"
                className="contest-switcher group h-10 gap-2 rounded-xl border px-3.5 text-xs font-bold tracking-[0.12em]"
              >
                <span className="contest-switcher-icon">{search.concurso === "esa" ? <GraduationCap className="h-4 w-4" /> : <Shield className="h-4 w-4" />}</span>
                <span className="flex flex-col items-start gap-0.5 leading-none">
                  <span className="contest-switcher-caption">CONCURSOS</span>
                  <span className="contest-switcher-current">{search.concurso.toUpperCase()}</span>
                </span>
                <ChevronDown className="contest-switcher-chevron ml-1 h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={10} className={`contest-menu ${search.concurso === "esa" ? "contest-menu-esa" : "contest-menu-pmerj"} w-60 rounded-2xl p-2`}>
              <DropdownMenuLabel className="contest-menu-label px-3 pb-2 pt-2">SELECIONE SEU CONCURSO</DropdownMenuLabel>
              <DropdownMenuSeparator className="contest-menu-separator" />
              <DropdownMenuItem
                className={`contest-menu-item ${search.concurso === "pmerj" ? "contest-menu-item-active" : ""}`}
                onSelect={() => { const next = { ...search, concurso: "pmerj" as const }; rememberExam(next); void navigate({ to: "/painel", search: next }); }}
              >
                <span className="contest-option-icon contest-option-pmerj"><Shield className="h-[18px] w-[18px]" /></span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="contest-option-name">PMERJ</span>
                  <span className="contest-option-description">Polícia Militar do Estado do Rio</span>
                </span>
                {search.concurso === "pmerj" && <Check className="contest-option-check h-4 w-4" />}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={`contest-menu-item ${search.concurso === "esa" ? "contest-menu-item-active" : ""}`}
                onSelect={() => { const next = { ...search, concurso: "esa" as const, area: search.area }; rememberExam(next); void navigate({ to: "/painel", search: next }); }}
              >
                <span className="contest-option-icon contest-option-esa"><GraduationCap className="h-[19px] w-[19px]" /></span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="contest-option-name">ESA</span>
                  <span className="contest-option-description">Escola de Sargentos das Armas</span>
                </span>
                {search.concurso === "esa" && <Check className="contest-option-check h-4 w-4" />}
              </DropdownMenuItem>
              <DropdownMenuSeparator className="contest-menu-separator" />
              <div className="contest-menu-footnote px-3 py-2">PRONTIDÃO · CENTRAL DE PREPARAÇÃO</div>
            </DropdownMenuContent>
          </DropdownMenu>
          {search.concurso === "esa" && <select aria-label="Área da ESA" className="max-w-full rounded border border-sidebar-border bg-sidebar px-2 py-1 text-xs text-sidebar-foreground" value={search.area} onChange={(e) => { const next = parseExamSearch({ ...search, area: e.target.value }); rememberExam(next); void navigate({ to: "/painel", search: next }); }}>{Object.entries(AREA_NAMES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>}
          <nav aria-label="Navegação principal" className="study-nav order-last flex w-full gap-1 overflow-x-auto">
            {NAV.map((n, index) => (
              <Link key={n.to} to={n.to} search={search} className="study-nav-link rounded px-3 py-1.5 text-sm transition-colors duration-150" activeProps={{ className: "study-nav-link-active font-semibold" }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <Button size="sm" variant="ghost" className="ml-auto hover:bg-sidebar-accent hover:text-sidebar-foreground" onClick={signOut}>Sair</Button>
        </div>
      </header>
      <main className="study-main page-transition mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        <div key={search.concurso + search.area} className="study-page-content"><Outlet /></div>
      </main>
      <FloatingTutor key={search.concurso + search.area} />
    </div>
  );
}
