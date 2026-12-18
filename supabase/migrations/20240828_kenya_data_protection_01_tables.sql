-- Kenya Data Protection Act 2019 Compliance - Part 1: Tables
-- This creates the database tables for compliance tracking

-- Create consent management table
CREATE TABLE IF NOT EXISTS data_consents (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  consent_type VARCHAR(50) NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  consent_date TIMESTAMP WITH TIME ZONE,
  consent_version VARCHAR(20) DEFAULT '1.0',
  consent_text TEXT,
  ip_address VARCHAR(45),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_consent_type CHECK (consent_type IN ('data_processing', 'marketing', 'analytics', 'third_party_sharing'))
);

-- Create data breach notifications table
CREATE TABLE IF NOT EXISTS data_breach_notifications (
  id BIGSERIAL PRIMARY KEY,
  breach_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  affected_users_count INTEGER DEFAULT 0,
  data_types_affected TEXT[],
  breach_date TIMESTAMP WITH TIME ZONE,
  discovery_date TIMESTAMP WITH TIME ZONE,
  notification_date TIMESTAMP WITH TIME ZONE,
  description TEXT,
  remediation_steps TEXT[],
  reported_to_authority BOOLEAN DEFAULT false,
  authority_notification_date TIMESTAMP WITH TIME ZONE,
  status VARCHAR(20) DEFAULT 'open',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_severity CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  CONSTRAINT check_status CHECK (status IN ('open', 'investigating', 'resolved', 'closed'))
);

-- Create data subject requests table
CREATE TABLE IF NOT EXISTS data_subject_requests (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  request_type VARCHAR(50) NOT NULL,
  request_description TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  submitted_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_date TIMESTAMP WITH TIME ZONE,
  processed_by UUID REFERENCES users(id),
  response TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_request_type CHECK (request_type IN ('access', 'correction', 'deletion', 'portability', 'objection')),
  CONSTRAINT check_status CHECK (status IN ('pending', 'processing', 'completed', 'rejected'))
);

-- Create data processing records table
CREATE TABLE IF NOT EXISTS data_processing_records (
  id BIGSERIAL PRIMARY KEY,
  processing_activity VARCHAR(100) NOT NULL,
  data_categories TEXT[] NOT NULL,
  purposes TEXT[] NOT NULL,
  data_subjects TEXT[] NOT NULL,
  retention_period VARCHAR(100),
  security_measures TEXT[],
  third_party_sharing BOOLEAN DEFAULT false,
  sharing_partners TEXT[],
  legal_basis VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
