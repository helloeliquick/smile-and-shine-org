-- Step 1: Create gamified quiz tables (no RLS yet)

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

-- 3. gamified_quiz_assignments (Student assignments)
CREATE TABLE IF NOT EXISTS gamified_quiz_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES gamified_quizzes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(quiz_id, student_id)
);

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

-- 5. gamified_quiz_responses (Individual question responses)
CREATE TABLE IF NOT EXISTS gamified_quiz_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES gamified_quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES gamified_quiz_questions(id) ON DELETE CASCADE,
  selected_answer TEXT CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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
