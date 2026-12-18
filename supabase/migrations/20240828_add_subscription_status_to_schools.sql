-- Add subscription status and grace period to schools table
ALTER TABLE schools 
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active' 
CHECK (subscription_status IN ('active', 'inactive', 'expired', 'onboarding', 'grace_period', 'suspended'));

ALTER TABLE schools 
ADD COLUMN IF NOT EXISTS subscription_end_date TIMESTAMP WITH TIME ZONE;

ALTER TABLE schools 
ADD COLUMN IF NOT EXISTS grace_period_days INTEGER DEFAULT 7;

ALTER TABLE schools 
ADD COLUMN IF NOT EXISTS last_subscription_check TIMESTAMP WITH TIME ZONE;

-- Add index for subscription status queries
CREATE INDEX IF NOT EXISTS idx_schools_subscription_status ON schools(subscription_status);
CREATE INDEX IF NOT EXISTS idx_schools_subscription_end_date ON schools(subscription_end_date);

-- Add comments
COMMENT ON COLUMN schools.subscription_status IS 'Current subscription status: active, grace_period, suspended, expired';
COMMENT ON COLUMN schools.subscription_end_date IS 'Date when current subscription expires';
COMMENT ON COLUMN schools.grace_period_days IS 'Number of grace days allowed after subscription expires';
COMMENT ON COLUMN schools.last_subscription_check IS 'Last time subscription status was automatically checked';
