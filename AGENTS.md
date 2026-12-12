<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Official exam content (edital tree, questions + gabarito) lives as static JSON in src/data, imported via src/lib/content.ts — keeps provenance auditable and versioned.
- Per-user study state (progress, attempts, favorites, review schedule) lives in Cloud tables with owner-only RLS; client writes via src/lib/study.ts.
- AI explanations stream from src/routes/api/explain.ts (bearer-verified) and are cached per question in question_explanations — one generation shared by all users.
- Study route loaders prime shared user-scoped Query options and views subscribe with suspense; this deduplicates navigation reads and prevents cross-account cache reuse.
- Client navigation guards read the managed session locally; authorization remains enforced by owner-only RLS and bearer-verified AI handlers, avoiding a remote identity lookup on every page change.
- Text streams use the shared decoder with batched UI updates and final flushing; cancellable question streams fence stale requests to prevent cross-question content contamination.
- Store future ESA syllabus editions as separate versioned data with explicit formation-area applicability; review extracted text against the source before activation and preserve topic identifiers across revisions to retain progress.
- Scope every study query, write and cache key by user and exam environment (including ESA formation area); existing unscoped records default to PMERJ to preserve compatibility.
- Keep generated questions and attempts owner-scoped and separate from official question statistics; generation and answer validation run server-side so private exercises never enter the shared official explanation cache.
- Preserve PMERJ goals in the legacy table and store other exam goals by user and environment in exam_study_goals to avoid changing the legacy primary key.
