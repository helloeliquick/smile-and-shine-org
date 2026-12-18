-- Add passmark and max_attempts to gamified_quizzes table
ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS passmark INTEGER DEFAULT 50;

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS max_attempts INTEGER DEFAULT 1;

-- Add constraint for valid passmark range (0-100)
ALTER TABLE gamified_quizzes 
ADD CONSTRAINT gamified_quizzes_passmark_check 
CHECK (passmark >= 0 AND passmark <= 100);

-- Add constraint for valid max_attempts (1-3)
ALTER TABLE gamified_quizzes 
ADD CONSTRAINT gamified_quizzes_max_attempts_check 
CHECK (max_attempts >= 1 AND max_attempts <= 3);
