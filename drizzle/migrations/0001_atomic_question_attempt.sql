-- Keep each answer attempt and its spaced-review update atomic.
-- If either write fails, PostgreSQL rolls back the entire function call.
CREATE OR REPLACE FUNCTION public.record_question_attempt(
  p_question_id text,
  p_subject text,
  p_chosen text,
  p_correct boolean,
  p_time_ms integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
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

  INSERT INTO public.question_attempts (
    user_id, question_id, subject, chosen, correct, time_ms
  )
  VALUES (
    v_user_id, p_question_id, p_subject, p_chosen, p_correct, p_time_ms
  );

  SELECT stage
    INTO v_stage
    FROM public.review_items
   WHERE user_id = v_user_id
     AND question_id = p_question_id
   FOR UPDATE;

  IF NOT FOUND THEN
    IF p_correct THEN
      RETURN true;
    END IF;

    v_next_stage := 0;
    v_due_at := now() + interval '24 hours';
  ELSIF NOT p_correct THEN
    v_next_stage := 0;
    v_due_at := now() + interval '24 hours';
  ELSIF v_stage = 0 THEN
    v_next_stage := 1;
    v_due_at := now() + interval '7 days';
  ELSIF v_stage = 1 THEN
    v_next_stage := 2;
    v_due_at := now() + interval '30 days';
  ELSE
    DELETE FROM public.review_items
     WHERE user_id = v_user_id
       AND question_id = p_question_id;
    RETURN true;
  END IF;

  INSERT INTO public.review_items (
    user_id, question_id, stage, due_at, updated_at
  )
  VALUES (
    v_user_id, p_question_id, v_next_stage, v_due_at, now()
  )
  ON CONFLICT (user_id, question_id)
  DO UPDATE SET
    stage = EXCLUDED.stage,
    due_at = EXCLUDED.due_at,
    updated_at = EXCLUDED.updated_at;

  RETURN p_correct;
END;
$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.record_question_attempt(text, text, text, boolean, integer) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.record_question_attempt(text, text, text, boolean, integer) FROM anon;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.record_question_attempt(text, text, text, boolean, integer) TO authenticated;
