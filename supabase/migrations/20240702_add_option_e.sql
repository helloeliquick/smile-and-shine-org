-- Add option_e to gamified_quiz_questions table
ALTER TABLE gamified_quiz_questions 
ADD COLUMN IF NOT EXISTS option_e TEXT;

-- Update the check constraint to include E
ALTER TABLE gamified_quiz_questions 
DROP CONSTRAINT IF EXISTS gamified_quiz_questions_correct_answer_check;

ALTER TABLE gamified_quiz_questions 
ADD CONSTRAINT gamified_quiz_questions_correct_answer_check 
CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E'));
