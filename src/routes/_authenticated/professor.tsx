import { useExam } from "@/lib/exam-context";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useStudyUserId } from "@/lib/study";
import { consumeTextStream } from "@/lib/text-stream";
import { chatOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/professor")({
  head: () => ({ meta: [{ title: "Professor IA — Prontidão ESA e PMERJ" }, { name: "description", content: "Tire dúvidas de qualquer matéria do edital com o professor IA." }, { property: "og:title", content: "Professor IA — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Tire dúvidas de qualquer matéria do edital com o professor IA." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(chatOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

type Msg = { role: "user" | "assistant"; content: string };

function Page() {
  const exam = useExam();
  const userId = useStudyUserId();
  const qc = useQueryClient();
  const initial = useSuspenseQuery(chatOptions(userId, exam.scope)).data;
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const generation = useRef(0);
  const mounted = useRef(true);
  const sending = useRef(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => end.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }));
    return () => cancelAnimationFrame(frame);
  }, [msgs]);

  async function send(prompt?: string) {
    const message = (prompt ?? input).trim();
    if (!message || sending.current) return;
    sending.current = true;
    const run = ++generation.current;
    const active = () => mounted.current && generation.current === run;
    setInput("");
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({ message, exam: exam.scope }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text());
      await consumeTextStream(res.body, (content) => {
        if (active()) setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content }]);
      });
      await qc.invalidateQueries({ queryKey: chatOptions(userId, exam.scope).queryKey });
    } catch (e) {
      if (active()) {
        toast.error("Não foi possível falar com o professor agora.");
        setMsgs((m) => m.slice(0, -1));
      }
    } finally {
      sending.current = false;
      if (active()) setBusy(false);
    }
  }

  async function clear() {
    const { error } = await supabase.from("chat_messages").delete().eq("user_id", userId).eq("exam", exam.scope);
    if (error) { toast.error("Não foi possível limpar a conversa."); return; }
    ++generation.current;
    setMsgs([]);
    qc.setQueryData(chatOptions(userId, exam.scope).queryKey, []);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow text-muted-foreground">Tire dúvidas</p>
          <h1 className="mt-1 text-3xl font-extrabold">Professor IA</h1>
        </div>
        {msgs.length > 0 && <Button variant="ghost" size="sm" onClick={clear}>Limpar conversa</Button>}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Respostas geradas por IA. Exercícios criados aqui são marcados como inéditos (não oficiais).</p>

      <div className="mt-6 space-y-4">
        {msgs.length === 0 && (
          <div className="rounded-md border bg-card p-5">
            <p className="text-sm text-muted-foreground">Escolha por onde começar. O professor usa o edital e seu histórico recente de acertos para orientar as explicações.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Explique um assunto do edital desde o zero.", "Faça perguntas para descobrir o que eu ainda não entendi.", "Crie um exercício inédito (não oficial) e espere minha resposta.", "Monte um plano rápido para melhorar minhas matérias mais fracas."].map((prompt) => <Button key={prompt} type="button" variant="outline" size="sm" onClick={() => void send(prompt)} disabled={busy}>{prompt}</Button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-md bg-primary p-3 text-primary-foreground" : "rounded-md border bg-card p-4"}>
            {m.role === "user" ? <p className="whitespace-pre-wrap">{m.content}</p> : (
              <div className="prose prose-sm max-w-none font-reading">{m.content ? <ReactMarkdown>{m.content}</ReactMarkdown> : <span className="text-muted-foreground">Pensando…</span>}</div>
            )}
          </div>
        ))}
        <div ref={end} />
      </div>

      <div className="sticky bottom-0 mt-6 flex gap-2 bg-background py-3">
        <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pergunte qualquer coisa do edital…" rows={2}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <Button onClick={send} disabled={busy || !input.trim()}>Enviar</Button>
      </div>
    </div>
  );
}
