import { useExam } from "@/lib/exam-context";
import { lessonStateOptions, progressOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { EDITAL_SOURCE } from "@/lib/content";
import { supabase } from "@/integrations/supabase/client";
import { setTopicStatus, useProgress, useStudyUserId, type TopicStatus } from "@/lib/study";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { PORTUGUESE_LESSONS } from "@/data/portuguese-lessons";
import { lessonFor } from "@/data/study-lessons";

const ReactMarkdown = lazy(() => import("react-markdown"));

export const Route = createFileRoute("/_authenticated/edital")({
  head: () => ({ meta: [{ title: "Edital verticalizado — Prontidão ESA e PMERJ" }, { name: "description", content: "Conteúdo programático oficial com controle de progresso e aulas." }, { property: "og:title", content: "Edital verticalizado — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Conteúdo programático oficial com controle de progresso e aulas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(progressOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(lessonStateOptions(context.user.id, context.exam))]); },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

const STATUSES: { v: TopicStatus; l: string; cls: string }[] = [
  { v: "pendente", l: "Pendente", cls: "bg-muted text-muted-foreground" },
  { v: "revisao", l: "Em revisão", cls: "bg-warning text-warning-foreground" },
  { v: "concluido", l: "Concluído", cls: "bg-success text-success-foreground" },
];

function Page() {
  const exam = useExam();
  const { subjects: SUBJECTS, questions: QUESTIONS, source: EDITAL_SOURCE } = exam;
  const progress = useProgress();
  const userId = useStudyUserId();
  const lessonStateQuery = useQuery(lessonStateOptions(userId, exam.scope));
  const qc = useQueryClient();
  const [open, setOpen] = useState<string | null>(SUBJECTS[0]?.id ?? null);
  const [lessonOpen, setLessonOpen] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [simulationAnswers, setSimulationAnswers] = useState<Record<string, number>>({});
  const [simulationRounds, setSimulationRounds] = useState<Record<string, number>>({});
  const [simulationSubmitted, setSimulationSubmitted] = useState<Record<string, boolean>>({});
  const [questionRounds, setQuestionRounds] = useState<Record<string, number>>({});
  const [readSections, setReadSections] = useState<Record<string, boolean>>({});
  const hydrated = useRef(false);
  const skipNextSave = useRef(false);
  const p = progress.data;

  useEffect(() => {
    const saved = lessonStateQuery.data;
    if (!saved || hydrated.current) return;
    const state = typeof saved === "object" && saved !== null ? saved as Record<string, unknown> : {};
    const record = <T extends Record<string, unknown>>(key: string): T => {
      const value = state[key];
      return value && typeof value === "object" && !Array.isArray(value) ? value as T : {} as T;
    };
    skipNextSave.current = true;
    setQuizAnswers(record<Record<string, number>>("quizAnswers"));
    setSimulationAnswers(record<Record<string, number>>("simulationAnswers"));
    setSimulationRounds(record<Record<string, number>>("simulationRounds"));
    setSimulationSubmitted(record<Record<string, boolean>>("simulationSubmitted"));
    setQuestionRounds(record<Record<string, number>>("questionRounds"));
    setReadSections(record<Record<string, boolean>>("readSections"));
    hydrated.current = true;
  }, [lessonStateQuery.data]);

  useEffect(() => {
    if (!hydrated.current) return;
    if (skipNextSave.current) { skipNextSave.current = false; return; }
    const timer = window.setTimeout(async () => {
      const state = { quizAnswers, simulationAnswers, simulationRounds, simulationSubmitted, questionRounds, readSections };
      const { error } = await supabase
        .from("lesson_study_state")
        .upsert({ user_id: userId, exam: exam.scope, state, updated_at: new Date().toISOString() });
      if (error?.code === "42P01") {
        try {
          window.localStorage.setItem(`prontidao:lesson-state:${userId}:${exam.scope}`, JSON.stringify(state));
        } catch { toast.error("Não foi possível salvar o progresso neste dispositivo."); }
      } else if (error) toast.error("Não foi possível salvar seu progresso das aulas. Tente novamente.");
      else {
        try { window.localStorage.removeItem(`prontidao:lesson-state:${userId}:${exam.scope}`); } catch { /* Storage may be unavailable. */ }
        void qc.invalidateQueries({ queryKey: lessonStateOptions(userId, exam.scope).queryKey });
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [quizAnswers, simulationAnswers, simulationRounds, simulationSubmitted, questionRounds, readSections, userId, exam.scope, qc]);

  const subjectLessonsBySubject = useMemo(() => new Map(SUBJECTS.map((subject) => [subject.id, subject.topics.map((topic) => { const generated = lessonFor(subject, topic); const special = PORTUGUESE_LESSONS[topic.id] ?? PORTUGUESE_LESSONS[topic.id.split(":").at(-1) ?? topic.id]; return { topic, lesson: special ?? generated }; })] as const)), [SUBJECTS]);

  async function set(id: string, s: TopicStatus) {
    qc.setQueryData(progressOptions(userId, exam.scope).queryKey, (old) => ({ ...old, [id]: s }));
    try { await setTopicStatus(id, s, exam.scope); } catch (e) { toast.error((e as Error).message); qc.invalidateQueries({ queryKey: progressOptions(userId, exam.scope).queryKey }); }
  }

  return (
    <div>
      <p className="eyebrow text-muted-foreground">Conteúdo programático</p>
      <h1 className="mt-1 text-3xl font-extrabold">Edital verticalizado</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Fonte: <a className="underline" href={EDITAL_SOURCE.url} target="_blank" rel="noreferrer">{EDITAL_SOURCE.title}</a>. Confira sempre retificações e o próximo edital publicado.
      </p>
      {exam.concurso === "esa" && <div className="mt-4 space-y-2 text-sm text-muted-foreground"><p>Área: {exam.area === "geral" ? "Geral · Combatente/Logística" : exam.area === "musica" ? "Música" : "Saúde"} · edição para matrícula em 2027.</p><p>Retificação nº 2/SCA: inscrições prorrogadas até 18/05/2026; conteúdo programático mantido.</p>{exam.area === "musica" && <p>Exame de Habilitação Musical: prova prática com estudo de método e peça de confronto do naipe escolhido. É uma exigência separada da prova objetiva; consulte o edital para repertório e calendário.</p>}</div>}
      <div className="mt-8 space-y-3">
        {SUBJECTS.map((s) => {
          const subjectLessons = subjectLessonsBySubject.get(s.id) ?? [];
          const simulationItems = subjectLessons.flatMap(({ topic, lesson }) => { const bank = lesson?.quizQuestions ?? []; const round = (simulationRounds[s.id] ?? 0) % 3; const unitCount = Math.floor(bank.length / 3); const question = bank[unitCount ? (round % unitCount) * 3 + round : -1]; return question ? [{ key: topic.id + ":" + question.id, topicTitle: topic.title, q: question }] : []; });
          const allIndividualAnswered = subjectLessons.every(({ topic, lesson }) => { const questions = lesson?.quizQuestions ?? []; const visible = questions.filter((_, index) => index % 3 === (questionRounds[topic.id] ?? 0) % 3); return visible.length > 0 && visible.every((q) => quizAnswers[topic.id + ":" + q.id] !== undefined); });
          const allSectionsRead = subjectLessons.every(({ topic, lesson }) => !!lesson && lesson.sections.every((section) => readSections[topic.id + ":" + section.title]));
          const allLessonsCompleted = s.topics.every((topic) => p[topic.id] === "concluido");
          const done = s.topics.filter((t) => p[t.id] === "concluido").length;
          const nq = QUESTIONS.filter((q) => q.subject === s.id).length;
          return (
            <section key={s.id} className="rounded-md border bg-card">
              <button onClick={() => setOpen(open === s.id ? null : s.id)} className="flex w-full items-center gap-4 px-5 py-4 text-left">
                <div className="flex-1">
                  <h2 className="font-bold">{s.name}</h2>
                  <p className="text-xs text-muted-foreground">{done}/{s.topics.length} tópicos concluídos · {nq} questões oficiais</p>
                </div>
                <Progress value={(done / s.topics.length) * 100} className="w-40" />
                <span className="text-muted-foreground">{open === s.id ? "−" : "+"}</span>
              </button>
              {open === s.id && (
                <ol className="divide-y border-t">
                  {s.topics.map((t) => {
                    const generatedLesson = lessonFor(s, t);
                    const specialLesson = PORTUGUESE_LESSONS[t.id] ?? PORTUGUESE_LESSONS[t.id.split(":").at(-1) ?? t.id];
                    const lesson = specialLesson ?? generatedLesson;
                    return (
                      <li key={t.id} className="px-5 py-3">
                        <div className="flex flex-wrap items-start gap-3">
                          <span className="font-display w-8 font-bold text-muted-foreground">{t.code}</span>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{t.title}</p>
                            {t.subtopics.length > 0 && <ul className="mt-1 space-y-0.5 text-sm text-muted-foreground">{t.subtopics.map((st) => <li key={st.id}><span className="mr-2 tabular-nums">{st.code}</span>{st.title}</li>)}</ul>}
                            {lesson && <button type="button" onClick={() => setLessonOpen(lessonOpen === t.id ? null : t.id)} className="mt-3 inline-flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10">{lessonOpen === t.id ? "Fechar aula" : "Abrir aula completa"}<span aria-hidden="true">{lessonOpen === t.id ? "−" : "↗"}</span></button>}
                          </div>
                          <div className="flex flex-wrap gap-1">{STATUSES.map((x) => <button key={x.v} onClick={() => set(t.id, x.v)} className={cn("rounded px-2 py-1 text-xs", (p[t.id] ?? "pendente") === x.v ? x.cls + " font-semibold" : "border hover:bg-muted")}>{x.l}</button>)}</div>
                        </div>
                        {lessonOpen === t.id && lesson && <div className="mt-5 rounded-lg border bg-muted/20 p-4 sm:p-6">
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Aula guiada · {exam.name}</p><h3 className="mt-1 text-xl font-extrabold">{lesson.title}</h3><p className="mt-2 max-w-3xl text-sm text-muted-foreground">{lesson.objective}</p></div><span className="rounded-full border px-3 py-1 text-xs text-muted-foreground">⏱ {lesson.estimatedMinutes} min</span></div>
                          <div className="mt-4 space-y-5">{lesson.sections.map((section, index) => <details key={section.title} open={index === 0} className="group rounded-md border bg-card"><summary className="cursor-pointer list-none px-4 py-3 font-semibold marker:hidden"><span className="mr-2 text-primary">▸</span>{section.title}<span className="ml-2 text-xs text-muted-foreground">{readSections[t.id + ":" + section.title] ? "✓ estudada" : "· pendente"}</span></summary><div className="prose prose-sm max-w-none border-t px-4 py-4 text-foreground dark:prose-invert prose-headings:font-bold prose-strong:text-foreground prose-li:my-1"><Suspense fallback={<p className="text-sm text-muted-foreground">Carregando aula...</p>}><ReactMarkdown>{section.content}</ReactMarkdown></Suspense><div className="not-prose mt-4 border-t pt-3"><button type="button" onClick={() => setReadSections((old) => ({ ...old, [t.id + ":" + section.title]: !old[t.id + ":" + section.title] }))} className="rounded-md border px-3 py-2 text-xs font-semibold hover:bg-muted">{readSections[t.id + ":" + section.title] ? "Desmarcar seção estudada" : "Marcar seção como estudada"}</button></div></div></details>)}</div>
                           <button type="button" onClick={() => setReadSections((old) => ({ ...old, ...Object.fromEntries(lesson.sections.map((section) => [t.id + ":" + section.title, true])) }))} className="mt-3 rounded-md border px-3 py-2 text-xs font-semibold hover:bg-muted">Marcar todas as seções desta aula como estudadas</button>
                          {lesson.quizQuestions && lesson.quizQuestions.length > 0 && <section className="mt-6 space-y-4 border-t pt-5">
                            <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Avaliação interativa</p><h4 className="text-lg font-extrabold">Questões por subassunto · 3 versões</h4><p className="text-sm text-muted-foreground">Cada subassunto tem 3 versões de questão. Esta rodada mostra uma por subassunto; use “Nova rodada” para trocar os enunciados. A correção comentada aparece após a resposta.</p></div><span className="rounded-full border px-3 py-1 text-xs">{lesson.quizQuestions.filter((q) => quizAnswers[t.id + ":" + q.id] !== undefined && quizAnswers[t.id + ":" + q.id] === q.answer).length}/{lesson.quizQuestions.filter((q) => quizAnswers[t.id + ":" + q.id] !== undefined).length} acertos</span></div>
                            {lesson.quizQuestions.filter((_, index) => index % 3 === (questionRounds[t.id] ?? 0) % 3).map((q, qi) => {
                              const key = t.id + ":" + q.id;
                              const selected = quizAnswers[key];
                              return <article key={q.id} className="rounded-lg border bg-card p-4">
                                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Questão {qi + 1} · {q.id.split("-q")[0]}</p>
                                <div className="prose prose-sm mt-2 max-w-none dark:prose-invert"><ReactMarkdown>{q.prompt}</ReactMarkdown></div>
                                <div className="mt-3 grid gap-2">{q.options.map((option, oi) => {
                                  const answered = selected !== undefined;
                                  const isCorrect = oi === q.answer;
                                  const isSelected = selected === oi;
                                  return <button key={oi} type="button" disabled={answered} onClick={() => setQuizAnswers((old) => ({ ...old, [key]: oi }))} className={cn("flex items-start gap-3 rounded-md border p-3 text-left text-sm transition-colors", answered && isCorrect ? "border-success bg-success/10" : answered && isSelected ? "border-destructive bg-destructive/10" : "hover:border-primary hover:bg-primary/5", answered && !isCorrect && !isSelected ? "opacity-60" : "")}>
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold">{String.fromCharCode(65 + oi)}</span><span>{option}</span>{answered && isCorrect && <span className="ml-auto text-success">✓</span>}{answered && isSelected && !isCorrect && <span className="ml-auto text-destructive">✕</span>}
                                  </button>;
                                })}</div>
                                {simulationSubmitted[s.id] && selected !== undefined && <div className={cn("mt-3 rounded-md border p-3 text-sm", selected === q.answer ? "border-success bg-success/5" : "border-destructive bg-destructive/5")}>
                                  <p className="font-bold">{selected === q.answer ? "Resposta correta!" : "Resposta incorreta."} {selected === q.answer ? "Você acertou." : "A alternativa correta é " + String.fromCharCode(65 + q.answer) + "."}</p>
                                  <p className="mt-2 font-semibold">Explicação</p><p className="mt-1 leading-relaxed">{q.explanation}</p>
                                  <button type="button" onClick={() => setQuizAnswers((old) => { const next = { ...old }; delete next[key]; return next; })} className="mt-3 rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-muted">Refazer questão</button>
                                </div>}
                              </article>;
                            })}
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted/40 p-3"><p className="text-sm font-semibold">Desempenho nesta rodada: {lesson.quizQuestions.filter((_, index) => index % 3 === (questionRounds[t.id] ?? 0) % 3 && quizAnswers[t.id + ":" + lesson.quizQuestions![index]!.id] === lesson.quizQuestions![index]!.answer).length} de {lesson.quizQuestions.filter((_, index) => index % 3 === (questionRounds[t.id] ?? 0) % 3 && quizAnswers[t.id + ":" + lesson.quizQuestions![index]!.id] !== undefined).length} corretas.</p><button type="button" onClick={() => { setQuestionRounds((old) => ({ ...old, [t.id]: ((old[t.id] ?? 0) + 1) % 3 })); setQuizAnswers((old) => { const next = { ...old }; lesson.quizQuestions?.forEach((q) => delete next[t.id + ":" + q.id]); return next; }); }} className="rounded-md border px-3 py-2 text-xs font-semibold hover:bg-muted">Nova rodada de questões</button></div>
                          </section>}
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"><p className="text-xs text-muted-foreground">Estude as seções, resolva o treino comentado e marque o tópico como concluído quando dominar o conteúdo.</p><button type="button" onClick={() => set(t.id, "concluido")} className="rounded-md bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90">Marcar tópico como concluído</button></div>
                        </div>}
                      </li>
                    );
                  })}
                </ol>
              )}
              {allLessonsCompleted && allSectionsRead && allIndividualAnswered && simulationItems.length > 0 && <section className="border-t p-5 sm:p-6">
                <div className="mb-4"><p className="text-xs font-bold uppercase tracking-widest text-primary">Etapa final da matéria</p><h3 className="text-xl font-extrabold">Mini simulado integrado · {s.name}</h3><p className="mt-1 text-sm text-muted-foreground">Você abriu todas as seções, concluiu os tópicos e respondeu ao treino individual. Rodada {(simulationRounds[s.id] ?? 0) + 1} de 3. Responda sem consulta. A correção comentada só aparece depois que você finalizar a avaliação.</p></div>
                <div className="mb-4 flex items-center justify-between rounded-md bg-muted/40 p-3 text-sm"><span>{simulationItems.filter((item) => simulationAnswers[item.key] !== undefined).length} de {simulationItems.length} respondidas</span><span>{simulationSubmitted[s.id] ? simulationItems.filter((item) => simulationAnswers[item.key] === item.q.answer).length + " acertos" : "Correção ao finalizar"}</span></div>
                <div className="space-y-4">{simulationItems.map(({ key, topicTitle, q }, index) => { const selected = simulationAnswers[key]; return <article key={key} className="rounded-lg border bg-card p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Questão {index + 1} · {topicTitle}</p><div className="prose prose-sm mt-2 max-w-none dark:prose-invert"><ReactMarkdown>{q.prompt}</ReactMarkdown></div><div className="mt-3 grid gap-2">{q.options.map((option, oi) => <button key={oi} type="button" disabled={!!simulationSubmitted[s.id]} onClick={() => setSimulationAnswers((old) => ({ ...old, [key]: oi }))} className={cn("flex items-start gap-3 rounded-md border p-3 text-left text-sm", simulationSubmitted[s.id] && oi === q.answer ? "border-success bg-success/10" : simulationSubmitted[s.id] && selected === oi ? "border-destructive bg-destructive/10" : selected === oi ? "border-primary bg-primary/5" : "hover:border-primary hover:bg-primary/5")}><span className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold">{String.fromCharCode(65 + oi)}</span><span>{option}</span></button>)}</div>{simulationSubmitted[s.id] && selected !== undefined && <div className={cn("mt-3 rounded-md border p-3 text-sm", selected === q.answer ? "border-success bg-success/5" : "border-destructive bg-destructive/5")}><p className="font-bold">{selected === q.answer ? "Você acertou." : "Você errou. Resposta: " + String.fromCharCode(65 + q.answer) + "."}</p><p className="mt-2 leading-relaxed whitespace-pre-line">{q.explanation}</p></div>}</article>; })}</div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">{simulationSubmitted[s.id] ? "Resultado: " + simulationItems.filter((item) => simulationAnswers[item.key] === item.q.answer).length + "/" + simulationItems.length : "Responda todas as questões para finalizar."}</p><div className="flex flex-wrap gap-2">{!simulationSubmitted[s.id] && <button type="button" disabled={!simulationItems.every((item) => simulationAnswers[item.key] !== undefined)} onClick={() => setSimulationSubmitted((old) => ({ ...old, [s.id]: true }))} className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-40">Finalizar mini simulado</button>}<button type="button" onClick={() => { setSimulationRounds((old) => ({ ...old, [s.id]: ((old[s.id] ?? 0) + 1) % 3 })); setSimulationAnswers((old) => { const next = { ...old }; simulationItems.forEach((item) => delete next[item.key]); return next; }); setSimulationSubmitted((old) => ({ ...old, [s.id]: false })); }} className="rounded-md border px-3 py-2 text-xs font-semibold hover:bg-muted">Nova versão do mini simulado</button></div></div>
              </section>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
