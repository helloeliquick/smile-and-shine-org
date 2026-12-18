-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can read approved feedback" ON feedback;
DROP POLICY IF EXISTS "Public users can insert feedback" ON feedback;
DROP POLICY IF EXISTS "Superadmins can update feedback" ON feedback;
DROP POLICY IF EXISTS "Superadmins can delete feedback" ON feedback;

-- Create proper RLS policies
-- Policy: Anyone can read approved feedback
CREATE POLICY "Anyone can read approved feedback"
  ON feedback FOR SELECT
  USING (status = 'approved');

-- Policy: Public users (anon key) can insert feedback
CREATE POLICY "Public users can insert feedback"
  ON feedback FOR INSERT
  WITH CHECK (true);

-- Policy: Superadmins can update feedback (approve/reject)
CREATE POLICY "Superadmins can update feedback"
  ON feedback FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );

-- Policy: Superadmins can delete feedback
CREATE POLICY "Superadmins can delete feedback"
  ON feedback FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'superadmin'
    )
  );
