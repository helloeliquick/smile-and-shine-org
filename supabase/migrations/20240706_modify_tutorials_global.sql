-- Modify tutorials table to allow global tutorials (visible to all schools)
-- This allows Super Admins to create tutorials that are visible across all schools

-- Make school_id nullable to support global tutorials
ALTER TABLE tutorials ALTER COLUMN school_id DROP NOT NULL;

-- Update RLS policies to allow viewing global tutorials

-- Branch admins can view tutorials for their school OR global tutorials
DROP POLICY IF EXISTS "Branch admins can view school tutorials" ON tutorials;

CREATE POLICY "Branch admins can view school tutorials"
ON tutorials FOR SELECT
USING (
  school_id IS NULL
  OR school_id IN (
    SELECT school_id FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'branch_admin'
  )
);

-- Teachers can view tutorials assigned to their role for their school OR global tutorials
DROP POLICY IF EXISTS "Teachers can view their tutorials" ON tutorials;

CREATE POLICY "Teachers can view their tutorials"
ON tutorials FOR SELECT
USING (
  school_id IS NULL
  OR (
    school_id IN (
      SELECT school_id FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
    AND target_role = 'teacher'
  )
);

-- Students can view tutorials assigned to their role for their school OR global tutorials
DROP POLICY IF EXISTS "Students can view their tutorials" ON tutorials;

CREATE POLICY "Students can view their tutorials"
ON tutorials FOR SELECT
USING (
  school_id IS NULL
  OR (
    school_id IN (
      SELECT school_id FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
    AND target_role = 'student'
  )
);

-- Parents can view tutorials assigned to their role for their school OR global tutorials
DROP POLICY IF EXISTS "Parents can view their tutorials" ON tutorials;

CREATE POLICY "Parents can view their tutorials"
ON tutorials FOR SELECT
USING (
  school_id IS NULL
  OR (
    school_id IN (
      SELECT school_id FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'parent'
    )
    AND target_role = 'parent'
  )
);

-- Update Super Admin policy to allow viewing global tutorials
DROP POLICY IF EXISTS "Super admins can view all tutorials" ON tutorials;

CREATE POLICY "Super admins can view all tutorials"
ON tutorials FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);
