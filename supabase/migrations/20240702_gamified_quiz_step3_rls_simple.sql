-- Step 3: Enable Row Level Security and create policies (simplified version)

-- Enable Row Level Security
ALTER TABLE gamified_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamified_quiz_leaderboard ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gamified_quizzes (Teacher only for now)
CREATE POLICY "Teachers can view their own quizzes"
  ON gamified_quizzes FOR SELECT
  USING (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Teachers can create quizzes"
  ON gamified_quizzes FOR INSERT
  WITH CHECK (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Teachers can update their own quizzes"
  ON gamified_quizzes FOR UPDATE
  USING (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Teachers can delete their own quizzes"
  ON gamified_quizzes FOR DELETE
  USING (school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid()));

-- RLS Policies for gamified_quiz_questions
CREATE POLICY "Teachers can view their quiz questions"
  ON gamified_quiz_questions FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can create quiz questions"
  ON gamified_quiz_questions FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can update their quiz questions"
  ON gamified_quiz_questions FOR UPDATE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can delete their quiz questions"
  ON gamified_quiz_questions FOR DELETE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- RLS Policies for gamified_quiz_assignments
CREATE POLICY "Teachers can view their quiz assignments"
  ON gamified_quiz_assignments FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can create quiz assignments"
  ON gamified_quiz_assignments FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can delete their quiz assignments"
  ON gamified_quiz_assignments FOR DELETE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- RLS Policies for gamified_quiz_attempts (Teacher only for now)
CREATE POLICY "Teachers can view their quiz attempts"
  ON gamified_quiz_attempts FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can create quiz attempts"
  ON gamified_quiz_attempts FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can update their quiz attempts"
  ON gamified_quiz_attempts FOR UPDATE
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

-- RLS Policies for gamified_quiz_responses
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
CREATE POLICY "Teachers can view their quiz leaderboard"
  ON gamified_quiz_leaderboard FOR SELECT
  USING (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Teachers can create quiz leaderboard"
  ON gamified_quiz_leaderboard FOR INSERT
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM gamified_quizzes 
      WHERE school_id IN (SELECT school_id FROM profiles WHERE id = auth.uid())
    )
  );
