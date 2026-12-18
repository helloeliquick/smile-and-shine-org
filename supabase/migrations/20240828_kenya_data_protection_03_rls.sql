-- Kenya Data Protection Act 2019 Compliance - Part 3: RLS Policies
-- This enables Row Level Security for the compliance tables

-- Enable RLS
ALTER TABLE data_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_breach_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_subject_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_processing_records ENABLE ROW LEVEL SECURITY;

-- RLS policies for data_consents
CREATE POLICY "Users can view their own consents"
ON data_consents FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own consents"
ON data_consents FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

-- RLS policies for data_breach_notifications
CREATE POLICY "Super admins can view all breach notifications"
ON data_breach_notifications FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

CREATE POLICY "Super admins can insert breach notifications"
ON data_breach_notifications FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

-- RLS policies for data_subject_requests
CREATE POLICY "Users can view their own requests"
ON data_subject_requests FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own requests"
ON data_subject_requests FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Super admins can view all requests"
ON data_subject_requests FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

CREATE POLICY "Super admins can update requests"
ON data_subject_requests FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

-- RLS policies for data_processing_records
CREATE POLICY "Super admins can view processing records"
ON data_processing_records FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

CREATE POLICY "Super admins can insert processing records"
ON data_processing_records FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

CREATE POLICY "Super admins can update processing records"
ON data_processing_records FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);

CREATE POLICY "Super admins can delete processing records"
ON data_processing_records FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'superadmin'
  )
);
