import { useExam } from "@/lib/exam-context";
import { attemptsOptions, favoritesOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { EXAM_SOURCE } from "@/lib/content";
import { QuestionCard } from "@/components/QuestionCard";
import { useAttempts, useStudyUserId } from "@/lib/study";
import { cn } from "@/lib/utils";
import { useGeneratedBank, useGeneratedAttempts, generatedOptions, generatedTopicIndexOptions } from "@/lib/generated-queries";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { consumeTextStream } from "@/lib/text-stream";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/questoes")({
  head: () => ({ meta: [{ title: "Central de questões — Prontidão ESA e PMERJ" }, { name: "description", content: "Monte listas de exercícios de várias matérias, assuntos e níveis de dificuldade." }, { property: "og:title", content: "Central de questões — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Treinamento personalizado, questões oficiais e exercícios inéditos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(attemptsOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(favoritesOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(generatedOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(generatedTopicIndexOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

type Selection = { subjectId: string; topicId: string; label: string };
type StreamEvent = { phase?: string; ids?: string[]; error?: string };
type GenerationQueue = { exam: string; selected: Selection[]; quantity: number; difficulty: string; completed: Record<string, string[]>; status: "paused" | "running"; updatedAt: string };

function Page() {
  const exam = useExam();
  const userId = useStudyUserId();
  const qc = useQueryClient();
  const generated = useGeneratedBank();
  const { subjects, questions: officialQuestions, subjectName } = exam;
  const attempts = useAttempts();
  const generatedAttempts = useGeneratedAttempts();
  const answerStats = useMemo(() => {
    const all = [...(attempts.data ?? []), ...generatedAttempts];
    return { correct: all.filter((item) => item.correct).length, incorrect: all.filter((item) => !item.correct).length };
  }, [attempts.data, generatedAttempts]);
  const seen = useMemo(() => new Set(attempts.data?.map((a) => a.question_id)), [attempts.data]);
  const [mode, setMode] = useState<"builder" | "official" | "library">("builder");
  const [selected, setSelected] = useState<Selection[]>([]);
  const [expanded, setExpanded] = useState<string[]>(subjects.slice(0, 2).map((s) => s.id));
  const [quantity, setQuantity] = useState(5);
  const [difficulty, setDifficulty] = useState("medio");
  const [onlyUnseen, setOnlyUnseen] = useState(false);
  const [officialSubject, setOfficialSubject] = useState("all");
  const [activeIds, setActiveIds] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("");
  const [completedBatches, setCompletedBatches] = useState(0);
  const [queue, setQueue] = useState<GenerationQueue | null>(null);
  const pauseRequestedRef = useRef(false);
  const queueKey = `prontidao-generation-queue:${userId}:${exam.scope}`;
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(queueKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as GenerationQueue;
      if (saved.exam === exam.scope && Array.isArray(saved.selected) && saved.selected.length) {
        setQueue(saved);
        setSelected(saved.selected);
        setQuantity(saved.quantity);
        setDifficulty(saved.difficulty);
      }
    } catch {
      window.localStorage.removeItem(queueKey);
    }
  }, [queueKey, exam.scope]);
  useEffect(() => {
    if (!queue) return;
    try { window.localStorage.setItem(queueKey, JSON.stringify({ ...queue, status: busy ? "running" : queue.status, updatedAt: new Date().toISOString() })); }
    catch { toast.error("Não foi possível salvar a fila neste navegador. Os lotes já concluídos continuam no banco."); }
  }, [queue, queueKey, busy]);
  const list = activeIds ? generated.filter((q) => activeIds.includes(q.id)).sort((a, b) => activeIds.indexOf(a.id) - activeIds.indexOf(b.id)) : [];
  const current = list[index];
  const officialList = officialQuestions.filter((q) => (officialSubject === "all" || q.subject === officialSubject) && (!onlyUnseen || !seen.has(q.id)));
  const officialCurrent = officialList[index % Math.max(officialList.length, 1)];
  const estimated = selected.length * quantity;

  function toggleSelection(item: Selection) {
    setSelected((old) => {
      const exists = old.some((x) => x.topicId === item.topicId && x.subjectId === item.subjectId);
      if (exists) return old.filter((x) => !(x.topicId === item.topicId && x.subjectId === item.subjectId));
      if (old.length >= 10) { toast.info("Selecione até 10 conteúdos por lote. Depois, monte outro lote para continuar."); return old; }
      return [...old, item];
    });
  }
  function selectSubject(subjectId: string) {
    const subject = subjects.find((s) => s.id === subjectId);
    if (!subject) return;
    const items = subject.topics.flatMap((topic) => topic.subtopics.length
      ? topic.subtopics.map((sub) => ({ subjectId, topicId: sub.id, label: sub.title }))
      : [{ subjectId, topicId: topic.id, label: topic.title }]);
    setSelected((old) => {
      const allSelected = items.every((item) => old.some((x) => x.topicId === item.topicId));
      if (allSelected) return old.filter((x) => x.subjectId !== subjectId);
      const withoutSubject = old.filter((x) => x.subjectId !== subjectId);
      if (withoutSubject.length + items.length > 10) {
        toast.info("Esta matéria tem mais conteúdos do que cabem em um lote. Selecione até 10 subassuntos por vez.");
        return old;
      }
      return [...withoutSubject, ...items];
    });
  }
  function parseEvents(raw: string): StreamEvent[] {
    return raw.split("\n").filter(Boolean).flatMap((line) => {
      try { return [JSON.parse(line) as StreamEvent]; } catch { return []; }
    });
  }
  async function runQueue(initial: GenerationQueue) {
    if (busy) return;
    const controller = new AbortController();
    pauseRequestedRef.current = false;
    setBusy(true); setActiveIds(null); setIndex(0);
    const currentQueue: GenerationQueue = { ...initial, status: "running" };
    setQueue(currentQueue);
    const allIds = Object.values(currentQueue.completed).flat();
    let failure = "";
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session?.access_token) throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      for (let i = 0; i < currentQueue.selected.length; i++) {
        if (controller.signal.aborted || pauseRequestedRef.current) break;
        const item = currentQueue.selected[i]!;
        const key = `${item.subjectId}::${item.topicId}`;
        if (currentQueue.completed[key]?.length) continue;
        setPhase(`Criando questões: ${item.label} · ${i + 1} de ${currentQueue.selected.length}`);
        const response = await fetch("/api/generate", {
          method: "POST", signal: controller.signal,
          headers: { "content-type": "application/json", authorization: `Bearer ${data.session.access_token}` },
          body: JSON.stringify({ exam: currentQueue.exam, subject: item.subjectId, topicId: item.topicId, count: currentQueue.quantity, difficulty: currentQueue.difficulty, kind: "multiple_choice" }),
        });
        if (!response.ok || !response.body) throw new Error((await response.text()) || "Não foi possível iniciar a geração.");
        const raw = await consumeTextStream(response.body, () => undefined, controller.signal);
        const events = parseEvents(raw);
        const error = events.find((event) => event.error)?.error;
        if (error) { failure = error; break; }
        const ids = events.find((event) => Array.isArray(event.ids))?.ids ?? [];
        if (ids.length !== currentQueue.quantity) { failure = `A geração de "${item.label}" não foi concluída.`; break; }
        currentQueue.completed[key] = ids;
        currentQueue.updatedAt = new Date().toISOString();
        setQueue({ ...currentQueue, completed: { ...currentQueue.completed } });
        allIds.push(...ids);
        setCompletedBatches(Object.keys(currentQueue.completed).length);
      }
      await Promise.all([
        qc.invalidateQueries({ queryKey: generatedOptions(userId, exam.scope).queryKey }),
        qc.invalidateQueries({ queryKey: generatedTopicIndexOptions(userId, exam.scope).queryKey }),
      ]);
      if (allIds.length) { setActiveIds(allIds); setIndex(0); }
      const finished = currentQueue.selected.every((item) => currentQueue.completed[`${item.subjectId}::${item.topicId}`]?.length);
      const nextQueue = { ...currentQueue, status: "paused" as const, updatedAt: new Date().toISOString() };
      setQueue(finished ? null : nextQueue);
      if (finished) {
        window.localStorage.removeItem(queueKey);
        toast.success(`Fila concluída: ${allIds.length} questões geradas e salvas.`);
      } else if (failure) toast.error(failure);
      else if (controller.signal.aborted || pauseRequestedRef.current) toast.info("Fila pausada após o lote atual. Os lotes concluídos foram preservados e podem ser retomados.");
    } catch (error) {
      if (!controller.signal.aborted) toast.error(error instanceof Error ? error.message : "Falha ao gerar questões.");
      await qc.invalidateQueries({ queryKey: generatedOptions(userId, exam.scope).queryKey });
      if (allIds.length) setActiveIds(allIds);
      setQueue({ ...currentQueue, status: "paused", updatedAt: new Date().toISOString() });
    } finally {
      setBusy(false); setPhase("");
    }
  }
  function generate() {
    if (busy || selected.length === 0) return;
    const next: GenerationQueue = { exam: exam.scope, selected: [...selected], quantity, difficulty, completed: {}, status: "paused", updatedAt: new Date().toISOString() };
    setCompletedBatches(0);
    void runQueue(next);
  }
  const queuedDone = queue ? Object.values(queue.completed).reduce((sum, ids) => sum + ids.length, 0) : 0;
  const queuedBatches = queue ? Object.keys(queue.completed).length : 0;
  const QUESTION_TARGET_PER_SUBJECT = 1000;
  const bankBySubject = useMemo(() => new Map(subjects.map((s) => [s.id, generated.filter((q) => q.subject === s.id).length])), [subjects, generated]);
  const totalQuestionTarget = subjects.length * QUESTION_TARGET_PER_SUBJECT;
  const totalTargetProgress = Math.min(100, totalQuestionTarget ? generated.length / totalQuestionTarget * 100 : 0);
  const qualityCounts = useMemo(() => ({
    pending: generated.filter((q) => q.qualityStatus === "pending").length,
    reviewed: generated.filter((q) => q.qualityStatus === "reviewed").length,
    approved: generated.filter((q) => q.qualityStatus === "approved").length,
    flagged: generated.filter((q) => q.qualityStatus === "flagged").length,
  }), [generated]);

  async function updateQuality(questionId: string, status: "pending" | "reviewed" | "approved" | "flagged") {
    const currentQuestion = generated.find((question) => question.id === questionId);
    if (!currentQuestion) { toast.error("Questão não encontrada no banco atualizado."); return; }
    if (status === "approved" && currentQuestion.qualityStatus !== "reviewed" && currentQuestion.qualityStatus !== "approved") {
      toast.info("Marque a questão como revisada e confira enunciado, alternativas, gabarito e explicação antes de aprová-la.");
      return;
    }
    const { error } = await supabase.from("generated_questions").update({
      quality_status: status,
      reviewed_at: status === "pending" ? null : new Date().toISOString(),
      reviewed_by: status === "pending" ? null : userId,
    }).eq("id", questionId).eq("user_id", userId).eq("exam", exam.scope);
    if (error?.code === "42703") { toast.info("A classificação de qualidade depende da migração 0005 do banco de dados."); return; }
    if (error) { toast.error("Não foi possível atualizar a revisão desta questão."); return; }
    await qc.invalidateQueries({ queryKey: generatedOptions(userId, exam.scope).queryKey });
    toast.success("Classificação de qualidade atualizada.");
  }


  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border bg-card p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <p className="eyebrow text-muted-foreground">CENTRAL DE TREINAMENTO · {exam.name}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Questões</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Monte seu próprio treino escolhendo várias matérias e conteúdos do edital. As questões inéditas são geradas, salvas na sua conta e identificadas separadamente das provas oficiais.</p>
        <p className="mt-2 text-xs text-muted-foreground" aria-label={`Respostas registradas: ${answerStats.correct} acertos e ${answerStats.incorrect} erros`}><span className="font-medium text-success">{answerStats.correct.toLocaleString("pt-BR")} acertos</span><span className="px-2 text-muted-foreground/60">·</span><span className="font-medium text-destructive">{answerStats.incorrect.toLocaleString("pt-BR")} erros</span></p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-primary/30 bg-primary/15 p-3 text-white"><p className="text-2xl font-extrabold tabular-nums text-white">{generated.length.toLocaleString("pt-BR")}</p><p className="text-xs text-white/80">Inéditas no seu banco</p></div>
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/15 p-3 text-white"><p className="text-2xl font-extrabold tabular-nums text-white">{officialQuestions.length.toLocaleString("pt-BR")}</p><p className="text-xs text-white/80">Oficiais cadastradas</p></div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 p-3 text-white"><p className="text-2xl font-extrabold tabular-nums text-white">{subjects.length}</p><p className="text-xs text-white/80">Matérias neste edital</p></div>
          <div className="col-span-2 rounded-xl border border-primary/20 bg-primary/5 p-3 text-foreground lg:col-span-1"><div className="flex items-baseline justify-between gap-2"><p className="text-lg font-extrabold tabular-nums">{generated.length.toLocaleString("pt-BR")} <span className="text-xs font-medium text-muted-foreground">/ {totalQuestionTarget.toLocaleString("pt-BR")}</span></p><span className="text-xs font-semibold text-primary">{totalTargetProgress.toFixed(1)}%</span></div><p className="text-xs text-muted-foreground">Meta de 1.000 por matéria</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{width:`${totalTargetProgress}%`}}/></div></div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Modos de questões">
        {[{id:"builder",label:"Montar treino"},{id:"official",label:"Provas oficiais"},{id:"library",label:"Meu banco"}].map((tab) => <button key={tab.id} role="tab" aria-selected={mode === tab.id} onClick={() => {setMode(tab.id as typeof mode);setIndex(0);}} className={cn("rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all",mode===tab.id?"border-primary bg-primary text-primary-foreground shadow-sm":"bg-card hover:bg-muted")}>{tab.label}</button>)}
      </div>

      {mode === "builder" && <section className="rounded-2xl border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-bold">Monte sua lista personalizada</h2><p className="mt-1 text-sm text-muted-foreground">Selecione até 10 conteúdos, inclusive de matérias diferentes. Gere um lote e depois monte o próximo para continuar ampliando seu banco.</p></div><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{selected.length}/10 conteúdos</span></div>
        <div className="mt-5 space-y-3">
          {subjects.map((subject) => {
            const items = subject.topics.flatMap((topic) => topic.subtopics.length ? topic.subtopics.map((sub) => ({subjectId:subject.id,topicId:sub.id,label:sub.title})) : [{subjectId:subject.id,topicId:topic.id,label:topic.title}]);
            const selectedCount = items.filter((item) => selected.some((x) => x.topicId === item.topicId)).length;
            const isOpen = expanded.includes(subject.id);
            return <div key={subject.id} className="overflow-hidden rounded-xl border">
              <div className="flex items-center gap-2 bg-muted/30 p-3">
                <button type="button" onClick={() => selectSubject(subject.id)} className="rounded-lg border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted">{selectedCount === items.length ? "Desmarcar tudo" : "Selecionar matéria"}</button>
                <button type="button" onClick={() => setExpanded((old) => isOpen ? old.filter((id) => id !== subject.id) : [...old, subject.id])} className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"><span className="truncate font-semibold">{subject.name}</span><span className="shrink-0 text-xs text-muted-foreground">{selectedCount}/{items.length} selecionados · {bankBySubject.get(subject.id) ?? 0}/{QUESTION_TARGET_PER_SUBJECT} questões {isOpen ? "−" : "+"}</span></button>
              </div>
              {isOpen && <div className="grid gap-1 p-3 sm:grid-cols-2">
                {subject.topics.map((topic) => topic.subtopics.length ? <div key={topic.id} className="rounded-lg border border-dashed p-2"><p className="mb-2 text-xs font-bold text-muted-foreground">{topic.code} · {topic.title}</p>{topic.subtopics.map((sub) => {const item={subjectId:subject.id,topicId:sub.id,label:sub.title};const checked=selected.some((x)=>x.topicId===sub.id);return <label key={sub.id} className="question-topic-option flex cursor-pointer items-start gap-2 rounded-md px-2 py-2 text-sm"><input type="checkbox" checked={checked} onChange={()=>toggleSelection(item)} className="mt-1 accent-primary"/><span>{sub.code} {sub.title}</span></label>;})}</div> : <label key={topic.id} className="question-topic-option flex cursor-pointer items-start gap-2 rounded-lg px-2 py-2 text-sm"><input type="checkbox" checked={selected.some((x)=>x.topicId===topic.id)} onChange={()=>toggleSelection({subjectId:subject.id,topicId:topic.id,label:topic.title})} className="mt-1 accent-primary"/><span>{topic.code} {topic.title}</span></label>)}
              </div>}
            </div>;
          })}
        </div>
        <div className="mt-5 grid gap-3 rounded-xl bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-medium">Questões por conteúdo<select value={quantity} onChange={(e)=>setQuantity(Number(e.target.value))} disabled={busy} className="mt-1 w-full rounded-lg border bg-background p-2.5"><option value={3}>3 questões</option><option value={5}>5 questões</option><option value={10}>10 questões</option><option value={15}>15 questões</option><option value={20}>20 questões</option><option value={30}>30 questões</option></select></label>
          <label className="text-sm font-medium">Dificuldade<select value={difficulty} onChange={(e)=>setDifficulty(e.target.value)} disabled={busy} className="mt-1 w-full rounded-lg border bg-background p-2.5"><option value="facil">Fácil · fundamentos</option><option value="medio">Média · consolidação</option><option value="dificil">Difícil · nível prova</option></select></label>
          <div className="flex flex-col justify-end"><p className="text-xs text-muted-foreground">Previsão do lote · limite controlado para manter a geração estável</p><p className="text-2xl font-extrabold tabular-nums">{estimated.toLocaleString("pt-BR")} questões</p></div>
        </div>
        {(busy || queue) && <div className="mt-4 rounded-xl border bg-background p-4" role="status"><div className="flex flex-wrap items-center justify-between gap-3 text-sm"><span className="font-semibold">{busy ? phase : "Fila pausada. Você pode retomá-la neste navegador."}</span><span className="tabular-nums">{queuedBatches}/{queue?.selected.length ?? selected.length} lotes · {queuedDone} questões salvas</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-300" style={{width:`${(queue?.selected.length ?? selected.length) ? queuedBatches/(queue?.selected.length ?? selected.length)*100 : 0}%`}}/></div><p className="mt-2 text-xs text-muted-foreground">A fila e os lotes concluídos ficam registrados neste navegador. As questões concluídas já estão salvas na sua conta.</p></div>}
        <div className="mt-4 flex flex-wrap gap-2"><Button onClick={()=>queue ? void runQueue(queue) : generate()} disabled={busy || (!queue && selected.length===0)}>{busy ? "Gerando questões…" : queue ? "Retomar fila salva" : `Gerar ${estimated.toLocaleString("pt-BR")} questões`}</Button>{busy && <Button variant="outline" onClick={()=>{pauseRequestedRef.current=true;toast.info("A fila será pausada assim que o lote atual terminar.");}}>Pausar após lote atual</Button>}{queue && !busy && <Button type="button" variant="outline" onClick={()=>{setQueue(null);window.localStorage.removeItem(queueKey);toast.info("Fila removida. As questões já geradas continuam no banco.");}}>Descartar fila</Button>}<Button type="button" variant="ghost" onClick={()=>setSelected([])} disabled={busy || selected.length===0}>Limpar seleção</Button></div>
      </section>}

      {mode === "builder" && current && <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="eyebrow text-muted-foreground">SEU TREINO PERSONALIZADO</p><h2 className="text-lg font-bold">Questão {index+1} de {list.length}</h2></div><Button variant="outline" onClick={()=>setMode("library")}>Ver banco completo</Button></div><QuestionCard key={current.id} q={current} onNext={()=>setIndex((i)=>i+1)}/></section>}
      {mode === "builder" && activeIds && !current && <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Você concluiu esta lista. Consulte o resultado no seu banco ou monte um novo treino.</p>}

      {mode === "official" && <section className="space-y-4"><div><h2 className="text-xl font-bold">Questões de provas oficiais</h2><p className="mt-1 text-sm text-muted-foreground">{exam.concurso==="pmerj" ? <>Fonte: {EXAM_SOURCE.label}. <a className="underline" href={EXAM_SOURCE.answerKeyUrl} target="_blank" rel="noreferrer">{EXAM_SOURCE.answerKey}</a>. Questões anuladas foram excluídas.</> : "Ainda não há provas oficiais da ESA cadastradas com gabarito verificado."}</p></div><div className="flex flex-wrap gap-2">{[{id:"all",name:"Todas"},...subjects].map((s)=><button key={s.id} onClick={()=>{setOfficialSubject(s.id);setIndex(0);}} className={cn("rounded-lg border px-3 py-2 text-sm",officialSubject===s.id?"border-primary bg-primary text-primary-foreground":"bg-card hover:bg-muted")}>{s.name}</button>)}<label className="ml-1 flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyUnseen} onChange={(e)=>{setOnlyUnseen(e.target.checked);setIndex(0);}}/>Só não resolvidas</label></div>{officialCurrent ? <><p className="text-sm text-muted-foreground">{index+1} de {officialList.length}</p><QuestionCard key={officialCurrent.id} q={officialCurrent} onNext={()=>setIndex((i)=>i+1)}/></> : <p className="rounded-xl border p-5 text-sm text-muted-foreground">Não há questões oficiais para este filtro.</p>}</section>}

      {mode === "library" && <section className="space-y-4"><div><h2 className="text-xl font-bold">Meu banco de exercícios</h2><p className="mt-1 text-sm text-muted-foreground">Questões inéditas geradas para sua conta. A classificação é manual: gerar ou conferir automaticamente não significa aprovação.</p><div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full border px-2 py-1">Pendentes: {qualityCounts.pending}</span><span className="rounded-full border px-2 py-1">Revisadas: {qualityCounts.reviewed}</span><span className="rounded-full border px-2 py-1">Aprovadas: {qualityCounts.approved}</span><span className="rounded-full border px-2 py-1">Sinalizadas: {qualityCounts.flagged}</span></div></div>{subjects.map((s)=>{const items=generated.filter((q)=>q.subject===s.id);if(!items.length)return null;return <div key={s.id} className="rounded-xl border p-4"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">{s.name}</h3><span className="text-xs text-muted-foreground">{items.length} questões</span></div><div className="mt-2 divide-y">{items.map((q)=> <div key={q.id} className="flex flex-wrap items-center gap-3 py-3"><button onClick={()=>{setActiveIds([q.id]);setIndex(0);setMode("builder");}} className="min-w-0 flex-1 text-left text-sm hover:text-primary"><span className="font-medium">{q.statement.slice(0,180)}{q.statement.length>180?"…":""}</span><span className="mt-1 block text-xs text-muted-foreground">{exam.topicName(q.topic)} · {q.difficulty==="dificil"?"Difícil":q.difficulty==="facil"?"Fácil":"Médio"} · Inédita</span></button><label className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">Qualidade<select aria-label={`Qualidade da questão: ${q.statement.slice(0,60)}`} value={q.qualityStatus} onChange={(e)=>void updateQuality(q.id,e.target.value as "pending"|"reviewed"|"approved"|"flagged")} className="max-w-36 rounded-md border bg-background px-2 py-1.5 text-xs text-foreground"><option value="pending">Pendente</option><option value="reviewed">Revisada</option><option value="approved">Aprovada</option><option value="flagged">Sinalizada</option></select></label></div>)}</div></div>})}{generated.length===0&&<p className="rounded-xl border p-5 text-sm text-muted-foreground">Seu banco ainda está vazio. Monte um treino para começar a criar seu acervo.</p>}</section>}
    </div>
  );
}
