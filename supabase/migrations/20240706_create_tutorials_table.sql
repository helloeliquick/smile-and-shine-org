-- Create tutorials table for Help & Tutorials feature
-- This table stores video tutorials for different user roles

CREATE TABLE IF NOT EXISTS tutorials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  target_role VARCHAR(50) NOT NULL CHECK (target_role IN ('branch_admin', 'teacher', 'student', 'parent')),
  youtube_url VARCHAR(500) NOT NULL,
  thumbnail_url VARCHAR(500),
  display_order INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_tutorials_school_id ON tutorials(school_id);
CREATE INDEX IF NOT EXISTS idx_tutorials_target_role ON tutorials(target_role);
CREATE INDEX IF NOT EXISTS idx_tutorials_status ON tutorials(status);
CREATE INDEX IF NOT EXISTS idx_tutorials_display_order ON tutorials(display_order);

-- Enable Row Level Security
ALTER TABLE tutorials ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Super admins can see all tutorials for their school
CREATE POLICY "Super admins can view all tutorials"
ON tutorials FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

-- Branch admins can view tutorials for their school
CREATE POLICY "Branch admins can view school tutorials"
ON tutorials FOR SELECT
USING (
  school_id IN (
    SELECT school_id FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'branch_admin'
  )
);

-- Teachers can view tutorials assigned to their role for their school
CREATE POLICY "Teachers can view their tutorials"
ON tutorials FOR SELECT
USING (
  school_id IN (
    SELECT school_id FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'teacher'
  )
  AND target_role = 'teacher'
);

-- Students can view tutorials assigned to their role for their school
CREATE POLICY "Students can view their tutorials"
ON tutorials FOR SELECT
USING (
  school_id IN (
    SELECT school_id FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'student'
  )
  AND target_role = 'student'
);

-- Parents can view tutorials assigned to their role for their school
CREATE POLICY "Parents can view their tutorials"
ON tutorials FOR SELECT
USING (
  school_id IN (
    SELECT school_id FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'parent'
  )
  AND target_role = 'parent'
);

-- Super admins can insert tutorials
CREATE POLICY "Super admins can insert tutorials"
ON tutorials FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

-- Super admins can update tutorials
CREATE POLICY "Super admins can update tutorials"
ON tutorials FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

-- Super admins can delete tutorials
CREATE POLICY "Super admins can delete tutorials"
ON tutorials FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_tutorials_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER tutorials_updated_at
  BEFORE UPDATE ON tutorials
  FOR EACH ROW
  EXECUTE FUNCTION update_tutorials_updated_at();
