-- Add series progress tracking to gamified_quiz_attempts
ALTER TABLE gamified_quiz_attempts 
ADD COLUMN IF NOT EXISTS series_completed BOOLEAN DEFAULT false;

ALTER TABLE gamified_quiz_attempts 
ADD COLUMN IF NOT EXISTS best_score INTEGER DEFAULT 0;

-- Add index for student quiz attempts (series info is on quizzes table)
CREATE INDEX IF NOT EXISTS idx_gamified_quiz_attempts_student_quiz 
ON gamified_quiz_attempts(student_id, quiz_id);
