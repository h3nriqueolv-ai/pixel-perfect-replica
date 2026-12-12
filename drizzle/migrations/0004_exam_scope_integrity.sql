-- Keep each exam environment independent even when topic/question IDs overlap.
-- Existing rows retain exam='pmerj' from migration 0003.

ALTER TABLE public.topic_progress DROP CONSTRAINT topic_progress_pkey;
ALTER TABLE public.topic_progress ADD CONSTRAINT topic_progress_pkey PRIMARY KEY (user_id, exam, topic_id);

ALTER TABLE public.favorites DROP CONSTRAINT favorites_pkey;
ALTER TABLE public.favorites ADD CONSTRAINT favorites_pkey PRIMARY KEY (user_id, exam, question_id);

ALTER TABLE public.review_items DROP CONSTRAINT review_items_pkey;
ALTER TABLE public.review_items ADD CONSTRAINT review_items_pkey PRIMARY KEY (user_id, exam, question_id);

ALTER TABLE public.topic_progress
  ADD CONSTRAINT topic_progress_status_check CHECK (status IN ('pendente', 'concluido', 'revisao'));
ALTER TABLE public.review_items
  ADD CONSTRAINT review_items_stage_check CHECK (stage BETWEEN 0 AND 2);

CREATE INDEX IF NOT EXISTS question_attempts_user_exam_question_idx
  ON public.question_attempts (user_id, exam, question_id, created_at DESC);
CREATE INDEX IF NOT EXISTS generated_attempts_user_exam_question_idx
  ON public.generated_attempts (user_id, exam, question_id, created_at DESC);
CREATE INDEX IF NOT EXISTS generated_questions_user_exam_subject_created_idx
  ON public.generated_questions (user_id, exam, subject, created_at DESC);
