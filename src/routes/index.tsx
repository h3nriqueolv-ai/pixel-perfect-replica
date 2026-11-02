import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { QUESTIONS, SUBJECTS, EDITAL_SOURCE, EXAM_SOURCE } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Prontidão PMERJ — preparação para Soldado da PMERJ" },
      { name: "description", content: "Edital verticalizado, questões reais da FGV/PMERJ com gabarito oficial, professor IA e revisão espaçada." },
      { property: "og:title", content: "Prontidão PMERJ — preparação para Soldado da PMERJ" },
      { property: "og:description", content: "Edital, questões reais com gabarito oficial, explicações e revisão espaçada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);
  const topics = SUBJECTS.reduce((n, s) => n + s.topics.length, 0);

  return (
    <div className="min-h-screen">
      <header className="border-b bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="font-display text-lg font-extrabold tracking-tight">PRONTIDÃO <span className="text-sidebar-primary">PMERJ</span></span>
          <Button asChild variant="secondary" size="sm">
            <Link to={signedIn ? "/painel" : "/auth"}>{signedIn ? "Ir para o painel" : "Entrar"}</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-16">
        <p className="eyebrow text-accent-foreground/70">Curso de Formação de Soldados · PMERJ</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
          Estude o que a banca cobra. Revise o que você errou. Todos os dias.
        </h1>
        <p className="font-reading mt-6 max-w-2xl text-lg text-muted-foreground">
          Edital oficial organizado por matéria, questões reais da prova com gabarito definitivo da banca,
          explicações de professor para cada alternativa e revisões em 24 horas, 7 e 30 dias.
        </p>
        <div className="mt-8 flex gap-3">
          <Button asChild size="lg"><Link to={signedIn ? "/painel" : "/auth"}>Começar a estudar</Link></Button>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-md border bg-border md:grid-cols-3">
          {[
            [String(SUBJECTS.length), "matérias do edital", `${topics} tópicos com acompanhamento`],
            [String(QUESTIONS.length), "questões oficiais", "FGV 2024 · gabarito definitivo"],
            ["24h · 7d · 30d", "revisão espaçada", "caderno de erros automático"],
          ].map(([n, l, d]) => (
            <div key={l} className="bg-card p-6">
              <div className="font-display text-3xl font-extrabold text-primary">{n}</div>
              <div className="mt-1 font-semibold">{l}</div>
              <div className="text-sm text-muted-foreground">{d}</div>
            </div>
          ))}
        </div>

        <section className="mt-16 border-l-4 border-accent pl-5 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Procedência dos materiais</p>
          <p className="mt-1">Conteúdo programático: <a className="underline" href={EDITAL_SOURCE.url} target="_blank" rel="noreferrer">{EDITAL_SOURCE.title}</a>.</p>
          <p>Questões: {EXAM_SOURCE.label}. Gabarito: <a className="underline" href={EXAM_SOURCE.answerKeyUrl} target="_blank" rel="noreferrer">{EXAM_SOURCE.answerKey}</a>.</p>
          <p>Explicações são geradas por IA e identificadas como tal; o gabarito exibido é sempre o oficial.</p>
        </section>
      </main>
    </div>
  );
}
