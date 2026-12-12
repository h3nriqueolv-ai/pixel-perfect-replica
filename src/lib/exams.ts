import esaSyllabus from "@/data/esa/edital-2027.json";
import { SUBJECTS, QUESTIONS, EDITAL_SOURCE, NEXT_EXAM, type Subject } from "./content";

export type Contest = "pmerj" | "esa";
export type Area = "geral" | "musica" | "saude";
export type ExamScope = "pmerj" | "esa-geral" | "esa-musica" | "esa-saude";
export type ExamSearch = { concurso: Contest; area: Area };
export const AREA_NAMES = { geral: "Geral · Combatente/Logística", musica: "Música", saude: "Saúde" };
export function parseExamSearch(raw: Record<string, unknown>): ExamSearch {
  return { concurso: raw["concurso"] === "esa" ? "esa" : "pmerj", area: raw["area"] === "musica" || raw["area"] === "saude" ? raw["area"] : "geral" };
}
export function examScope(search: ExamSearch): ExamScope {
  return search.concurso === "pmerj" ? "pmerj" : `esa-${search.area}`;
}
export function searchForScope(scope: ExamScope): ExamSearch {
  return { concurso: scope === "pmerj" ? "pmerj" : "esa", area: scope === "esa-musica" ? "musica" : scope === "esa-saude" ? "saude" : "geral" };
}
type EsaSubject = Subject & { areas: string[]; notes: string[] };
const esa = esaSyllabus as EsaSubject[];
const esaByArea = Object.fromEntries((["geral", "musica", "saude"] as const).map((area) => [area, esa.filter((s) => s.areas.includes(area)).map((s) => ({ ...s, topics: s.topics.map((t) => ({ ...t, id: `esa-${area}:${t.id}`, subtopics: t.subtopics.map((st) => ({ ...st, id: `esa-${area}:${st.id}` })) })) }))])) as Record<Area, EsaSubject[]>;
export const ESA_SOURCE = { title: "Edital nº 1/SCA, de 26/03/2026 · matrícula em 2027", url: "https://in.gov.br/web/dou/-/edital-n-1/sca-de-26-de-marco-de-2026-695927260", revisionUrl: "https://in.gov.br/web/dou/-/edital-n-2/sca-702972877" };
function buildContent(scope: ExamScope) {
  const search = searchForScope(scope);
  const subjects = scope === "pmerj" ? SUBJECTS : esaByArea[search.area];
  const subjectNames = new Map(subjects.map((subject) => [subject.id, subject.name]));
  const topicNames = new Map<string, string>();
  for (const subject of subjects) {
    for (const topic of subject.topics) {
      if (!topicNames.has(topic.id)) topicNames.set(topic.id, topic.title);
      for (const subtopic of topic.subtopics) {
        if (!topicNames.has(subtopic.id)) topicNames.set(subtopic.id, subtopic.title);
      }
    }
  }

  return {
    scope, ...search, name: scope === "pmerj" ? "PMERJ" : "ESA", subjects,
    questions: scope === "pmerj" ? QUESTIONS : [],
    source: scope === "pmerj" ? EDITAL_SOURCE : ESA_SOURCE,
    nextExam: scope === "pmerj" ? NEXT_EXAM : { date: null, status: "Edição de admissão para matrícula em 2027. Consulte o calendário do edital; não é anúncio de um novo concurso.", checkedAt: "2026-05-04" },
    subjectName: (id: string) => subjectNames.get(id) ?? id,
    topicName: (id: string) => topicNames.get(id) ?? id,
  };
}

const contentCache = new Map<ExamScope, ReturnType<typeof buildContent>>();

export function contentFor(scope: ExamScope) {
  const cached = contentCache.get(scope);
  if (cached) return cached;
  const content = buildContent(scope);
  contentCache.set(scope, content);
  return content;
}
export function rememberExam(search: ExamSearch) {
  try { localStorage.setItem("prontidao:last-exam", JSON.stringify(search)); } catch { /* Storage can be unavailable. */ }
}
export function rememberedExam(): ExamSearch | null {
  try { const raw: unknown = JSON.parse(localStorage.getItem("prontidao:last-exam") ?? "null"); return raw && typeof raw === "object" ? parseExamSearch(raw as Record<string, unknown>) : null; } catch { return null; }
}