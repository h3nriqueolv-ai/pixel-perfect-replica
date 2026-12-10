import { useExam } from "@/lib/exam-context";
import { attemptsOptions, favoritesOptions } from "@/lib/study-queries";
import { StudyRouteError, StudyRouteNotFound } from "@/components/StudyRouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { EXAM_SOURCE } from "@/lib/content";
import { QuestionCard } from "@/components/QuestionCard";
import { useAttempts } from "@/lib/study";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/questoes")({
  head: () => ({ meta: [{ title: "Banco de questões — Prontidão ESA e PMERJ" }, { name: "description", content: "Questões reais da PMERJ com gabarito oficial." }, { property: "og:title", content: "Banco de questões — Prontidão ESA e PMERJ" }, { property: "og:description", content: "Questões reais da PMERJ com gabarito oficial." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(attemptsOptions(context.user.id, context.exam)), context.queryClient.ensureQueryData(favoritesOptions(context.user.id, context.exam))]);
  },
  errorComponent: StudyRouteError,
  notFoundComponent: StudyRouteNotFound,
  component: Page,
});

function Page() {
  const exam = useExam();
  const { subjects: SUBJECTS, questions: QUESTIONS, nextExam: NEXT_EXAM, source: EDITAL_SOURCE, subjectName } = exam;
  const [subject, setSubject] = useState<string>("all");
  const [onlyUnseen, setOnlyUnseen] = useState(false);
  const [idx, setIdx] = useState(0);
  const attempts = useAttempts();
  const seen = useMemo(() => new Set(attempts.data?.map((a) => a.question_id)), [attempts.data]);

  const list = QUESTIONS.filter((q) => (subject === "all" || q.subject === subject) && (!onlyUnseen || !seen.has(q.id)));
  const q = list[idx % Math.max(list.length, 1)];

  return (
    <div>
      <p className="eyebrow text-muted-foreground">Banco de questões reais</p>
      <h1 className="mt-1 text-3xl font-extrabold">Questões</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {exam.concurso === "pmerj" ? <>Fonte: {EXAM_SOURCE.label}. Gabarito: <a className="underline" href={EXAM_SOURCE.answerKeyUrl} target="_blank" rel="noreferrer">{EXAM_SOURCE.answerKey}</a>. Questões anuladas (35 e 40) foram excluídas.</> : "Ainda não há provas oficiais da ESA cadastradas com gabarito verificado. Exercícios da IA ficam separados no Gerador."}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {[{ id: "all", name: "Todas" }, ...SUBJECTS].map((s) => {
          const n = s.id === "all" ? QUESTIONS.length : QUESTIONS.filter((x) => x.subject === s.id).length;
          return (
            <button key={s.id} onClick={() => { setSubject(s.id); setIdx(0); }}
              className={cn("rounded border px-3 py-1.5 text-sm", subject === s.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
              {s.name} <span className="opacity-60">({n})</span>
            </button>
          );
        })}
        <label className="ml-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyUnseen} onChange={(e) => { setOnlyUnseen(e.target.checked); setIdx(0); }} /> Só não resolvidas
        </label>
      </div>
      <div className="mt-6">
        {q ? (
          <>
            <p className="mb-2 text-sm text-muted-foreground">{(idx % list.length) + 1} de {list.length}</p>
            <QuestionCard q={q} onNext={() => setIdx((i) => i + 1)} />
          </>
        ) : (
          <p className="rounded border bg-card p-6 text-muted-foreground">Nenhuma questão oficial cadastrada para este filtro ainda.</p>
        )}
      </div>
    </div>
  );
}
