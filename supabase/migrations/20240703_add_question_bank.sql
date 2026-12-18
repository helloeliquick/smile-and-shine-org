-- Question Bank Table for storing reusable questions
CREATE TABLE IF NOT EXISTS gamified_question_bank (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Question details
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  option_e TEXT,
  correct_answer VARCHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E')),
  
  -- Metadata
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  grade_id UUID REFERENCES grades(id) ON DELETE SET NULL,
  tags TEXT[], -- Array of tags for categorization
  difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
  
  -- Usage tracking
  usage_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_question_bank_school_id ON gamified_question_bank(school_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_teacher_id ON gamified_question_bank(teacher_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_subject_id ON gamified_question_bank(subject_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_grade_id ON gamified_question_bank(grade_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_tags ON gamified_question_bank USING GIN(tags);

-- Enable RLS
ALTER TABLE gamified_question_bank ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Teachers can view their own questions and questions from their school
CREATE POLICY "Teachers can view question bank" ON gamified_question_bank
  FOR SELECT
  USING (
    school_id = (SELECT school_id FROM profiles WHERE id = auth.uid())
  );

-- Teachers can insert their own questions
CREATE POLICY "Teachers can insert questions" ON gamified_question_bank
  FOR INSERT
  WITH CHECK (
    teacher_id = auth.uid() AND
    school_id = (SELECT school_id FROM profiles WHERE id = auth.uid())
  );

-- Teachers can update their own questions
CREATE POLICY "Teachers can update their questions" ON gamified_question_bank
  FOR UPDATE
  USING (teacher_id = auth.uid());

-- Teachers can delete their own questions
CREATE POLICY "Teachers can delete their questions" ON gamified_question_bank
  FOR DELETE
  USING (teacher_id = auth.uid());

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_question_bank_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER trigger_update_question_bank_updated_at
  BEFORE UPDATE ON gamified_question_bank
  FOR EACH ROW
  EXECUTE FUNCTION update_question_bank_updated_at();
