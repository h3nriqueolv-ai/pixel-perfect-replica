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
const subjectIndex = new Map(SUBJECTS.map((s) => [s.id, s.name]));
const questionIndex = new Map(QUESTIONS.map((q) => [q.id, q]));
export const subjectName = (id: string) => subjectIndex.get(id) ?? id;
export const questionById = (id: string) => questionIndex.get(id);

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

/**
 * Official date of the next PMERJ Soldado exam. Keep null until it's published in the
 * official edital / Diário Oficial — never fill from rumors.
 */
export const NEXT_EXAM: { date: string | null; status: string; checkedAt: string; source?: string } = {
  date: null,
  status: "Concurso previsto (2.000 vagas), edital ainda não publicado e banca a definir.",
  checkedAt: "2026-11-03",
};

/** Default simulado pace: minutes per question. */
export const SIMULADO_MIN_PER_QUESTION = 3;

/** Weekly study summary for the plan page. `days` = 0(Sun)..6 the student planned to study. */
export function planSummary(
  sessions: { minutes: number; studied_on: string }[],
  goal: { daily_minutes: number; study_days: number[] },
  today = new Date(),
) {
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const start = new Date(today);
  start.setUTCDate(today.getUTCDate() - today.getUTCDay());
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const day = iso(d);
    const minutes = sessions.filter((s) => s.studied_on === day).reduce((a, s) => a + s.minutes, 0);
    const planned = goal.study_days.includes(i) ? goal.daily_minutes : 0;
    return { day, weekday: i, minutes, planned };
  });
  const todayIso = iso(today);
  const late = week.filter((w) => w.day < todayIso && w.planned > 0 && w.minutes < w.planned);
  const weekMinutes = week.reduce((a, w) => a + w.minutes, 0);
  const weekGoal = week.reduce((a, w) => a + w.planned, 0);
  const debt = late.reduce((a, w) => a + (w.planned - w.minutes), 0);
  return { week, weekMinutes, weekGoal, lateDays: late.length, debtMinutes: debt };
}

/** Net study minutes today / this week (Sun-start) / this month, from logged sessions. `today` is a YYYY-MM-DD local date. */
export function studyTotals(sessions: { minutes: number; studied_on: string }[], today: string) {
  const d = new Date(today + "T12:00:00Z");
  const ws = new Date(d); ws.setUTCDate(d.getUTCDate() - d.getUTCDay());
  const weekStart = ws.toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const sum = (f: (s: string) => boolean) => sessions.filter((s) => f(s.studied_on)).reduce((a, s) => a + s.minutes, 0);
  return { today: sum((s) => s === today), week: sum((s) => s >= weekStart && s <= today), month: sum((s) => s.startsWith(month) && s <= today) };
}

/** Consecutive days with activity ending today (or yesterday, if today has nothing yet). */
export function studyStreak(activeDays: Iterable<string>, today: string) {
  const set = new Set(activeDays);
  const d = new Date(today + "T12:00:00Z");
  if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}
