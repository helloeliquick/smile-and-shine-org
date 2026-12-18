-- Create schedules table for teacher-created schedules
-- Teachers can create weekly, monthly, or semester schedules that students can view

CREATE TABLE IF NOT EXISTS schedules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  grade_id UUID REFERENCES grades(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  schedule_type VARCHAR(20) NOT NULL CHECK (schedule_type IN ('weekly', 'monthly', 'semester')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_schedules_school_id ON schedules(school_id);
CREATE INDEX IF NOT EXISTS idx_schedules_teacher_id ON schedules(teacher_id);
CREATE INDEX IF NOT EXISTS idx_schedules_grade_id ON schedules(grade_id);
CREATE INDEX IF NOT EXISTS idx_schedules_subject_id ON schedules(subject_id);
CREATE INDEX IF NOT EXISTS idx_schedules_schedule_type ON schedules(schedule_type);
CREATE INDEX IF NOT EXISTS idx_schedules_status ON schedules(status);
CREATE INDEX IF NOT EXISTS idx_schedules_dates ON schedules(start_date, end_date);

-- Enable Row Level Security
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Teachers can view their own schedules
CREATE POLICY "Teachers can view their schedules"
ON schedules FOR SELECT
USING (
  teacher_id = auth.uid()
);

-- Students can view schedules for their school, grade, and subject
CREATE POLICY "Students can view their schedules"
ON schedules FOR SELECT
USING (
  school_id IN (
    SELECT school_id FROM students
    WHERE students.id = auth.uid()
  )
  AND (
    grade_id IS NULL
    OR grade_id IN (
      SELECT grade_id FROM students
      WHERE students.id = auth.uid()
    )
  )
  AND (
    subject_id IS NULL
    OR subject_id IN (
      SELECT subject_id FROM student_subjects
      WHERE student_id IN (
        SELECT id FROM students
        WHERE students.id = auth.uid()
      )
    )
  )
);

-- Teachers can insert schedules
CREATE POLICY "Teachers can insert schedules"
ON schedules FOR INSERT
WITH CHECK (
  teacher_id = auth.uid()
);

-- Teachers can update their own schedules
CREATE POLICY "Teachers can update their schedules"
ON schedules FOR UPDATE
USING (
  teacher_id = auth.uid()
);

-- Teachers can delete their own schedules
CREATE POLICY "Teachers can delete their schedules"
ON schedules FOR DELETE
USING (
  teacher_id = auth.uid()
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_schedules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER schedules_updated_at
  BEFORE UPDATE ON schedules
  FOR EACH ROW
  EXECUTE FUNCTION update_schedules_updated_at();

-- Create schedule_items table for individual schedule entries
CREATE TABLE IF NOT EXISTS schedule_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  schedule_id UUID NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  location VARCHAR(255),
  item_type VARCHAR(50) CHECK (item_type IN ('lesson', 'test', 'assignment', 'activity', 'other')),
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for schedule_items
CREATE INDEX IF NOT EXISTS idx_schedule_items_schedule_id ON schedule_items(schedule_id);
CREATE INDEX IF NOT EXISTS idx_schedule_items_date ON schedule_items(date);
CREATE INDEX IF NOT EXISTS idx_schedule_items_order ON schedule_items(order_index);

-- Enable RLS on schedule_items
ALTER TABLE schedule_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for schedule_items

-- Teachers can view items for their schedules
CREATE POLICY "Teachers can view their schedule items"
ON schedule_items FOR SELECT
USING (
  schedule_id IN (
    SELECT id FROM schedules
    WHERE schedules.teacher_id = auth.uid()
  )
);

-- Students can view items for schedules they can access
CREATE POLICY "Students can view schedule items"
ON schedule_items FOR SELECT
USING (
  schedule_id IN (
    SELECT id FROM schedules
    WHERE schedules.school_id IN (
      SELECT school_id FROM students
      WHERE students.id = auth.uid()
    )
  )
);

-- Teachers can insert items for their schedules
CREATE POLICY "Teachers can insert schedule items"
ON schedule_items FOR INSERT
WITH CHECK (
  schedule_id IN (
    SELECT id FROM schedules
    WHERE schedules.teacher_id = auth.uid()
  )
);

-- Teachers can update items for their schedules
CREATE POLICY "Teachers can update schedule items"
ON schedule_items FOR UPDATE
USING (
  schedule_id IN (
    SELECT id FROM schedules
    WHERE schedules.teacher_id = auth.uid()
  )
);

-- Teachers can delete items for their schedules
CREATE POLICY "Teachers can delete schedule items"
ON schedule_items FOR DELETE
USING (
  schedule_id IN (
    SELECT id FROM schedules
    WHERE schedules.teacher_id = auth.uid()
  )
);

-- Trigger for schedule_items updated_at
CREATE TRIGGER schedule_items_updated_at
  BEFORE UPDATE ON schedule_items
  FOR EACH ROW
  EXECUTE FUNCTION update_schedules_updated_at();
