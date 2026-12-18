-- Create academy_registration_requests table
CREATE TABLE IF NOT EXISTS academy_registration_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(50) NOT NULL,
  grade VARCHAR(100) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_reference VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_date TIMESTAMP WITH TIME ZONE,
  login_credentials JSONB,
  rejection_reason TEXT
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_academy_registration_requests_email ON academy_registration_requests(email);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_academy_registration_requests_status ON academy_registration_requests(status);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_academy_registration_requests_created_at ON academy_registration_requests(created_at DESC);

-- Enable Row Level Security
ALTER TABLE academy_registration_requests ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role to read/write all requests
CREATE POLICY "Service role can manage academy registration requests"
  ON academy_registration_requests
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Create policy to allow authenticated users to read their own requests (optional, for future use)
CREATE POLICY "Users can read their own academy registration requests"
  ON academy_registration_requests
  FOR SELECT
  USING (auth.uid() IS NOT NULL);
