import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionCard } from "@/components/QuestionCard";
import { useExam } from "@/lib/exam-context";
import { useStudyUserId } from "@/lib/study";
import { generatedOptions, generatedTopicIndexOptions, useGeneratedBank } from "@/lib/generated-queries";
import { supabase } from "@/integrations/supabase/client";
import { consumeTextStream } from "@/lib/text-stream";

export const Route = createFileRoute("/_authenticated/gerador")({
  head: () => ({ meta: [{ title: "Gerador de exercícios — Prontidão ESA e PMERJ" }, { name: "description", content: "Exercícios inéditos por concurso, matéria, conteúdo e dificuldade, com resolução detalhada." }, { property: "og:title", content: "Gerador de exercícios — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Treino personalizado por conteúdo do edital, separado das questões oficiais." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Generator,
});

function Generator() {
  const exam = useExam();
  const userId = useStudyUserId();
  const qc = useQueryClient();
  const bank = useGeneratedBank();
  const [subject, setSubject] = useState(exam.subjects[0]?.id ?? "");
  const topics = exam.subjects.find((s) => s.id === subject)?.topics ?? [];
  const [topicId, setTopicId] = useState(topics[0]?.id ?? "");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState("medio");
  const [kind, setKind] = useState("multiple_choice");
  const [comments, setComments] = useState(true);
  const [phase, setPhase] = useState("");
  const [busy, setBusy] = useState(false);
  const [ids, setIds] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const current = active ? bank.find((q) => q.id === active) : null;
  const list = ids ? bank.filter((q) => ids.includes(q.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) : [];
  const q = list[index];

  async function generate() {
    if (controller.current || !topicId) return;
    const ctrl = new AbortController();
    controller.current = ctrl;
    setBusy(true); setPhase("Preparando exercícios…");
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch("/api/generate", { method: "POST", signal: ctrl.signal, headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify({ exam: exam.scope, subject, topicId, count, difficulty, kind }) });
      if (!response.ok || !response.body) throw new Error("Não foi possível iniciar a geração");
      let resultIds: string[] = [];
      let failure = "";
      await consumeTextStream(response.body, (text) => {
        for (const line of text.split("\n").filter(Boolean)) {
          try {
            const event: unknown = JSON.parse(line);
            if (!event || typeof event !== "object") continue;
            if ("phase" in event && typeof event.phase === "string" && mounted.current) setPhase(event.phase);
            if ("ids" in event && Array.isArray(event.ids)) resultIds = event.ids.filter((id): id is string => typeof id === "string");
            if ("error" in event && typeof event.error === "string") failure = event.error;
          } catch { /* The final line may still be arriving. */ }
        }
      }, ctrl.signal);
      if (failure || resultIds.length !== count) throw new Error(failure || "A geração não foi concluída");
      await Promise.all([
        qc.invalidateQueries({ queryKey: generatedOptions(userId, exam.scope).queryKey }),
        qc.invalidateQueries({ queryKey: generatedTopicIndexOptions(userId, exam.scope).queryKey }),
      ]);
      if (mounted.current) { setIds(resultIds); setIndex(0); setActive(null); toast.success(`${resultIds.length} exercícios salvos.`); }
    } catch (error) {
      if (!ctrl.signal.aborted && mounted.current) toast.error(error instanceof Error ? error.message : "Falha ao gerar exercícios");
    } finally {
      controller.current = null;
      if (mounted.current) { setBusy(false); setPhase(""); }
    }
  }
  return <div>
    <p className="eyebrow text-muted-foreground">{exam.name} · treino personalizado</p>
    <h1 className="mt-1 text-3xl font-extrabold">Gerador de exercícios</h1>
    <p className="mt-2 text-sm text-muted-foreground">Inédito (não oficial) · geração e conferência por IA. A conferência pode conter erros; não substitui um gabarito oficial.</p>
    <form className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={(e) => { e.preventDefault(); void generate(); }}>
      <label className="text-sm">Matéria<select aria-label="Matéria" className="mt-1 w-full rounded border bg-background p-2" value={subject} disabled={busy} onChange={(e) => { setSubject(e.target.value); setTopicId(exam.subjects.find((s) => s.id === e.target.value)?.topics[0]?.id ?? ""); }}>{exam.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label className="text-sm sm:col-span-2">Conteúdo específico<select aria-label="Conteúdo específico" className="mt-1 w-full rounded border bg-background p-2" value={topicId} disabled={busy} onChange={(e) => setTopicId(e.target.value)}>{topics.map((t) => <optgroup key={t.id} label={t.title}><option value={t.id}>{t.title}</option>{t.subtopics.map((st) => <option key={st.id} value={st.id}>{st.title}</option>)}</optgroup>)}</select></label>
      <label className="text-sm">Quantidade<Input aria-label="Quantidade" type="number" min={1} max={30} value={count} disabled={busy} onChange={(e) => setCount(Math.min(30, Math.max(1, Number(e.target.value) || 1)))} /></label>
      <label className="text-sm">Dificuldade<select aria-label="Dificuldade" className="mt-1 w-full rounded border bg-background p-2" value={difficulty} disabled={busy} onChange={(e) => setDifficulty(e.target.value)}><option value="facil">Fácil</option><option value="medio">Médio</option><option value="dificil">Difícil</option></select></label>
      <label className="text-sm">Tipo de questão<select aria-label="Tipo de questão" className="mt-1 w-full rounded border bg-background p-2" value={kind} disabled={busy} onChange={(e) => setKind(e.target.value)}><option value="multiple_choice">Múltipla escolha</option><option value="true_false">Verdadeiro ou falso</option></select></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={comments} onChange={(e) => setComments(e.target.checked)} />Mostrar comentários após responder</label>
      <div className="flex items-center gap-2"><Button type="submit" disabled={busy || !topicId}>{busy ? "Gerando…" : "Gerar exercícios"}</Button>{busy && <Button type="button" variant="outline" onClick={() => controller.current?.abort()}>Parar</Button>}</div>
    </form>
    {busy && <p role="status" className="mt-4 text-sm text-muted-foreground">{phase}</p>}
    {q && <section className="mt-8"><p className="mb-2 text-sm text-muted-foreground">{index + 1} de {list.length} · inédito (não oficial)</p><QuestionCard q={q} showComments={comments} onNext={() => setIndex((i) => (i + 1) % list.length)} /></section>}
    {!q && current && <section className="mt-8"><QuestionCard q={current} showComments={comments} /></section>}
    <section className="mt-8"><h2 className="text-lg font-bold">Exercícios salvos · {exam.name}</h2>{bank.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nenhum exercício gerado neste ambiente.</p> : <ul className="mt-3 divide-y">{bank.map((item) => <li key={item.id}><Button variant="ghost" className="h-auto w-full justify-start whitespace-normal py-3 text-left" onClick={() => { setIds(null); setActive(item.id); }}>{exam.subjectName(item.subject)} · {item.statement.slice(0, 130)}…</Button></li>)}</ul>}</section>
  </div>;
}