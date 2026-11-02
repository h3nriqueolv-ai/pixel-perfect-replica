-- Store authoritative answer keys in a table that clients cannot read or modify.
-- The RPC verifies answers server-side and records attempts/reviews atomically.
CREATE TABLE public.question_answer_keys (
  question_id text PRIMARY KEY,
  subject text NOT NULL,
  correct_option text NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D', 'E'))
);
--> statement-breakpoint
INSERT INTO public.question_answer_keys (question_id, subject, correct_option) VALUES
  ('fgv-pmerj-2024-t1-q01', 'pt', 'A'),
  ('fgv-pmerj-2024-t1-q02', 'pt', 'D'),
  ('fgv-pmerj-2024-t1-q03', 'pt', 'D'),
  ('fgv-pmerj-2024-t1-q04', 'pt', 'C'),
  ('fgv-pmerj-2024-t1-q05', 'pt', 'E'),
  ('fgv-pmerj-2024-t1-q06', 'pt', 'C'),
  ('fgv-pmerj-2024-t1-q07', 'pt', 'D'),
  ('fgv-pmerj-2024-t1-q08', 'pt', 'A'),
  ('fgv-pmerj-2024-t1-q09', 'pt', 'A'),
  ('fgv-pmerj-2024-t1-q10', 'pt', 'E'),
  ('fgv-pmerj-2024-t1-q11', 'mat', 'C'),
  ('fgv-pmerj-2024-t1-q12', 'mat', 'D'),
  ('fgv-pmerj-2024-t1-q13', 'mat', 'E'),
  ('fgv-pmerj-2024-t1-q14', 'mat', 'D'),
  ('fgv-pmerj-2024-t1-q15', 'mat', 'B'),
  ('fgv-pmerj-2024-t1-q16', 'mat', 'B'),
  ('fgv-pmerj-2024-t1-q17', 'mat', 'A'),
  ('fgv-pmerj-2024-t1-q18', 'mat', 'C'),
  ('fgv-pmerj-2024-t1-q19', 'mat', 'D'),
  ('fgv-pmerj-2024-t1-q20', 'mat', 'E'),
  ('fgv-pmerj-2024-t1-q21', 'dh', 'B'),
  ('fgv-pmerj-2024-t1-q22', 'dh', 'C'),
  ('fgv-pmerj-2024-t1-q23', 'dh', 'E'),
  ('fgv-pmerj-2024-t1-q24', 'dh', 'B'),
  ('fgv-pmerj-2024-t1-q25', 'dh', 'E'),
  ('fgv-pmerj-2024-t1-q26', 'dh', 'A'),
  ('fgv-pmerj-2024-t1-q27', 'dh', 'E'),
  ('fgv-pmerj-2024-t1-q28', 'dh', 'A'),
  ('fgv-pmerj-2024-t1-q29', 'dh', 'C'),
  ('fgv-pmerj-2024-t1-q30', 'dh', 'A'),
  ('fgv-pmerj-2024-t1-q31', 'adm', 'B'),
  ('fgv-pmerj-2024-t1-q32', 'adm', 'C'),
  ('fgv-pmerj-2024-t1-q33', 'adm', 'B'),
  ('fgv-pmerj-2024-t1-q34', 'adm', 'B'),
  ('fgv-pmerj-2024-t1-q36', 'adm', 'E'),
  ('fgv-pmerj-2024-t1-q37', 'adm', 'D'),
  ('fgv-pmerj-2024-t1-q38', 'adm', 'B'),
  ('fgv-pmerj-2024-t1-q39', 'leg', 'C'),
  ('fgv-pmerj-2024-t1-q41', 'penal', 'A'),
  ('fgv-pmerj-2024-t1-q42', 'penal', 'E'),
  ('fgv-pmerj-2024-t1-q43', 'penal', 'E'),
  ('fgv-pmerj-2024-t1-q44', 'penal', 'E'),
  ('fgv-pmerj-2024-t1-q45', 'penal', 'D'),
  ('fgv-pmerj-2024-t1-q46', 'penal', 'C'),
  ('fgv-pmerj-2024-t1-q47', 'ppenal', 'D'),
  ('fgv-pmerj-2024-t1-q48', 'ppenal', 'E'),
  ('fgv-pmerj-2024-t1-q49', 'ppenal', 'D'),
  ('fgv-pmerj-2024-t1-q50', 'ppenal', 'A');
--> statement-breakpoint
REVOKE ALL ON TABLE public.question_answer_keys FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
DROP FUNCTION IF EXISTS public.record_question_attempt(text, text, text, boolean, integer);
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.record_question_attempt(
  p_question_id text,
  p_chosen text,
  p_time_ms integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_subject text;
  v_correct_option text;
  v_correct boolean;
  v_stage integer;
  v_next_stage integer;
  v_due_at timestamptz;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Não autenticado' USING ERRCODE = '28000';
  END IF;
  IF p_time_ms IS NOT NULL AND p_time_ms < 0 THEN
    RAISE EXCEPTION 'Tempo de resposta inválido' USING ERRCODE = '22023';
  END IF;
  IF p_chosen NOT IN ('A', 'B', 'C', 'D', 'E') THEN
    RAISE EXCEPTION 'Alternativa inválida' USING ERRCODE = '22023';
  END IF;

  SELECT subject, correct_option INTO v_subject, v_correct_option
    FROM public.question_answer_keys WHERE question_id = p_question_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Questão não encontrada' USING ERRCODE = '22023';
  END IF;
  v_correct := p_chosen = v_correct_option;

  INSERT INTO public.question_attempts (user_id, question_id, subject, chosen, correct, time_ms)
  VALUES (v_user_id, p_question_id, v_subject, p_chosen, v_correct, p_time_ms);

  SELECT stage INTO v_stage FROM public.review_items
   WHERE user_id = v_user_id AND question_id = p_question_id FOR UPDATE;

  IF NOT FOUND THEN
    IF v_correct THEN RETURN true; END IF;
    v_next_stage := 0;
    v_due_at := now() + interval '24 hours';
  ELSIF NOT v_correct THEN
    v_next_stage := 0;
    v_due_at := now() + interval '24 hours';
  ELSIF v_stage = 0 THEN
    v_next_stage := 1;
    v_due_at := now() + interval '7 days';
  ELSIF v_stage = 1 THEN
    v_next_stage := 2;
    v_due_at := now() + interval '30 days';
  ELSE
    DELETE FROM public.review_items WHERE user_id = v_user_id AND question_id = p_question_id;
    RETURN true;
  END IF;

  INSERT INTO public.review_items (user_id, question_id, stage, due_at, updated_at)
  VALUES (v_user_id, p_question_id, v_next_stage, v_due_at, now())
  ON CONFLICT (user_id, question_id) DO UPDATE SET
    stage = EXCLUDED.stage, due_at = EXCLUDED.due_at, updated_at = EXCLUDED.updated_at;
  RETURN v_correct;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.record_question_attempt(text, text, integer) FROM PUBLIC, anon;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.record_question_attempt(text, text, integer) TO authenticated;
