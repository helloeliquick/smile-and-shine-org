-- Kenya Data Protection Act 2019 Compliance - Part 2: Indexes
-- This creates performance indexes for the compliance tables

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_data_consents_user_id ON data_consents(user_id);
CREATE INDEX IF NOT EXISTS idx_data_consents_consent_type ON data_consents(consent_type);
CREATE INDEX IF NOT EXISTS idx_data_breach_notifications_status ON data_breach_notifications(status);
CREATE INDEX IF NOT EXISTS idx_data_breach_notifications_severity ON data_breach_notifications(severity);
CREATE INDEX IF NOT EXISTS idx_data_subject_requests_user_id ON data_subject_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_data_subject_requests_status ON data_subject_requests(status);
CREATE INDEX IF NOT EXISTS idx_data_subject_requests_request_type ON data_subject_requests(request_type);
