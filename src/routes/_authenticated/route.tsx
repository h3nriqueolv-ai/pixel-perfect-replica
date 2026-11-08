import { createFileRoute, Outlet, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { FloatingTutor } from "@/components/FloatingTutor";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
    return { user: data.session.user };
  },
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
] as const;

function Layout() {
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
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
          <Link to="/painel" className="font-display font-extrabold tracking-tight">PRONTIDÃO <span className="text-sidebar-primary">PMERJ</span></Link>
          <nav className="flex gap-1 overflow-x-auto">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="rounded px-3 py-1.5 text-sm transition-colors duration-150 hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent text-sidebar-primary font-semibold" }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <Button size="sm" variant="ghost" className="ml-auto hover:bg-sidebar-accent hover:text-sidebar-foreground" onClick={signOut}>Sair</Button>
        </div>
      </header>
      <main className="page-transition mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
      <FloatingTutor />
    </div>
  );
}
