import { useExam } from "@/lib/exam-context";
import { useAttempts, useStudyUserId } from "@/lib/study";
import { useGeneratedAttempts } from "@/lib/generated-queries";
import { goalOptions, sessionsOptions, DEFAULT_GOAL, studyKey } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { planSummary } from "@/lib/content";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/plano")({
  head: () => ({ meta: [{ title: "Plano de estudos — Prontidão ESA e PMERJ" }, { name: "description", content: "Meta diária, horas líquidas, cronômetro e alertas de atraso." }, { property: "og:title", content: "Plano de estudos — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Meta diária, horas líquidas, cronômetro e alertas de atraso." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(goalOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(sessionsOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const localIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

function Page() {
  const exam = useExam();
  const { subjects: SUBJECTS, questions: QUESTIONS, nextExam: NEXT_EXAM, source: EDITAL_SOURCE, subjectName } = exam;
  const qc = useQueryClient();
  const userId = useStudyUserId();
  const attempts = useAttempts().data;
  const generatedAttempts = useGeneratedAttempts();
  const goal = useSuspenseQuery(goalOptions(userId, exam.scope)).data;
  const sessions = useSuspenseQuery(sessionsOptions(userId, exam.scope)).data;
  const date = localIso();
  const sum = useMemo(() => planSummary(sessions, goal, new Date(date + "T12:00:00Z")), [sessions, goal, date]);
  const today = sum.week.find((w) => w.day === localIso());

  const [subject, setSubject] = useState(SUBJECTS[0]?.id ?? "");
  const [manual, setManual] = useState("");
  const [running, setRunning] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => { if (!running) return undefined; const t = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(t); }, [running]);
  const elapsed = running ? Math.floor((Date.now() - running) / 1000) : 0;
  void tick;

  async function log(minutes: number) {
    if (minutes < 1) { toast.error("Mínimo de 1 minuto."); return; }
    const { error } = await supabase.from("study_sessions").insert({ subject, minutes, exam: exam.scope, studied_on: localIso() });
    if (error) { toast.error("Não foi possível salvar."); return; }
    toast.success(`${minutes} min registrados em ${subjectName(subject)}.`);
    qc.invalidateQueries({ queryKey: studyKey("sessions", userId, exam.scope) });
  }
  async function saveGoal(g: typeof DEFAULT_GOAL) {
    const { error } = exam.scope === "pmerj"
      ? await supabase.from("study_goals").upsert({ user_id: userId, ...g, updated_at: new Date().toISOString() })
      : await supabase.from("exam_study_goals").upsert({ user_id: userId, exam: exam.scope, ...g, updated_at: new Date().toISOString() });
    if (error) { toast.error("Não foi possível salvar a meta."); return; }
    qc.invalidateQueries({ queryKey: studyKey("goal", userId, exam.scope) });
  }

  const bySubject = useMemo(() => SUBJECTS.map((s) => ({ s, m: sessions.filter((x) => x.subject === s.id && sum.week.some((w) => w.day === x.studied_on)).reduce((a, x) => a + x.minutes, 0) })), [SUBJECTS, sessions, sum]);
  const weakSubjects = useMemo(() => SUBJECTS.map((s) => {
    const recent = [...attempts, ...generatedAttempts].filter((attempt) => attempt.subject === s.id).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 30);
    const correct = recent.filter((attempt) => attempt.correct).length;
    return { subject: s, total: recent.length, correct, rate: recent.length ? correct / recent.length : null };
  }).filter((item) => item.total >= 3 && item.rate !== null).sort((a, b) => (a.rate ?? 1) - (b.rate ?? 1)), [SUBJECTS, attempts, generatedAttempts]);
  const h = (m: number) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;

  return (
    <div>
      <p className="eyebrow text-muted-foreground">Planejamento</p>
      <h1 className="mt-1 text-3xl font-extrabold">Plano de estudos</h1>

      {sum.lateDays > 0 && (
        <div className="mt-6 rounded-md border-l-4 border-destructive bg-card p-4 text-sm">
          <b>Atraso nesta semana:</b> {sum.lateDays} dia(s) abaixo da meta — faltam {h(sum.debtMinutes)} para compensar.
        </div>
      )}

      <div className="mt-6 grid gap-px overflow-hidden rounded-md border bg-border md:grid-cols-3">
        <div className="bg-card p-5"><div className="text-xs text-muted-foreground">Hoje (horas líquidas)</div><div className="font-display text-3xl font-extrabold">{h(today?.minutes ?? 0)}</div><div className="text-xs text-muted-foreground">meta {h(today?.planned ?? 0)}</div></div>
        <div className="bg-card p-5"><div className="text-xs text-muted-foreground">Semana</div><div className="font-display text-3xl font-extrabold">{h(sum.weekMinutes)}</div><div className="text-xs text-muted-foreground">meta {h(sum.weekGoal)}</div></div>
        <div className="bg-card p-5"><div className="text-xs text-muted-foreground">Progresso semanal</div><Progress className="mt-3" value={sum.weekGoal ? Math.min(100, (sum.weekMinutes / sum.weekGoal) * 100) : 0} /></div>
      </div>

      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-md border bg-card p-5">
          <h2 className="font-bold">Registrar estudo</h2>
          <select className="mt-3 block w-full rounded border bg-background p-2 text-sm" value={subject} onChange={(e) => setSubject(e.target.value)} disabled={!!running}>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <div className="mt-4 flex items-center gap-3">
            <span className="font-display text-3xl font-extrabold tabular-nums">{String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}</span>
            {running ? <Button onClick={() => { setRunning(null); log(Math.round(elapsed / 60)); }}>Parar e salvar</Button> : <Button onClick={() => setRunning(Date.now())}>Iniciar cronômetro</Button>}
          </div>
          <div className="mt-4 flex gap-2">
            <Input type="number" min={1} placeholder="ou minutos manualmente" value={manual} onChange={(e) => setManual(e.target.value)} />
            <Button variant="outline" onClick={() => { log(Number(manual)); setManual(""); }}>Adicionar</Button>
          </div>
        </div>

        <div className="rounded-md border bg-card p-5">
          <h2 className="font-bold">Minha meta</h2>
          <label className="mt-3 block text-sm">Minutos por dia de estudo
            <Input type="number" min={15} step={15} defaultValue={goal.daily_minutes} key={goal.daily_minutes} onBlur={(e) => saveGoal({ ...goal, daily_minutes: Math.max(15, Number(e.target.value) || 120) })} />
          </label>
          <div className="mt-3 flex flex-wrap gap-1">
            {DAYS.map((d, i) => { const on = goal.study_days.includes(i); return (
              <button key={d} onClick={() => saveGoal({ ...goal, study_days: on ? goal.study_days.filter((x) => x !== i) : [...goal.study_days, i] })}
                className={cn("rounded border px-3 py-1 text-sm", on && "bg-primary text-primary-foreground")}>{d}</button>); })}
          </div>
        </div>
      </section>

      {weakSubjects.length > 0 && (
        <section className="mt-8 rounded-xl border bg-card p-5">
          <h2 className="font-bold">Prioridade de revisão</h2>
          <p className="mt-1 text-sm text-muted-foreground">Sugestões calculadas pelas suas últimas tentativas registradas. Use-as para ajustar a próxima sessão.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {weakSubjects.slice(0, 3).map((item) => (
              <div key={item.subject.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <span className="text-sm font-medium">{item.subject.name}</span>
                <span className="text-sm tabular-nums text-destructive">{Math.round((item.rate ?? 0) * 100)}% · {item.total} questões</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold">Semana atual</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {sum.week.map((w) => (
            <div key={w.day} className={cn("rounded-md border bg-card p-3 text-center", w.day === localIso() && "ring-2 ring-primary")}>
              <div className="text-xs text-muted-foreground">{DAYS[w.weekday]}</div>
              <div className="font-bold tabular-nums">{h(w.minutes)}</div>
              <div className="text-xs text-muted-foreground">{w.planned ? `meta ${h(w.planned)}` : "folga"}</div>
            </div>
          ))}
        </div>
        <h3 className="mt-6 font-bold">Horas na semana por matéria</h3>
        <ul className="mt-2 divide-y rounded-md border bg-card text-sm">
          {bySubject.map((x) => <li key={x.s.id} className="flex justify-between px-4 py-2"><span>{x.s.name}</span><span className={cn("tabular-nums", !x.m && "text-muted-foreground")}>{x.m ? h(x.m) : "não estudada"}</span></li>)}
        </ul>
      </section>
    </div>
  );
}
