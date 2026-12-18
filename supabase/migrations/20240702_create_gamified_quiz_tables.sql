-- Gamified Quiz Tables
-- Create tables for gamified quiz feature with group mode, password protection, and series support

-- 1. gamified_quizzes (Main quiz table)
CREATE TABLE IF NOT EXISTS gamified_quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  grade_id UUID NOT NULL REFERENCES grades(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  series_name TEXT, -- "Set 1", "Set 2", etc.
  series_order INTEGER, -- Order in series (1, 2, 3...)
  password TEXT, -- Password to join quiz
  competition_mode TEXT NOT NULL DEFAULT 'individual' CHECK (competition_mode IN ('individual', 'group', 'both')),
  points_per_question INTEGER DEFAULT 10,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_school_id ON gamified_quizzes(school_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_teacher_id ON gamified_quizzes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_grade_id ON gamified_quizzes(grade_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_series ON gamified_quizzes(series_name, series_order);

-- 2. gamified_quiz_questions
CREATE TABLE IF NOT EXISTS gamified_quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES gamified_quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  question_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_questions_quiz_id ON gamified_quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_questions_order ON gamified_quiz_questions(quiz_id, question_order);

-- 3. gamified_quiz_assignments (Student assignments)
CREATE TABLE IF NOT EXISTS gamified_quiz_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES gamified_quizzes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(quiz_id, student_id)
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_assignments_quiz_id ON gamified_quiz_assignments(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_assignments_student_id ON gamified_quiz_assignments(student_id);

-- 4. gamified_quiz_attempts (Student quiz attempts)
CREATE TABLE IF NOT EXISTS gamified_quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES gamified_quizzes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  group_name TEXT, -- For group mode
  mode TEXT NOT NULL CHECK (mode IN ('individual', 'group')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  final_score INTEGER,
  correct_answers INTEGER DEFAULT 0,
  wrong_answers INTEGER DEFAULT 0
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_quiz_id ON gamified_quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_student_id ON gamified_quiz_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_group_name ON gamified_quiz_attempts(group_name);

-- 5. gamified_quiz_responses (Individual question responses)
CREATE TABLE IF NOT EXISTS gamified_quiz_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES gamified_quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES gamified_quiz_questions(id) ON DELETE CASCADE,
  selected_answer TEXT CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_responses_attempt_id ON gamified_quiz_responses(attempt_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_responses_question_id ON gamified_quiz_responses(question_id);

-- 6. gamified_quiz_leaderboard (Simple static leaderboard)
CREATE TABLE IF NOT EXISTS gamified_quiz_leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES gamified_quizzes(id) ON DELETE CASCADE,
  attempt_id UUID NOT NULL REFERENCES gamified_quiz_attempts(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  group_name TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('individual', 'group')),
  score INTEGER,
  rank INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_leaderboard_quiz_id ON gamified_quiz_leaderboard(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_leaderboard_mode ON gamified_quiz_leaderboard(quiz_id, mode);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_leaderboard_score ON gamified_quiz_leaderboard(quiz_id, score DESC);

-- Enable Row Level Security
ALTER TABLE gamified_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_leaderboard ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gamified_quizzes
-- Teachers can see their own quizzes
CREATE POLICY "Teachers can view their own quizzes"
  ON gamified_quizzes FOR SELECT
  USING (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

-- Teachers can insert their own quizzes
CREATE POLICY "Teachers can create quizzes"
  ON gamified_quizzes FOR INSERT
  WITH CHECK (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

-- Teachers can update their own quizzes
CREATE POLICY "Teachers can update their own quizzes"
  ON gamified_quizzes FOR UPDATE
  USING (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

-- Teachers can delete their own quizzes
CREATE POLICY "Teachers can delete their own quizzes"
  ON gamified_quizzes FOR DELETE
  USING (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

-- RLS Policies for gamified_quiz_questions
-- Teachers can view questions for their quizzes
CREATE POLICY "Teachers can view their quiz questions"
  ON gamified_quiz_questions FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Teachers can insert questions for their quizzes
CREATE POLICY "Teachers can create quiz questions"
  ON gamified_quiz_questions FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Teachers can update questions for their quizzes
CREATE POLICY "Teachers can update their quiz questions"
  ON gamified_quiz_questions FOR UPDATE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Teachers can delete questions for their quizzes
CREATE POLICY "Teachers can delete their quiz questions"
  ON gamified_quiz_questions FOR DELETE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- RLS Policies for gamified_quiz_assignments
-- Teachers can view assignments for their quizzes
CREATE POLICY "Teachers can view their quiz assignments"
  ON gamified_quiz_assignments FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Teachers can insert assignments for their quizzes
CREATE POLICY "Teachers can create quiz assignments"
  ON gamified_quiz_assignments FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Teachers can delete assignments for their quizzes
CREATE POLICY "Teachers can delete their quiz assignments"
  ON gamified_quiz_assignments FOR DELETE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- RLS Policies for gamified_quiz_attempts
-- Teachers can view attempts for their quizzes
CREATE POLICY "Teachers can view their quiz attempts"
  ON gamified_quiz_attempts FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Students can view their own attempts
CREATE POLICY "Students can view their own attempts"
  ON gamified_quiz_attempts FOR SELECT
  USING (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()));

-- Teachers can insert attempts for their quizzes
CREATE POLICY "Teachers can create quiz attempts"
  ON gamified_quiz_attempts FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Teachers can update attempts for their quizzes
CREATE POLICY "Teachers can update their quiz attempts"
  ON gamified_quiz_attempts FOR UPDATE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- RLS Policies for gamified_quiz_responses
-- Teachers can view responses for their quizzes
CREATE POLICY "Teachers can view their quiz responses"
  ON gamified_quiz_responses FOR SELECT
  USING (
    attempt_id IN (
      SELECT id FROM gamified_quiz_attempts 
      WHERE quiz_id IN (
        SELECT id FROM gamified_quizzes 
        WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
      )
    )
  );

-- Students can view their own responses
CREATE POLICY "Students can view their own responses"
  ON gamified_quiz_responses FOR SELECT
  USING (
    attempt_id IN (
      SELECT id FROM gamified_quiz_attempts 
      WHERE student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
    )
  );

-- Teachers can insert responses for their quizzes
CREATE POLICY "Teachers can create quiz responses"
  ON gamified_quiz_responses FOR INSERT
  WITH CHECK (
    attempt_id IN (
      SELECT id FROM gamified_quiz_attempts 
      WHERE quiz_id IN (
        SELECT id FROM gamified_quizzes 
        WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
      )
    )
  );

-- RLS Policies for gamified_quiz_leaderboard
-- Teachers can view leaderboard for their quizzes
CREATE POLICY "Teachers can view their quiz leaderboard"
  ON gamified_quiz_leaderboard FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- Students can view leaderboard for quizzes they attempted
CREATE POLICY "Students can view quiz leaderboard"
  ON gamified_quiz_leaderboard FOR SELECT
  USING (
    quiz_id IN (
      SELECT quiz_id FROM gamified_quiz_attempts 
      WHERE student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
    )
  );

-- Teachers can insert leaderboard entries for their quizzes
CREATE POLICY "Teachers can create quiz leaderboard"
  ON gamified_quiz_leaderboard FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );
