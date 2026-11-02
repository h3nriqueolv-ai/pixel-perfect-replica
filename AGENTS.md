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
