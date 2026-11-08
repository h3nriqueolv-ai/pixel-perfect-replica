import { progressOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { SUBJECTS, EDITAL_SOURCE, QUESTIONS } from "@/lib/content";
import { setTopicStatus, useProgress, useStudyUserId, type TopicStatus } from "@/lib/study";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/edital")({
  head: () => ({ meta: [{ title: "Edital verticalizado — Prontidão PMERJ" }, { name: "description", content: "Conteúdo programático oficial com controle de progresso." }, { property: "og:title", content: "Edital verticalizado — Prontidão PMERJ" }, { property: "og:description", content: "Conteúdo programático oficial com controle de progresso." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(progressOptions(context.user.id))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

const STATUSES: { v: TopicStatus; l: string; cls: string }[] = [
  { v: "pendente", l: "Pendente", cls: "bg-muted text-muted-foreground" },
  { v: "revisao", l: "Em revisão", cls: "bg-warning text-warning-foreground" },
  { v: "concluido", l: "Concluído", cls: "bg-success text-success-foreground" },
];

function Page() {
  const progress = useProgress();
  const qc = useQueryClient();
  const [open, setOpen] = useState<string | null>(SUBJECTS[0]?.id ?? null);
  const p = progress.data;
  const userId = useStudyUserId();

  async function set(id: string, s: TopicStatus) {
    qc.setQueryData(progressOptions(userId).queryKey, (old) => ({ ...old, [id]: s }));
    try { await setTopicStatus(id, s); } catch (e) { toast.error((e as Error).message); qc.invalidateQueries({ queryKey: progressOptions(userId).queryKey }); }
  }

  return (
    <div>
      <p className="eyebrow text-muted-foreground">Conteúdo programático</p>
      <h1 className="mt-1 text-3xl font-extrabold">Edital verticalizado</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Fonte: <a className="underline" href={EDITAL_SOURCE.url} target="_blank" rel="noreferrer">{EDITAL_SOURCE.title}</a>. Confira sempre retificações e o próximo edital publicado.
      </p>
      <div className="mt-8 space-y-3">
        {SUBJECTS.map((s) => {
          const done = s.topics.filter((t) => p[t.id] === "concluido").length;
          const nq = QUESTIONS.filter((q) => q.subject === s.id).length;
          return (
            <section key={s.id} className="rounded-md border bg-card">
              <button onClick={() => setOpen(open === s.id ? null : s.id)} className="flex w-full items-center gap-4 px-5 py-4 text-left">
                <div className="flex-1">
                  <h2 className="font-bold">{s.name}</h2>
                  <p className="text-xs text-muted-foreground">{done}/{s.topics.length} tópicos concluídos · {nq} questões oficiais</p>
                </div>
                <Progress value={(done / s.topics.length) * 100} className="w-40" />
                <span className="text-muted-foreground">{open === s.id ? "−" : "+"}</span>
              </button>
              {open === s.id && (
                <ol className="divide-y border-t">
                  {s.topics.map((t) => (
                    <li key={t.id} className="px-5 py-3">
                      <div className="flex flex-wrap items-start gap-3">
                        <span className="font-display w-8 font-bold text-muted-foreground">{t.code}</span>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">{t.title}</p>
                          {t.subtopics.length > 0 && (
                            <ul className="mt-1 space-y-0.5 text-sm text-muted-foreground">
                              {t.subtopics.map((st) => <li key={st.id}><span className="mr-2 tabular-nums">{st.code}</span>{st.title}</li>)}
                            </ul>
                          )}
                        </div>
                        <div className="flex gap-1">
                          {STATUSES.map((x) => (
                            <button key={x.v} onClick={() => set(t.id, x.v)}
                              className={cn("rounded px-2 py-1 text-xs", (p[t.id] ?? "pendente") === x.v ? x.cls + " font-semibold" : "border hover:bg-muted")}>
                              {x.l}
                            </button>
                          ))}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
