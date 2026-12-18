-- Step 2: Create indexes for gamified quiz tables

-- Indexes for gamified_quizzes
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_school_id ON gamified_quizzes(school_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_teacher_id ON gamified_quizzes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_grade_id ON gamified_quizzes(grade_id);
-- Skip series index for now - will add after verifying table structure
-- CREATE INDEX IF NOT EXISTS idx_gamified_quizzes_series ON gamified_quizzes(series_name, series_order);

-- Indexes for gamified_quiz_questions
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_questions_quiz_id ON gamified_quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_questions_order ON gamified_quiz_questions(quiz_id, question_order);

-- Indexes for gamified_quiz_assignments
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_assignments_quiz_id ON gamified_quiz_assignments(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_assignments_student_id ON gamified_quiz_assignments(student_id);

-- Indexes for gamified_quiz_attempts
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_quiz_id ON gamified_quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_student_id ON gamified_quiz_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_group_name ON gamified_quiz_attempts(group_name);

-- Indexes for gamified_quiz_responses
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_responses_attempt_id ON gamified_quiz_responses(attempt_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_responses_question_id ON gamified_quiz_responses(question_id);

-- Indexes for gamified_quiz_leaderboard
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_leaderboard_quiz_id ON gamified_quiz_leaderboard(quiz_id);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_leaderboard_mode ON gamified_quiz_leaderboard(quiz_id, mode);
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_leaderboard_score ON gamified_quiz_leaderboard(quiz_id, score DESC);
