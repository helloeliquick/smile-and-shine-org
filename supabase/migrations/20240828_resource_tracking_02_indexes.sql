-- Resource Utilization Tracking for Content Optimization - Part 2: Indexes
-- This creates performance indexes for the resource tracking tables

CREATE INDEX IF NOT EXISTS idx_resource_usage_resource_id ON resource_usage(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_usage_user_id ON resource_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_resource_usage_school_id ON resource_usage(school_id);
CREATE INDEX IF NOT EXISTS idx_resource_usage_action ON resource_usage(action);
CREATE INDEX IF NOT EXISTS idx_resource_usage_created_at ON resource_usage(created_at DESC);

-- Only create indexes on resources table if it exists and has the correct columns
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'resources' AND column_name = 'type') THEN
        CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(type);
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'resources' AND column_name = 'category') THEN
        CREATE INDEX IF NOT EXISTS idx_resources_category ON resources(category);
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'resources' AND column_name = 'subject') THEN
        CREATE INDEX IF NOT EXISTS idx_resources_subject ON resources(subject);
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'resources' AND column_name = 'school_id') THEN
        CREATE INDEX IF NOT EXISTS idx_resources_school_id ON resources(school_id);
    END IF;
END $$;
