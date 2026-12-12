import { useExam } from "@/lib/exam-context";
import { useQueryClient } from "@tanstack/react-query";
import { consumeTextStream } from "@/lib/text-stream";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { EXAM_SOURCE, type Question } from "@/lib/content";
import { recordAttempt, toggleFavorite, useFavorites, useInvalidateStudy } from "@/lib/study";
import { useRegisterTutorQuestion } from "@/lib/tutor-context";

const ReactMarkdown = lazy(() => import("react-markdown"));

export function QuestionCard({ q, onNext, showComments = true }: { q: Question; onNext?: () => void; showComments?: boolean }) {
  const exam = useExam();
  const subjectName = exam.subjectName;
  const generated = q.id.startsWith("gen-");
  const [chosen, setChosen] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [loadingExp, setLoadingExp] = useState(false);
  const start = useRef(Date.now());
  const request = useRef<AbortController | null>(null);
  const completed = useRef(false);
  const favoriteBusy = useRef(false);
  const qc = useQueryClient();
  const favs = useFavorites();
  const invalidate = useInvalidateStudy();
  const isFav = favs.data?.has(q.id) ?? false;
  useRegisterTutorQuestion(q.id);

  useEffect(() => {
    request.current?.abort();
    request.current = null;
    completed.current = false;
    setLoadingExp(false);
    setChosen(null);
    setSubmitted(false);
    setSaving(false);
    setExplanation("");
    start.current = Date.now();
    return () => { request.current?.abort(); };
  }, [q.id]);

  async function submit() {
    if (!chosen || submitted || saving) return;
    setSaving(true);
    try {
      await recordAttempt(q.id, chosen, Date.now() - start.current, exam.scope);
      setSubmitted(true);
      invalidate();
    } catch (e) {
      toast.error((e as Error).message || "Não foi possível registrar sua resposta. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function explain() {
    if (request.current || completed.current) return;
    const cached = qc.getQueryData<string>(["explanation", q.id]);
    if (cached) { setExplanation(cached); completed.current = true; return; }
    const ctrl = new AbortController();
    request.current = ctrl;
    setLoadingExp(true);
    setExplanation("");
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch("/api/explain", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({ questionId: q.id, exam: exam.scope }),
      });
      if (!res.ok || !res.body) throw new Error((await res.text()) || "Falha ao gerar explicação");
      const text = await consumeTextStream(res.body, (value) => {
        if (request.current === ctrl) setExplanation(value);
      }, ctrl.signal);
      if (request.current === ctrl) {
        completed.current = true;
        qc.setQueryData(["explanation", q.id], text);
      }
    } catch (e) {
      if (!ctrl.signal.aborted) toast.error((e as Error).message);
    } finally {
      if (request.current === ctrl) { request.current = null; setLoadingExp(false); }
    }
  }

  async function fav() {
    if (favoriteBusy.current) return;
    favoriteBusy.current = true;
    try {
      await toggleFavorite(q.id, !isFav, exam.scope);
      invalidate(["favorites"]);
    } catch (e) {
      toast.error((e as Error).message);
    } finally { favoriteBusy.current = false; }
  }

  const correct = submitted && chosen === q.answer;

  return (
    <article className="anim-rise rounded-md border bg-card">
      <header className="flex flex-wrap items-center gap-2 border-b px-6 py-3 text-xs">
        <Badge>{generated ? "Inédito (não oficial)" : "Questão oficial"}</Badge>
        <span className="text-muted-foreground">{generated ? `${exam.name} · gerado por IA` : `${EXAM_SOURCE.banca} · ${EXAM_SOURCE.ano} · PMERJ · Soldado`} · Q{q.number}</span>
        <span className="text-muted-foreground">·</span>
        <span className="font-medium">{subjectName(q.subject)}</span>
        <span className="text-muted-foreground">— {exam.topicName(q.topic)}</span>
        <button onClick={fav} className={cn("ml-auto rounded px-2 py-1 font-medium", isFav ? "bg-accent text-accent-foreground" : "hover:bg-muted")}>
          {isFav ? "★ Favorita" : "☆ Favoritar"}
        </button>
      </header>
      <div className="px-6 py-6">
        <p className="font-reading whitespace-pre-line text-[1.05rem] leading-relaxed">{q.statement}</p>
        <ul className="mt-6 space-y-2">
          {Object.entries(q.options).map(([k, v]) => {
            const isAns = submitted && k === q.answer;
            const isWrongPick = submitted && k === chosen && k !== q.answer;
            return (
              <li key={k}>
                <button
                  disabled={submitted}
                  onClick={() => setChosen(k)}
                  className={cn(
                    "flex w-full gap-3 rounded border px-4 py-3 text-left transition-colors",
                    !submitted && chosen === k && "border-primary bg-secondary",
                    !submitted && "hover:bg-muted",
                    isAns && "anim-pop border-success bg-success/10",
                    isWrongPick && "anim-shake border-destructive bg-destructive/10",
                  )}
                >
                  <span className="font-display font-bold">{k}</span>
                  <span>{v}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!submitted ? (
            <Button onClick={submit} disabled={!chosen || saving}>{saving ? "Salvando resposta…" : "Responder"}</Button>
          ) : (
            <>
              <span className={cn("anim-rise font-display font-bold", correct ? "text-success" : "text-destructive")}>
                {correct ? "Você acertou." : `Você errou. Gabarito ${generated ? "da IA" : "oficial"}: ${q.answer}`}
              </span>
              {showComments && <Button variant="outline" onClick={explain} disabled={loadingExp}>
                {loadingExp ? "Professor explicando…" : explanation ? "Explicação abaixo" : "Ver resolução comentada"}
              </Button>}
              {onNext && <Button onClick={onNext}>Próxima questão</Button>}
            </>
          )}
        </div>
        {!correct && submitted && <p className="mt-2 text-xs text-muted-foreground">Questão adicionada ao caderno de erros — revisão em 24 horas.</p>}
        {explanation && (
          <section className="anim-rise mt-8 rounded border-l-4 border-accent bg-muted/50 p-5">
            <p className="eyebrow mb-3 text-muted-foreground">Resolução comentada · gerada por IA · {generated ? "inédito (não oficial)" : `gabarito oficial ${EXAM_SOURCE.banca}`}</p>
            <div className="prose-sm space-y-3 [&_h2]:mt-5 [&_h2]:text-base [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold">
              <Suspense fallback={<p className="text-sm text-muted-foreground">Formatando explicação…</p>}><ReactMarkdown>{explanation}</ReactMarkdown></Suspense>
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
