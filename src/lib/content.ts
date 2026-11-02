import editalJson from "@/data/edital.json";
import questionsJson from "@/data/questions-fgv-2024.json";

export type Subtopic = { id: string; code: string; title: string };
export type Topic = { id: string; code: string; title: string; subtopics: Subtopic[] };
export type Subject = { id: string; name: string; topics: Topic[] };

export type Question = {
  id: string;
  number: number;
  subject: string;
  bankDiscipline: string;
  topic: string;
  statement: string;
  options: Record<string, string>;
  answer: string | null;
  annulled: boolean;
};

export const EDITAL_SOURCE = {
  title: "Edital de Abertura nº 001/2023 – SEPM (CFSd/SEPM-2023), Anexo de Conteúdo Programático",
  url: "https://dhg1h5j42swfq.cloudfront.net/2023/06/07153322/79a1ad31acc34600b3c5e3f91d02f77f.pdf",
};

export const EXAM_SOURCE = {
  label: "FGV · 2024 · PMERJ · Soldado Policial Militar — prova objetiva de 07/04/2024 (Tipo 1)",
  answerKey: "Gabarito definitivo FGV (Tipo 1)",
  answerKeyUrl: "https://conhecimento.fgv.br/sites/default/files/concursos/pmerj-gabarito-definitivo.pdf",
  examPage: "https://conhecimento.fgv.br/concursos/pmerj24",
  banca: "FGV",
  ano: 2024,
};

export const SUBJECTS = editalJson as Subject[];
export const QUESTIONS = (questionsJson as Question[]).filter((q) => !q.annulled && q.answer);
export const subjectName = (id: string) => SUBJECTS.find((s) => s.id === id)?.name ?? id;
export const questionById = (id: string) => QUESTIONS.find((q) => q.id === id);

export const ALL_TOPIC_IDS = SUBJECTS.flatMap((s) => s.topics.map((t) => t.id));

/** Spaced review intervals after an error: 24h, 7 days, 30 days. */
export const REVIEW_INTERVALS_DAYS = [1, 7, 30];

/** Next review state. Wrong answer restarts at 24h; a correct review advances; after 30d it's done (null). */
export function nextReview(stage: number, correct: boolean, now = new Date()) {
  if (!correct) return { stage: 0, dueAt: addDays(now, REVIEW_INTERVALS_DAYS[0]!) };
  const next = stage + 1;
  if (next >= REVIEW_INTERVALS_DAYS.length) return null;
  return { stage: next, dueAt: addDays(now, REVIEW_INTERVALS_DAYS[next]!) };
}

function addDays(d: Date, days: number) {
  return new Date(d.getTime() + days * 86400000);
}
