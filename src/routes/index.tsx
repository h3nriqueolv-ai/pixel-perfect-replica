import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, BookOpen, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { rememberedExam, rememberExam, type ExamSearch } from "@/lib/exams";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Escolha seus estudos — Prontidão ESA e PMERJ" },
    { name: "description", content: "Escolha ESA ou PMERJ e continue seus estudos com progresso independente para cada concurso." },
    { property: "og:title", content: "Escolha seus estudos — Prontidão ESA e PMERJ" },
    { property: "og:description", content: "Preparação para ESA e PMERJ com edital oficial, questões, professor IA e metas individuais." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});
function Index() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState(false);
  const [last, setLast] = useState<ExamSearch | null>(null);
  useEffect(() => { setLast(rememberedExam()); void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session)); }, []);
  function choose(search: ExamSearch) {
    rememberExam(search);
    if (signedIn) void navigate({ to: "/painel", search });
    else void navigate({ to: "/auth" });
  }
  return <div className="min-h-screen">
    <header className="border-b bg-sidebar text-sidebar-foreground"><div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4"><span className="font-display text-lg font-extrabold">PRONTIDÃO <span className="text-sidebar-primary">ESA · PMERJ</span></span><Button asChild variant="secondary" size="sm"><Link to="/auth">{signedIn ? "Minha conta" : "Entrar"}</Link></Button></div></header>
    <main className="mx-auto max-w-5xl px-6 py-12 md:py-20">
      <p className="eyebrow text-muted-foreground">Seu ambiente de estudos</p>
      <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">O que vamos estudar hoje?</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-md border bg-card p-6"><BookOpen className="h-10 w-10 text-primary" aria-hidden="true" /><h2 className="mt-5 text-3xl font-extrabold">ESA</h2><p className="mt-2 font-medium">Escola de Sargentos das Armas</p><p className="mt-3 text-sm text-muted-foreground">Área Geral · Combatente/Logística<br />Edital de admissão para matrícula em 2027</p><Button className="mt-6 w-full justify-between" onClick={() => choose({ concurso: "esa", area: last?.concurso === "esa" ? last.area : "geral" })}>Estudar ESA<ArrowRight className="h-4 w-4" /></Button></section>
        <section className="rounded-md border bg-card p-6"><Shield className="h-10 w-10 text-primary" aria-hidden="true" /><h2 className="mt-5 text-3xl font-extrabold">PMERJ</h2><p className="mt-2 font-medium">Polícia Militar do Estado do Rio de Janeiro</p><p className="mt-3 text-sm text-muted-foreground">Soldado · CFSd/SEPM-2023<br />Questões oficiais FGV 2024</p><Button className="mt-6 w-full justify-between" onClick={() => choose({ concurso: "pmerj", area: "geral" })}>Estudar PMERJ<ArrowRight className="h-4 w-4" /></Button></section>
      </div>
      {last && <Button variant="link" className="mt-6 px-0" onClick={() => choose(last)}>Continuar em {last.concurso.toUpperCase()}<ArrowRight className="ml-2 h-4 w-4" /></Button>}
    </main>
  </div>;
}
