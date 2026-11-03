import { createFileRoute, Link } from "@tanstack/react-router";
import { SUBJECTS, QUESTIONS, NEXT_EXAM } from "@/lib/content";
import { useAttempts, useProgress, useReviews } from "@/lib/study";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({ meta: [{ title: "Painel — Prontidão PMERJ" }, { name: "description", content: "Seu desempenho e próximas tarefas." }] }),
  component: Page,
});

function Page() {
  const attempts = useAttempts().data ?? [];
  const progress = useProgress().data ?? {};
  const reviews = useReviews().data ?? [];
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
  const weak = bySubject.filter((x) => x.rate !== null && x.rate < 0.6).sort((a, b) => a.rate! - b.rate!);
  const neglected = bySubject.filter((x) => x.n === 0 && x.edital === 0);

  return (
    <div>
      <p className="eyebrow text-muted-foreground">Visão geral</p>
      <h1 className="mt-1 text-3xl font-extrabold">Painel</h1>

      <div className="mt-4 rounded-md border bg-card p-4 text-sm">
        <b>Data da prova:</b>{" "}
        {NEXT_EXAM.date ? new Date(NEXT_EXAM.date + "T12:00:00").toLocaleDateString("pt-BR") : <span className="font-semibold text-destructive">indefinida</span>}
        <span className="text-muted-foreground"> — {NEXT_EXAM.status} (verificado em {new Date(NEXT_EXAM.checkedAt + "T12:00:00").toLocaleDateString("pt-BR")})</span>
      </div>

      <div className="mt-6 grid gap-px overflow-hidden rounded-md border bg-border md:grid-cols-4">
        {[
          ["Revisões para hoje", String(due)],
          ["Taxa de acerto", total ? `${Math.round((right / total) * 100)}%` : "—"],
          ["Questões resolvidas", String(total)],
          ["Tempo médio / questão", avgSec ? `${avgSec}s` : "—"],
        ].map(([l, v]) => (
          <div key={l} className="bg-card p-5">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="font-display mt-1 text-3xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {due > 0 && <Button asChild><Link to="/revisao">Fazer {due} revisões</Link></Button>}
        <Button asChild variant={due > 0 ? "outline" : "default"}><Link to="/questoes">Resolver questões</Link></Button>
        <Button asChild variant="outline"><Link to="/edital">Edital ({topicsDone}/{topicsTotal})</Link></Button>
      </div>

      {(weak.length > 0 || neglected.length > 0) && (
        <section className="mt-8 rounded-md border-l-4 border-destructive bg-card p-5">
          <h2 className="font-bold">Precisa de atenção</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {weak.map((w) => <li key={w.s.id}>Ponto fraco: <b>{w.s.name}</b> — {Math.round(w.rate! * 100)}% de acerto (meta mínima do edital: 60%).</li>)}
            {neglected.map((w) => <li key={w.s.id} className="text-muted-foreground">Matéria negligenciada: <b className="text-foreground">{w.s.name}</b> — nenhuma questão e nenhum tópico concluído.</li>)}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold">Desempenho por disciplina</h2>
        <div className="mt-3 overflow-hidden rounded-md border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs text-muted-foreground">
              <tr><th className="px-4 py-2">Disciplina</th><th className="px-4 py-2">Resolvidas</th><th className="px-4 py-2">Acerto</th><th className="px-4 py-2 w-48">Edital concluído</th></tr>
            </thead>
            <tbody className="divide-y">
              {bySubject.map((x) => (
                <tr key={x.s.id}>
                  <td className="px-4 py-2 font-medium">{x.s.name}</td>
                  <td className="px-4 py-2 tabular-nums">{x.n} <span className="text-muted-foreground">/ {x.available} disp.</span></td>
                  <td className="px-4 py-2 tabular-nums">{x.rate === null ? "—" : `${Math.round(x.rate * 100)}%`}</td>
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
