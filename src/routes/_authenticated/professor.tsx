import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/professor")({
  head: () => ({ meta: [{ title: "Professor IA — Prontidão PMERJ" }, { name: "description", content: "Tire dúvidas de qualquer matéria do edital com o professor IA." }] }),
  component: Page,
});

type Msg = { role: "user" | "assistant"; content: string };

function Page() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from("chat_messages").select("role,content").order("created_at").limit(200).then(({ data }) => setMsgs((data ?? []) as Msg[]));
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  async function send() {
    const message = input.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({ message }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]);
      }
    } catch (e) {
      toast.error("Não foi possível falar com o professor agora.");
      setMsgs((m) => m.slice(0, -1));
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from("chat_messages").delete().eq("user_id", data.user.id);
    setMsgs([]);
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
          <div className="rounded-md border bg-card p-5 text-sm text-muted-foreground">
            Exemplos: “Explique crase com exemplos”, “Qual a diferença entre crime e contravenção?”, “Me ensine regra de três composta passo a passo”.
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
