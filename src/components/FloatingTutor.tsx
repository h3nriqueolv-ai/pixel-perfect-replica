import { useExam } from "@/lib/exam-context";
import { consumeTextStream } from "@/lib/text-stream";
import { useStudyUserId } from "@/lib/study";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { generatedOptions } from "@/lib/generated-queries";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTutorQuestion } from "@/lib/tutor-context";
import { cn } from "@/lib/utils";

const ReactMarkdown = lazy(() => import("react-markdown"));

type Msg = { role: "user" | "assistant"; content: string };

// Conversation memory per question, kept while the student is in the session.
const threads = new Map<string, Msg[]>();

const QUICK = ["Me explique o conteúdo do zero", "Como começo a resolver?", "Me dá uma dica", "Qual é a resposta?"];

export function FloatingTutor() {
  const exam = useExam();
  const qid = useTutorQuestion();
  const userId = useStudyUserId();
  const generated = useQuery({ ...generatedOptions(userId, exam.scope), enabled: Boolean(qid?.startsWith("gen-")) }).data;
  const q = useMemo(() => exam.questions.find((question) => question.id === qid) ?? generated?.find((question) => question.id === qid), [exam.questions, generated, qid]);
  const threadKey = qid ? `${userId}:${exam.scope}:${qid}` : null;
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    abort.current?.abort();
    abort.current = null;
    setBusy(false);
    setMsgs(threadKey ? threads.get(threadKey) ?? [] : []);
    setErr(null);
    if (!threadKey || !qid) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session?.access_token) return;
        const params = new URLSearchParams({ questionId: qid, exam: exam.scope });
        const response = await fetch(`/api/tutor?${params.toString()}`, {
          signal: controller.signal,
          headers: { authorization: `Bearer ${data.session.access_token}` },
        });
        if (!response.ok) return;
        const saved = await response.json() as Msg[];
        if (!controller.signal.aborted && Array.isArray(saved)) {
          threads.set(threadKey, saved);
          setMsgs(saved);
        }
      } catch { /* A conversa em memória continua disponível se a rede falhar. */ }
    })();
    return () => controller.abort();
  }, [threadKey, qid, exam.scope]);
  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: "end" });
  }, [msgs, open]);
  useEffect(() => () => { abort.current?.abort(); abort.current = null; }, []);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") threads.clear();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!qid) return null;

  async function send(text: string) {
    const message = text.trim();
    if (!message || abort.current || !qid || !threadKey) return;
    setInput("");
    setErr(null);
    setBusy(true);
    const history: Msg[] = [...msgs, { role: "user", content: message }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch("/api/tutor", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({ questionId: qid, exam: exam.scope, message }),
      });
      if (!res.ok || !res.body) throw new Error((await res.text()) || "Falha");
      const acc = await consumeTextStream(res.body, (content) => {
        if (abort.current === ctrl) setMsgs([...history, { role: "assistant", content }]);
      }, ctrl.signal);
      if (abort.current !== ctrl) return;
      const final = [...history, { role: "assistant" as const, content: acc }];
      setMsgs(final);
      threads.set(threadKey, final);
    } catch (e) {
      if (ctrl.signal.aborted || abort.current !== ctrl) return;
      setErr("O professor não conseguiu responder agora. Tente de novo.");
      setMsgs(history.slice(0, -1));
      setInput(message);
    } finally {
      if (abort.current === ctrl) { abort.current = null; setBusy(false); }
    }
  }

  async function reset() {
    if (!qid || !threadKey || busy) return;
    const { data } = await supabase.auth.getSession();
    const params = new URLSearchParams({ questionId: qid, exam: exam.scope });
    const response = await fetch(`/api/tutor?${params.toString()}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${data.session?.access_token}` },
    });
    if (!response.ok) { setErr("Não foi possível limpar o histórico salvo."); return; }
    threads.delete(threadKey);
    setMsgs([]);
    setErr(null);
  }

  return (
    <>
      {open && (
        <section
          aria-label="Professor IA"
          className="anim-rise fixed inset-x-2 bottom-20 z-40 flex max-h-[70vh] flex-col rounded-md border bg-card shadow-xl sm:inset-x-auto sm:right-5 sm:w-[380px]"
        >
          <header className="flex items-center gap-2 border-b bg-sidebar px-3 py-2 text-sidebar-foreground">
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold">Professor IA</p>
              <p className="truncate text-[11px] opacity-75">Q{q?.number} · {q ? exam.topicName(q.topic) : ""}</p>
            </div>
            {msgs.length > 0 && <button onClick={reset} className="rounded px-2 py-1 text-xs hover:bg-sidebar-accent">Recomeçar</button>}
            <button onClick={() => setOpen(false)} aria-label="Minimizar" className="rounded px-2 py-1 text-sm hover:bg-sidebar-accent">—</button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
            {msgs.length === 0 && (
              <div className="space-y-2">
                <p className="text-muted-foreground">Estou vendo esta questão com você. Eu ensino o caminho — a resposta só se você pedir.</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border px-3 py-1 text-xs hover:bg-muted">{s}</button>)}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-md bg-primary px-3 py-2 text-primary-foreground" : "space-y-2 [&_li]:ml-4 [&_li]:list-disc [&_ol>li]:list-decimal [&_strong]:font-semibold"}>
                {m.role === "user" ? <p className="whitespace-pre-wrap">{m.content}</p> : m.content ? <Suspense fallback={<span className="text-muted-foreground">Formatando resposta…</span>}><ReactMarkdown>{m.content}</ReactMarkdown></Suspense> : <span className="text-muted-foreground">Pensando…</span>}
              </div>
            ))}
            {err && <p className="text-xs text-destructive">{err}</p>}
            <div ref={end} />
          </div>
          <form className="flex gap-2 border-t p-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <Textarea value={input} onChange={(e) => setInput(e.target.value)} rows={1} placeholder="Pergunte sobre esta questão…" className="min-h-9 resize-none text-sm"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} />
            <Button type="submit" size="sm" disabled={busy || !input.trim()}>Enviar</Button>
          </form>
          <p className="px-3 pb-2 text-[10px] text-muted-foreground">Gerado por IA. Exercícios criados aqui são inéditos (não oficiais).</p>
        </section>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Minimizar professor" : "Abrir professor IA"}
        className={cn("fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-sidebar font-display text-sm font-extrabold text-sidebar-primary shadow-lg hover:scale-105", busy && "animate-pulse")}
      >
        {open ? "×" : "Prof"}
      </button>
    </>
  );
}
