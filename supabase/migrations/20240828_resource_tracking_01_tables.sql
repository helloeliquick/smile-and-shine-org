-- Resource Utilization Tracking for Content Optimization - Part 1: Tables
-- This creates the database tables for resource tracking

CREATE TABLE IF NOT EXISTS resource_usage (
  id BIGSERIAL PRIMARY KEY,
  resource_id UUID NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  school_id UUID REFERENCES schools(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  duration_seconds INTEGER,
  completion_percentage INTEGER,
  access_device VARCHAR(50),
  access_location VARCHAR(100),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_action CHECK (action IN ('view', 'download', 'complete', 'share', 'bookmark')),
  CONSTRAINT check_completion CHECK (completion_percentage >= 0 AND completion_percentage <= 100)
);

CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL,
  category VARCHAR(100),
  subject VARCHAR(100),
  grade_level VARCHAR(50),
  file_url TEXT,
  file_size BIGINT,
  file_type VARCHAR(50),
  duration_minutes INTEGER,
  author_id UUID REFERENCES users(id),
  school_id UUID REFERENCES schools(id),
  tags TEXT[],
  is_public BOOLEAN DEFAULT false,
  download_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  average_rating DECIMAL(3,2),
  total_ratings INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_type CHECK (type IN ('video', 'document', 'image', 'audio', 'interactive', 'quiz'))
);
