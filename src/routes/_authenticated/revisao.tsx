import { generatedOptions, generatedAttemptsOptions } from "@/lib/generated-queries";
import { useExam } from "@/lib/exam-context";
import { attemptsOptions, favoritesOptions, reviewsOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { REVIEW_INTERVALS_DAYS } from "@/lib/content";
import { QuestionCard } from "@/components/QuestionCard";
import { useAttempts, useFavorites, useReviews, useStudyUserId } from "@/lib/study";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/revisao")({
  head: () => ({ meta: [{ title: "Revisão — Prontidão ESA e PMERJ" }, { name: "description", content: "Revisão espaçada, caderno de erros e favoritas." }, { property: "og:title", content: "Revisão — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Revisão espaçada, caderno de erros e favoritas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(attemptsOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(favoritesOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(reviewsOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

const STAGE = ["24 horas", "7 dias", "30 dias"];

function Page() {
  const exam = useExam();
  const userId = useStudyUserId();
  const [source, setSource] = useState(exam.concurso === "esa" ? "generated" : "official");
  const generatedQuery = useQuery({ ...generatedOptions(userId, exam.scope), enabled: source === "generated" });
  const generatedAttemptsQuery = useQuery({ ...generatedAttemptsOptions(userId, exam.scope), enabled: source === "generated" });
  const questionById = useMemo(() => {
    const index = new Map<string, (typeof exam.questions)[number]>();
    for (const question of exam.questions) index.set(question.id, question);
    for (const question of generatedQuery.data ?? []) index.set(question.id, question);
    return (id: string) => index.get(id);
  }, [exam, generatedQuery.data]);
  const [tab, setTab] = useState<"due" | "errors" | "favs">("due");
  const [open, setOpen] = useState<string | null>(null);
  const reviews = useReviews();
  const attempts = useAttempts();
  const favs = useFavorites();
  const now = Date.now();

  const sourceReviews = (reviews.data ?? []).filter((r) => r.question_id.startsWith("gen-") === (source === "generated"));
  const due = sourceReviews.filter((r) => new Date(r.due_at).getTime() <= now);
  const generatedAttempts = generatedAttemptsQuery.data ?? [];
  const errors = [...new Set((source === "generated" ? generatedAttempts : (attempts.data ?? [])).filter((a) => !a.correct).map((a) => a.question_id))];
  const favoriteIds = [...(favs.data ?? [])].filter((id) => id.startsWith("gen-") === (source === "generated"));
  const ids = tab === "due" ? due.map((r) => r.question_id) : tab === "errors" ? errors : favoriteIds;
  const isLoading = source === "generated" && (tab === "errors" ? generatedAttemptsQuery.isPending : generatedQuery.isPending);

  return (
    <div>
      <p className="eyebrow text-muted-foreground">Sistema de revisão</p>
      <h1 className="mt-1 text-3xl font-extrabold">Revisão</h1>
      <p className="mt-2 text-sm text-muted-foreground">Cada erro entra no ciclo: revisão em {REVIEW_INTERVALS_DAYS.join(", ")} dias. Errou na revisão, o ciclo reinicia.</p>
      <label className="mt-4 block text-sm">Origem<select aria-label="Origem das questões" value={source} onChange={(e) => { setSource(e.target.value); setOpen(null); }} className="ml-2 rounded border bg-background p-2"><option value="official">Questões oficiais</option><option value="generated">Inédito (não oficial)</option></select></label>
      <div className="mt-6 flex flex-wrap gap-2">
        {([["due", `Para hoje (${due.length})`], ["errors", `Caderno de erros (${errors.length})`], ["favs", `Favoritas (${favoriteIds.length})`]] as const).map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); setOpen(null); }} className={cn("rounded border px-3 py-1.5 text-sm", tab === k ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>{l}</button>
        ))}
      </div>
      {tab === "due" && sourceReviews.length > due.length && (
        <p className="mt-4 text-sm text-muted-foreground">
          Próximas: {sourceReviews.filter((r) => new Date(r.due_at).getTime() > now).slice(0, 5).map((r) => `Q${questionById(r.question_id)?.number} em ${new Date(r.due_at).toLocaleDateString("pt-BR")} (${STAGE[r.stage]})`).join(" · ")}
        </p>
      )}
      <div className="mt-6 space-y-3">
        {isLoading && <p className="rounded border bg-card p-6 text-muted-foreground">Carregando questões...</p>}
        {!isLoading && ids.length === 0 && <p className="rounded border bg-card p-6 text-muted-foreground">Nada aqui por enquanto.</p>}
        {ids.map((id) => {
          const q = questionById(id);
          if (!q) return null;
          return open === id ? (
            <QuestionCard key={id} q={q} />
          ) : (
            <button key={id} onClick={() => setOpen(id)} className="block w-full rounded border bg-card px-5 py-3 text-left hover:bg-muted">
              <span className="font-display font-bold">Q{q.number}</span> <span className="text-sm text-muted-foreground">· {q.topic} —</span> <span className="text-sm">{q.statement.slice(0, 110)}…</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
