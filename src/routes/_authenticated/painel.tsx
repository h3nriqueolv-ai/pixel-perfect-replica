import { useQuestionLookup, useGeneratedAttempts } from "@/lib/generated-queries";
import { useExam } from "@/lib/exam-context";
import { useStudyUserId } from "@/lib/study";
import { attemptsOptions, progressOptions, reviewsOptions, goalOptions, sessionsOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { studyTotals, studyStreak } from "@/lib/content";
import { useAttempts, useProgress, useReviews } from "@/lib/study";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({ meta: [{ title: "Painel — Prontidão ESA e PMERJ" }, { name: "description", content: "Horas líquidas, acertos, evolução, metas e sequência de estudos." }, { property: "og:title", content: "Painel — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Horas líquidas, acertos, evolução, metas e sequência de estudos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(attemptsOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(progressOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(reviewsOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(goalOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(sessionsOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

const toLocal = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const h = (m: number) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
const pct = (r: number | null) => (r === null ? "—" : `${Math.round(r * 100)}%`);

function Page() {
  const exam = useExam();
  const { subjects: SUBJECTS, questions: QUESTIONS, nextExam: NEXT_EXAM, source: EDITAL_SOURCE, subjectName } = exam;
  const questionById = useQuestionLookup();
  const generatedAttempts = useGeneratedAttempts();
  const attempts = useAttempts().data ?? [];
  const progress = useProgress().data ?? {};
  const reviews = useReviews().data ?? [];
  const userId = useStudyUserId();
  const goal = useSuspenseQuery(goalOptions(userId, exam.scope)).data;
  const sessions = useSuspenseQuery(sessionsOptions(userId, exam.scope)).data;

  const today = toLocal(new Date());
  const totals = studyTotals(sessions, today);
  const goalPct = goal.daily_minutes ? Math.min(100, Math.round((totals.today / goal.daily_minutes) * 100)) : 0;
  const activeDays = [...sessions.map((s) => s.studied_on), ...attempts.map((a) => toLocal(new Date(a.created_at)))];
  const streak = studyStreak(activeDays, today);

  const due = reviews.filter((r) => new Date(r.due_at).getTime() <= Date.now()).length;
  const total = attempts.length;
  const right = attempts.filter((a) => a.correct).length;
  const times = attempts.filter((a) => a.time_ms).map((a) => a.time_ms!);
  const avgSec = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length / 1000) : 0;
  const topicsTotal = SUBJECTS.reduce((n, s) => n + s.topics.length, 0);
  const topicsDone = Object.values(progress).filter((s) => s === "concluido").length;

  const bySubject = SUBJECTS.map((s) => {
    const a = attempts.filter((x) => x.subject === s.id);
    const ok = a.filter((x) => x.correct).length;
    const done = s.topics.filter((t) => progress[t.id] === "concluido").length;
    return { s, n: a.length, rate: a.length ? ok / a.length : null, edital: done / s.topics.length, available: QUESTIONS.filter((q) => q.subject === s.id).length };
  });
  const ranked = bySubject.filter((x) => x.rate !== null).sort((a, b) => b.rate! - a.rate!);
  const best = ranked.slice(0, 2);
  const worst = ranked.length > 1 ? ranked.slice(-2).reverse().filter((x) => !best.includes(x)) : [];
  const neglected = bySubject.filter((x) => x.n === 0 && x.edital === 0);

  // Topics needing attention: by question topic, ≥2 attempts and accuracy < 60%
  const topicMap = new Map<string, { subject: string; n: number; ok: number }>();
  for (const a of attempts) {
    const t = questionById(a.question_id)?.topic;
    if (!t) continue;
    const k = `${a.subject}|${t}`;
    const v = topicMap.get(k) ?? { subject: a.subject, n: 0, ok: 0 };
    v.n++; if (a.correct) v.ok++;
    topicMap.set(k, v);
  }
  const weakTopics = [...topicMap.entries()]
    .map(([k, v]) => ({ topic: k.split("|")[1]!, ...v, rate: v.ok / v.n }))
    .filter((t) => t.n >= 2 && t.rate < 0.6)
    .sort((a, b) => a.rate - b.rate || b.n - a.n)
    .slice(0, 8);
  const revisaoTopics = SUBJECTS.flatMap((s) => s.topics.filter((t) => progress[t.id] === "revisao").map((t) => ({ s, t })));

  // Evolution: last 8 weeks, accuracy + volume
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = new Date(); end.setHours(23, 59, 59, 999); end.setDate(end.getDate() - (7 - i) * 7);
    const start = new Date(end); start.setDate(end.getDate() - 6); start.setHours(0, 0, 0, 0);
    const a = attempts.filter((x) => { const t = new Date(x.created_at).getTime(); return t >= start.getTime() && t <= end.getTime(); });
    return { label: start.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), n: a.length, rate: a.length ? a.filter((x) => x.correct).length / a.length : null };
  });

  // Last activity
  const lastAttempt = attempts[0];
  const lastSession = sessions[0];
  const last = [
    lastAttempt && { at: new Date(lastAttempt.created_at), text: `Resolveu questão de ${subjectName(lastAttempt.subject)} (${lastAttempt.correct ? "acertou" : "errou"})` },
    lastSession && { at: new Date(lastSession.created_at), text: `Registrou ${lastSession.minutes} min de estudo${lastSession.subject ? ` em ${subjectName(lastSession.subject)}` : ""}` },
  ].filter(Boolean).sort((a, b) => b!.at.getTime() - a!.at.getTime())[0];

  return (
    <div className="esa-dashboard">
      <p className="eyebrow text-muted-foreground">CENTRO DE OPERAÇÕES · ESA</p>
      <h1 className="mt-1 text-3xl font-extrabold">Painel de estudos</h1>

      <div className="mt-4 rounded-md border bg-card p-4 text-sm">
        <b>Data da prova:</b>{" "}
        {NEXT_EXAM.date ? new Date(NEXT_EXAM.date + "T12:00:00").toLocaleDateString("pt-BR") : <span className="font-semibold text-destructive">indefinida</span>}
        <span className="text-muted-foreground"> — {NEXT_EXAM.status} (verificado em {new Date(NEXT_EXAM.checkedAt + "T12:00:00").toLocaleDateString("pt-BR")})</span>
      </div>

      <section className="mt-6 grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="rounded-md border bg-card p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-bold">Meta de hoje</h2>
            <span className="text-sm text-muted-foreground">{h(totals.today)} de {h(goal.daily_minutes)}</span>
          </div>
          <Progress className="mt-3" value={goalPct} />
          <p className="mt-2 text-sm">{goalPct}% concluído{goalPct < 100 && goal.daily_minutes > totals.today ? ` — faltam ${h(goal.daily_minutes - totals.today)}` : ""}{goalPct >= 100 && <span className="anim-pop ml-2 inline-block rounded bg-success px-2 py-0.5 text-xs font-bold text-success-foreground">Meta batida ✓</span>}</p>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[["Hoje", totals.today], ["Semana", totals.week], ["Mês", totals.month]].map(([l, m]) => (
              <div key={l as string} className="rounded bg-muted p-3">
                <div className="text-xs text-muted-foreground">Horas líquidas · {l}</div>
                <div className="font-display text-2xl font-extrabold tabular-nums">{h(m as number)}</div>
              </div>
            ))}
          </div>
          <Link to="/plano" search={{ concurso: exam.concurso, area: exam.area }} className="mt-3 inline-block text-sm underline">Registrar estudo / ajustar meta</Link>
        </div>
        <div className="flex flex-col gap-4">
          <div className="rounded-md border bg-card p-5">
            <div className="text-xs text-muted-foreground">Sequência de dias estudados</div>
            <div key={streak} className="anim-pop font-display text-4xl font-extrabold">{streak} {streak === 1 ? "dia" : "dias"}</div>
            {streak === 0 && <p className="text-xs text-muted-foreground">Estude hoje para começar uma sequência.</p>}
          </div>
          <div className="rounded-md border bg-card p-5 text-sm">
            <div className="text-xs text-muted-foreground">Última atividade</div>
            {last ? <><p className="mt-1 font-medium">{last.text}</p><p className="text-xs text-muted-foreground">{last.at.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</p></> : <p className="mt-1">Nenhuma atividade ainda.</p>}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-px overflow-hidden rounded-md border bg-border md:grid-cols-4">
        {[
          ["Questões oficiais resolvidas", String(total)],
          ["Acerto geral", total ? pct(right / total) : "—"],
          ["Revisões para hoje", String(due)],
          ["Tempo médio / questão", avgSec ? `${avgSec}s` : "—"],
        ].map(([l, v]) => (
          <div key={l} className="bg-card p-5">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="font-display mt-1 text-3xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {due > 0 && <Button asChild><Link to="/revisao" search={{ concurso: exam.concurso, area: exam.area }}>Fazer {due} revisões</Link></Button>}
        <Button asChild variant={due > 0 ? "outline" : "default"}><Link to="/questoes" search={{ concurso: exam.concurso, area: exam.area }}>Resolver questões</Link></Button>
        <Button asChild variant="outline" className="esa-edital-button"><Link to="/edital" search={{ concurso: exam.concurso, area: exam.area }}>Edital ({topicsDone}/{topicsTotal})</Link></Button>
      </div>

      <section className="mt-8"><h2 className="text-lg font-bold">Treino inédito (não oficial)</h2><p className="mt-2 text-sm">{generatedAttempts.length} exercícios respondidos · {generatedAttempts.length ? Math.round(100 * generatedAttempts.filter((a) => a.correct).length / generatedAttempts.length) : 0}% de acerto. Separados dos indicadores de questões oficiais.</p></section>
      <section className="mt-8">
        <h2 className="text-lg font-bold">Evolução do desempenho (últimas 8 semanas)</h2>
        <div className="mt-3 flex h-48 items-end gap-2 rounded-md border bg-card p-4">
          {weeks.map((w, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs font-semibold tabular-nums">{pct(w.rate)}</span>
              <div className={w.rate !== null && w.rate < 0.6 ? "w-full rounded-t bg-destructive" : "w-full rounded-t bg-primary"} style={{ height: `${(w.rate ?? 0) * 100}%`, minHeight: w.n ? 4 : 0 }} />
              <span className="text-[10px] text-muted-foreground">{w.label}</span>
              <span className="text-[10px] text-muted-foreground">{w.n} q.</span>
            </div>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Barras = % de acerto na semana; vermelho abaixo de 60%.</p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-md border bg-card p-5">
          <h2 className="font-bold">Melhores disciplinas</h2>
          {best.length ? <ul className="mt-2 space-y-1 text-sm">{best.map((x) => <li key={x.s.id}><b>{x.s.name}</b> — {pct(x.rate)} ({x.n} q.)</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Resolva questões para ver.</p>}
        </div>
        <div className="rounded-md border-l-4 border-destructive bg-card p-5">
          <h2 className="font-bold">Piores disciplinas</h2>
          {worst.length ? <ul className="mt-2 space-y-1 text-sm">{worst.map((x) => <li key={x.s.id}><b>{x.s.name}</b> — {pct(x.rate)} ({x.n} q.)</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Resolva questões em ao menos 2 disciplinas.</p>}
          {neglected.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Sem nenhum estudo: {neglected.map((x) => x.s.name).join(", ")}.</p>}
        </div>
      </section>

      <section className="mt-8 rounded-md border bg-card p-5">
        <h2 className="font-bold">Tópicos que precisam de mais atenção</h2>
        {weakTopics.length === 0 && revisaoTopics.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Nenhum tópico crítico ainda (aparece com 2+ questões e acerto abaixo de 60%).</p>}
        <ul className="mt-2 space-y-1 text-sm">
          {weakTopics.map((t) => <li key={t.subject + t.topic}><b>{t.topic}</b> <span className="text-muted-foreground">({subjectName(t.subject)})</span> — {pct(t.rate)} em {t.n} questões</li>)}
          {revisaoTopics.map(({ s, t }) => <li key={t.id}><b>{t.code} {t.title}</b> <span className="text-muted-foreground">({s.name})</span> — marcado para revisão no edital</li>)}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Desempenho por disciplina</h2>
        <div className="mt-3 overflow-x-auto rounded-md border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs text-muted-foreground">
              <tr><th className="px-4 py-2">Disciplina</th><th className="px-4 py-2">Resolvidas</th><th className="px-4 py-2">Acerto</th><th className="px-4 py-2 w-48">Edital concluído</th></tr>
            </thead>
            <tbody className="divide-y">
              {bySubject.map((x) => (
                <tr key={x.s.id}>
                  <td className="px-4 py-2 font-medium">{x.s.name}</td>
                  <td className="px-4 py-2 tabular-nums">{x.n} <span className="text-muted-foreground">/ {x.available} disp.</span></td>
                  <td className={`px-4 py-2 tabular-nums ${x.rate !== null && x.rate < 0.6 ? "font-semibold text-destructive" : ""}`}>{pct(x.rate)}</td>
                  <td className="px-4 py-2"><Progress value={x.edital * 100} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
