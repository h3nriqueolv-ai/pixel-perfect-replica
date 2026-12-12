-- Durable lesson state and question-specific tutor conversations.
CREATE TABLE public.lesson_study_state (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  exam text NOT NULL,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, exam),
  CONSTRAINT lesson_study_state_exam_check CHECK (exam IN ('pmerj','esa-geral','esa-musica','esa-saude')),
  CONSTRAINT lesson_study_state_object_check CHECK (jsonb_typeof(state) = 'object')
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_study_state TO authenticated;
GRANT ALL ON public.lesson_study_state TO service_role;
ALTER TABLE public.lesson_study_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own lesson study state" ON public.lesson_study_state FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.tutor_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  exam text NOT NULL,
  question_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL CHECK (length(content) BETWEEN 1 AND 12000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tutor_messages_exam_check CHECK (exam IN ('pmerj','esa-geral','esa-musica','esa-saude'))
);
CREATE INDEX tutor_messages_thread_idx ON public.tutor_messages(user_id, exam, question_id, created_at);
GRANT SELECT, INSERT, DELETE ON public.tutor_messages TO authenticated;
GRANT ALL ON public.tutor_messages TO service_role;
ALTER TABLE public.tutor_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tutor messages" ON public.tutor_messages FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.generated_questions
  ADD COLUMN quality_status text NOT NULL DEFAULT 'pending'
    CHECK (quality_status IN ('pending','reviewed','approved','flagged')),
  ADD COLUMN quality_notes text,
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN reviewed_by uuid;
CREATE INDEX generated_questions_quality_idx
  ON public.generated_questions(user_id, exam, subject, quality_status, created_at DESC);
GRANT UPDATE (quality_status, quality_notes, reviewed_at, reviewed_by) ON public.generated_questions TO authenticated;

CREATE POLICY "own generated quality review" ON public.generated_questions FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
