import { useEffect, useSyncExternalStore } from "react";

/** Id of the question currently on screen, so the floating tutor knows what the student is solving. */
let current: string | null = null;
const subs = new Set<() => void>();
const set = (v: string | null) => { current = v; subs.forEach((f) => f()); };

export function useRegisterTutorQuestion(id: string) {
  useEffect(() => {
    set(id);
    return () => { if (current === id) set(null); };
  }, [id]);
}

export function useTutorQuestion() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => current, () => null);
}
