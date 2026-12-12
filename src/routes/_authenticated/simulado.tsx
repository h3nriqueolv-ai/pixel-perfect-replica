import { generatedOptions } from "@/lib/generated-queries";
import { useExam } from "@/lib/exam-context";
import { useQuery, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useStudyUserId } from "@/lib/study";
import { historyOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { EXAM_SOURCE, SIMULADO_MIN_PER_QUESTION, questionById, type Question } from "@/lib/content";
import { recordAttempt, useInvalidateStudy } from "@/lib/study";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/simulado")({
  head: () => ({ meta: [{ title: "Simulado cronometrado — Prontidão ESA e PMERJ" }, { name: "description", content: "Simulados com questões oficiais, tempo de prova e folha de respostas." }, { property: "og:title", content: "Simulado cronometrado — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Simulados com questões oficiais, tempo de prova e folha de respostas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(historyOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

type Phase = { kind: "setup" } | { kind: "run"; qs: Question[]; endsAt: number; startedAt: number } | { kind: "done"; qs: Question[]; answers: Record<string, string>; usedS: number };

function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; }

function Page() {
  const exam = useExam();
  const { subjects: SUBJECTS, questions: QUESTIONS, nextExam: NEXT_EXAM, source: EDITAL_SOURCE, subjectName } = exam;
  const [phase, setPhase] = useState<Phase>({ kind: "setup" });
  const [count, setCount] = useState(20);
  const [subject, setSubject] = useState("all");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(0);
  const [now, setNow] = useState(Date.now());
  const invalidate = useInvalidateStudy();
  const qc = useQueryClient();
  const userId = useStudyUserId();
  const finishing = useRef(false);
  const [source, setSource] = useState(exam.concurso === "esa" ? "generated" : "official");
  const generatedQuery = useQuery({ ...generatedOptions(userId, exam.scope), enabled: source === "generated" });
  const generated = generatedQuery.data ?? [];
  const bank = source === "official" ? QUESTIONS : generated;
  const pool = subject === "all" ? bank : bank.filter((q) => q.subject === subject);

  useEffect(() => {
    if (phase.kind !== "run") return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [phase.kind]);

  useEffect(() => {
    if (phase.kind === "run" && now >= phase.endsAt) { toast.warning("Tempo esgotado!"); finish(); }
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    finishing.current = false;
    const qs = shuffle(pool).slice(0, Math.min(count, pool.length));
    const t = Date.now();
    setAnswers({}); setIdx(0); setNow(t);
    setPhase({ kind: "run", qs, startedAt: t, endsAt: t + qs.length * SIMULADO_MIN_PER_QUESTION * 60000 });
  }

  async function finish() {
    if (phase.kind !== "run" || finishing.current) return;
    finishing.current = true;
    const usedS = Math.round((Math.min(Date.now(), phase.endsAt) - phase.startedAt) / 1000);
    const qs = phase.qs;
    setPhase({ kind: "done", qs, answers, usedS });
    const per = Math.round((usedS * 1000) / qs.length);
    try {
      const answered = qs.filter((q) => answers[q.id]);
      for (let i = 0; i < answered.length; i += 4) {
        const results = await Promise.allSettled(answered.slice(i, i + 4).map((q) => {
          const chosen = answers[q.id];
          return chosen ? recordAttempt(q.id, chosen, per, exam.scope) : Promise.resolve();
        }));
        const failure = results.find((r) => r.status === "rejected");
        if (failure?.status === "rejected") throw failure.reason;
      }
      const score = qs.filter((q) => answers[q.id] === q.answer).length;
      const { error } = await supabase.from("simulados").insert({ exam: exam.scope, source, question_ids: qs.map((q) => q.id), answers, score, total: qs.length, duration_s: qs.length * SIMULADO_MIN_PER_QUESTION * 60, used_s: usedS });
      if (error) throw error;
      invalidate();
      void qc.invalidateQueries({ queryKey: historyOptions(userId, exam.scope).queryKey });
    } catch { toast.error("Não foi possível salvar o resultado."); }
  }

  if (phase.kind === "setup") return (
    <div className="max-w-2xl">
      <p className="eyebrow text-muted-foreground">Treino de prova</p>
      <h1 className="mt-1 text-3xl font-extrabold">Simulado cronometrado</h1>
      <p className="mt-2 text-sm text-muted-foreground">{source === "official" ? `Somente questões oficiais (${EXAM_SOURCE.banca} ${EXAM_SOURCE.ano}).` : "Exercícios inéditos (não oficiais), gerados por IA; não equivalem a uma prova oficial."} Tempo: {SIMULADO_MIN_PER_QUESTION} min por questão. O gabarito só aparece no final.</p>
      <div className="mt-6 space-y-4 rounded-md border bg-card p-5"><label className="block text-sm">Origem<select aria-label="Origem do simulado" className="mt-1 block w-full rounded border bg-background p-2" value={source} onChange={(e) => setSource(e.target.value)}><option value="official">Questões oficiais</option><option value="generated">Inédito (não oficial)</option></select></label>
        <label className="block text-sm font-medium">Matéria
          <select className="mt-1 block w-full rounded border bg-background p-2" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="all">Todas (prova completa)</option>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">Nº de questões ({pool.length} disponíveis)
          <select className="mt-1 block w-full rounded border bg-background p-2" value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[10, 20, 40, 60].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <Button onClick={start} disabled={pool.length === 0 || generatedQuery.isLoading || generatedQuery.isError}>Iniciar simulado ({Math.min(count, pool.length) * SIMULADO_MIN_PER_QUESTION} min)</Button>
        {source === "generated" && generatedQuery.isLoading && <p role="status" className="text-xs text-muted-foreground">Carregando exercícios inéditos…</p>}
        {source === "generated" && generatedQuery.isError && <Button type="button" variant="outline" onClick={() => void generatedQuery.refetch()}>Tentar carregar exercícios novamente</Button>}
      </div>
      <History />
    </div>
  );

  if (phase.kind === "done") return <Result qs={phase.qs} answers={phase.answers} usedS={phase.usedS} onAgain={() => setPhase({ kind: "setup" })} />;

  const q = phase.qs[idx]!;
  const left = Math.max(0, Math.round((phase.endsAt - now) / 1000));
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Questão {idx + 1} de {phase.qs.length} · {subjectName(q.subject)}</p>
          <span className={cn("font-display text-2xl font-extrabold tabular-nums", left < 300 && "text-destructive")}>{fmt(left)}</span>
        </div>
        <div className="mt-3 rounded-md border bg-card p-5">
          <p className="text-xs text-muted-foreground">{source === "official" ? `${EXAM_SOURCE.banca} · ${EXAM_SOURCE.ano} · PMERJ` : `${exam.name} · inédito (não oficial)`} · Q{q.number}</p>
          <p className="font-reading mt-2 whitespace-pre-wrap">{q.statement}</p>
          <div className="mt-4 space-y-2">
            {Object.entries(q.options).map(([k, v]) => (
              <button key={k} onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))}
                className={cn("flex w-full gap-3 rounded border p-3 text-left text-sm", answers[q.id] === k ? "border-primary bg-primary/10" : "hover:bg-muted")}>
                <b>{k})</b><span>{v}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Anterior</Button>
          <Button variant="outline" disabled={idx === phase.qs.length - 1} onClick={() => setIdx(idx + 1)}>Próxima</Button>
          <Button className="ml-auto" onClick={() => { if (confirm("Entregar o simulado?")) finish(); }}>Entregar</Button>
        </div>
      </div>
      <aside className="rounded-md border bg-card p-4">
        <h2 className="text-sm font-bold">Folha de respostas</h2>
        <p className="text-xs text-muted-foreground">{Object.keys(answers).length}/{phase.qs.length} marcadas</p>
        <div className="mt-3 grid grid-cols-5 gap-1">
          {phase.qs.map((x, i) => (
            <button key={x.id} onClick={() => setIdx(i)} className={cn("rounded border py-1 text-xs tabular-nums", i === idx && "ring-2 ring-primary", answers[x.id] && "bg-primary text-primary-foreground")}>
              {i + 1}{answers[x.id] ? answers[x.id] : ""}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

function Result({ qs, answers, usedS, onAgain }: { qs: Question[]; answers: Record<string, string>; usedS: number; onAgain: () => void }) {
  const { subjects: SUBJECTS } = useExam();
  const generated = qs.some((q) => q.id.startsWith("gen-"));
  const score = qs.filter((q) => answers[q.id] === q.answer).length;
  const bySub = useMemo(() => SUBJECTS.map((s) => { const l = qs.filter((q) => q.subject === s.id); return { s, n: l.length, ok: l.filter((q) => answers[q.id] === q.answer).length }; }).filter((x) => x.n), [SUBJECTS, qs, answers]);
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold">Resultado: {score}/{qs.length} ({Math.round((score / qs.length) * 100)}%)</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tempo usado: {fmt(usedS)}. Erros entraram na revisão espaçada (24h/7d/30d).</p>
      <table className="mt-4 w-full rounded-md border bg-card text-sm">
        <tbody className="divide-y">{bySub.map((x) => <tr key={x.s.id}><td className="px-3 py-2">{x.s.name}</td><td className="px-3 py-2 tabular-nums">{x.ok}/{x.n}</td></tr>)}</tbody>
      </table>
      <h2 className="mt-6 font-bold">{generated ? "Gabarito gerado por IA · inédito (não oficial)" : `Gabarito oficial (${EXAM_SOURCE.answerKey})`}</h2>
      <div className="mt-2 grid grid-cols-4 gap-2 text-sm sm:grid-cols-8">
        {qs.map((q, i) => { const ok = answers[q.id] === q.answer; return (
          <div key={q.id} className={cn("rounded border p-2 text-center", ok ? "border-primary" : "border-destructive")}>
            <div className="text-xs text-muted-foreground">{i + 1} · Q{q.number}</div>
            <div className="tabular-nums">{answers[q.id] ?? "–"} / <b>{q.answer}</b></div>
          </div>); })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Sua marcação / gabarito. Veja a explicação de cada questão em Questões ou Revisão.</p>
      <Button className="mt-6" onClick={onAgain}>Novo simulado</Button>
    </div>
  );
}

function History() {
  const rows = useSuspenseQuery(historyOptions(useStudyUserId(), useExam().scope)).data;
  if (!rows.length) return null;
  return (
    <section className="mt-8">
      <h2 className="font-bold">Últimos simulados</h2>
      <ul className="mt-2 divide-y rounded-md border bg-card text-sm">
        {rows.map((r) => <li key={r.created_at} className="flex justify-between px-4 py-2"><span>{new Date(r.created_at).toLocaleDateString("pt-BR")} · {r.source === "official" ? "Oficial" : "Inédito (não oficial)"}</span><span className="tabular-nums">{r.score}/{r.total} · {fmt(r.used_s)}</span></li>)}
      </ul>
    </section>
  );
}

function fmt(s: number) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return `${h ? h + ":" : ""}${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`; }
void questionById;
