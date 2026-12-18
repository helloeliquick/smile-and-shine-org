-- Step 3: Enable Row Level Security and create policies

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
  USING (student_id IN (SELECT id FROM students WHERE id IN (SELECT student_id FROM student_profiles WHERE user_id = auth.uid())));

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
      WHERE student_id IN (SELECT id FROM students WHERE id IN (SELECT student_id FROM student_profiles WHERE user_id = auth.uid()))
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
      WHERE student_id IN (SELECT id FROM students WHERE id IN (SELECT student_id FROM student_profiles WHERE user_id = auth.uid()))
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
