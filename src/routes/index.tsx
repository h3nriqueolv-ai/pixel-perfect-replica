import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, BookOpen, ArrowRight, Crosshair, GraduationCap, Sparkles, LockKeyhole, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { rememberedExam, rememberExam, type ExamSearch } from "@/lib/exams";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Escolha sua missão — Prontidão ESA e PMERJ" },
    { name: "description", content: "Escolha sua preparação para ESA ou PMERJ." },
    { property: "og:title", content: "Escolha sua missão — Prontidão" },
    { property: "og:description", content: "Dois caminhos. Um objetivo: sua aprovação." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [last, setLast] = useState<ExamSearch | null>(null);
  const [entering, setEntering] = useState<"esa" | "pmerj" | null>(null);

  useEffect(() => {
    setLast(rememberedExam());
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSignedIn(!!data.session);
      setAuthReady(true);
    });
    return () => { alive = false; };
  }, []);

  function choose(search: ExamSearch) {
    if (entering) return;
    rememberExam(search);
    setLast(search);
    if (!signedIn) {
      void navigate({ to: "/auth" });
      return;
    }
    setEntering(search.concurso);
    window.setTimeout(() => {
      void navigate({ to: "/painel", search });
    }, 1050);
  }

  return (
    <main className={`mission-shell relative flex min-h-screen flex-col overflow-hidden px-5 py-6 sm:px-8 lg:px-12 ${entering ? "mission-launching" : ""} ${entering === "esa" ? "mission-launch-esa" : ""} ${entering === "pmerj" ? "mission-launch-pmerj" : ""}`}>
      <div className="mission-stars pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="mission-ambient mission-ambient-a pointer-events-none absolute" aria-hidden="true" />
      <div className="mission-ambient mission-ambient-b pointer-events-none absolute" aria-hidden="true" />
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link to="/" className="mission-wordmark flex items-center gap-3">
          <span className="mission-brand-icon flex h-10 w-10 items-center justify-center rounded-xl"><Shield size={21} /></span>
          <span><span className="block font-display text-sm font-extrabold tracking-[.2em] text-white">PRONTIDÃO</span><span className="mt-0.5 block text-[9px] font-semibold tracking-[.22em] text-white/35">CENTRO DE OPERAÇÕES</span></span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 text-[10px] font-semibold tracking-[.13em] text-white/35 sm:flex"><span className="mission-live-dot" /> SISTEMA ONLINE</span>
          <Button asChild variant="outline" size="sm" className="mission-account"><Link to="/auth">{signedIn ? "Conta" : "Entrar"}</Link></Button>
        </div>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center py-12 lg:py-16">
        <div className="mission-intro mx-auto mb-10 max-w-3xl text-center">
          <div className="mission-overline mx-auto mb-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[9px] font-bold tracking-[.22em]"><Sparkles size={12} /> SELEÇÃO DE OBJETIVO <span className="mission-overline-line" /></div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-[-.055em] text-white sm:text-5xl lg:text-6xl">Escolha sua <span className="mission-title-accent">missão.</span></h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/45 sm:text-base">Dois caminhos, uma mesma mentalidade. Selecione sua preparação para acessar seu ambiente de estudos.</p>
        </div>

        <div className="mx-auto grid w-full max-w-5xl gap-5 md:grid-cols-2 md:gap-6">
          <article className={`mission-card mission-card-esa relative overflow-hidden rounded-2xl ${last?.concurso === "esa" ? "mission-card-remembered" : ""} ${entering === "esa" ? "mission-card-selected" : ""}`}>
            <div className="mission-card-scan pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="mission-card-content relative z-10 flex h-full min-h-[390px] flex-col p-6 sm:p-8">
              <div className="flex items-start justify-between">
                <div className="mission-emblem flex h-14 w-14 items-center justify-center rounded-2xl"><GraduationCap size={27} strokeWidth={1.6} /></div>
                <span className="mission-card-code text-[9px] font-bold tracking-[.2em]">01 / FORMAÇÃO</span>
              </div>
              <div className="mt-9"><div className="mission-card-kicker text-[10px] font-bold tracking-[.22em]">EXÉRCITO BRASILEIRO</div><h2 className="mt-2 font-display text-5xl font-extrabold tracking-[-.05em] text-white">ESA<span className="mission-title-dot">.</span></h2><p className="mt-3 max-w-sm text-sm leading-6 text-white/50">Escola de Sargentos das Armas. Prepare-se para conquistar sua vaga e construir sua carreira militar.</p></div>
              <div className="mission-card-meta mt-7 flex flex-wrap gap-2"><span>EDITAL 2027</span><span>ÁREA GERAL</span><span>DISCIPLINAS</span></div>
              <div className="mt-auto pt-8"><Button className="mission-select mission-select-esa group h-12 w-full justify-between rounded-lg px-5 text-xs font-bold tracking-[.08em]" disabled={!authReady || !!entering} onClick={() => choose({ concurso: "esa", area: "geral" })}><span className="flex items-center gap-2">{entering === "esa" ? "PREPARANDO ACESSO..." : "SELECIONAR ESA"}</span><ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-1" /></Button></div>
            </div>
            <div className="mission-card-watermark mission-watermark-esa" aria-hidden="true">E</div>
          </article>

          <article className={`mission-card mission-card-pmerj relative overflow-hidden rounded-2xl ${last?.concurso === "pmerj" ? "mission-card-remembered" : ""} ${entering === "pmerj" ? "mission-card-selected" : ""}`}>
            <div className="mission-card-scan pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="mission-card-content relative z-10 flex h-full min-h-[390px] flex-col p-6 sm:p-8">
              <div className="flex items-start justify-between">
                <div className="mission-emblem flex h-14 w-14 items-center justify-center rounded-2xl"><Shield size={27} strokeWidth={1.6} /></div>
                <span className="mission-card-code text-[9px] font-bold tracking-[.2em]">02 / SEGURANÇA</span>
              </div>
              <div className="mt-9"><div className="mission-card-kicker text-[10px] font-bold tracking-[.22em]">POLÍCIA MILITAR DO RJ</div><h2 className="mt-2 font-display text-5xl font-extrabold tracking-[-.05em] text-white">PMERJ<span className="mission-title-dot">.</span></h2><p className="mt-3 max-w-sm text-sm leading-6 text-white/50">Polícia Militar do Estado do Rio de Janeiro. Treine com foco, estratégia e constância para o concurso.</p></div>
              <div className="mission-card-meta mt-7 flex flex-wrap gap-2"><span>SOLDADO</span><span>EDITAL E QUESTÕES</span><span>SIMULADOS</span></div>
              <div className="mt-auto pt-8"><Button className="mission-select mission-select-pmerj group h-12 w-full justify-between rounded-lg px-5 text-xs font-bold tracking-[.08em]" disabled={!authReady || !!entering} onClick={() => choose({ concurso: "pmerj", area: "geral" })}><span>{entering === "pmerj" ? "PREPARANDO ACESSO..." : "SELECIONAR PMERJ"}</span><ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-1" /></Button></div>
            </div>
            <div className="mission-card-watermark mission-watermark-pmerj" aria-hidden="true">★</div>
          </article>
        </div>

        <div className="mission-footnote mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[9px] font-semibold tracking-[.14em] text-white/30">
          <span className="flex items-center gap-2"><LockKeyhole size={11} /> {signedIn ? "ACESSO AUTENTICADO" : "ENTRE OU CRIE SUA CONTA AO SELECIONAR"}</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
          <span className="flex items-center gap-2"><Check size={11} /> PROGRESSO INDIVIDUAL POR CONCURSO</span>
        </div>
      </section>

      {entering && <div className="mission-transition-overlay pointer-events-none fixed inset-0 z-50 flex items-center justify-center" aria-live="polite"><div className="mission-transition-mark"><div className="mission-transition-ring" /><div className="mission-transition-ring mission-transition-ring-two" /><div className="relative z-10 flex flex-col items-center"><Crosshair size={34} /><span className="mt-4 text-[10px] font-bold tracking-[.25em]">{entering === "esa" ? "EXÉRCITO BRASILEIRO" : "POLÍCIA MILITAR"}</span><strong className="mt-2 font-display text-3xl font-extrabold tracking-wider">{entering.toUpperCase()}</strong><span className="mt-3 text-[9px] tracking-[.2em] text-white/55">CARREGANDO SEU AMBIENTE</span></div></div></div>}

      <footer className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-white/[.07] pt-5 text-[9px] font-medium tracking-[.12em] text-white/25"><span>PRONTIDÃO © {new Date().getFullYear()}</span><span>FOCO NO OBJETIVO. CONSTÂNCIA NA MISSÃO.</span></footer>
    </main>
  );
}
