DROP POLICY IF EXISTS "read explanations" ON public.question_explanations;
REVOKE ALL ON public.question_explanations FROM anon, authenticated;
GRANT ALL ON public.question_explanations TO service_role;