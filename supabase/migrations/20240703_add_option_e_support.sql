-- Add option E support to gamified quiz questions and responses

-- 1. Add option_e column to questions table
ALTER TABLE gamified_quiz_questions ADD COLUMN IF NOT EXISTS option_e TEXT;

-- 2. Update correct_answer constraint to allow E
ALTER TABLE gamified_quiz_questions DROP CONSTRAINT IF EXISTS gamified_quiz_questions_correct_answer_check;
ALTER TABLE gamified_quiz_questions ADD CONSTRAINT gamified_quiz_questions_correct_answer_check 
  CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E'));

-- 3. Update selected_answer constraint to allow E
ALTER TABLE gamified_quiz_responses DROP CONSTRAINT IF EXISTS gamified_quiz_responses_selected_answer_check;
ALTER TABLE gamified_quiz_responses ADD CONSTRAINT gamified_quiz_responses_selected_answer_check 
  CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E'));

-- 4. Add score column to attempts (was missing from original schema)
ALTER TABLE gamified_quiz_attempts ADD COLUMN IF NOT EXISTS score INTEGER DEFAULT 0;

-- 5. Add series_name and series_order to attempts (for tracking progress)
ALTER TABLE gamified_quiz_attempts ADD COLUMN IF NOT EXISTS series_name TEXT;
ALTER TABLE gamified_quiz_attempts ADD COLUMN IF NOT EXISTS series_order INTEGER;
