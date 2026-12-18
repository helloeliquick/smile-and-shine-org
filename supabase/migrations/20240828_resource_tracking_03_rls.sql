-- Resource Utilization Tracking for Content Optimization - Part 3: RLS Policies
-- This enables Row Level Security for the resource tracking tables

-- Enable RLS
ALTER TABLE resource_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

-- RLS policies for resource_usage
CREATE POLICY "Users can view their own resource usage"
ON resource_usage FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "School admins can view school resource usage"
ON resource_usage FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND (profiles.role = 'branchadmin' OR profiles.role = 'superadmin')
    AND profiles.school_id = resource_usage.school_id
  )
);

-- RLS policies for resources
CREATE POLICY "Users can view public resources"
ON resources FOR SELECT
TO authenticated
USING (is_public = true);

CREATE POLICY "Users can view school resources"
ON resources FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM profiles WHERE id = auth.uid()
  )
);

CREATE POLICY "School admins can insert school resources"
ON resources FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND (profiles.role = 'branchadmin' OR profiles.role = 'superadmin')
    AND profiles.school_id = resources.school_id
  )
);

CREATE POLICY "School admins can update school resources"
ON resources FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND (profiles.role = 'branchadmin' OR profiles.role = 'superadmin')
    AND profiles.school_id = resources.school_id
  )
);

CREATE POLICY "School admins can delete school resources"
ON resources FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND (profiles.role = 'branchadmin' OR profiles.role = 'superadmin')
    AND profiles.school_id = resources.school_id
  )
);
