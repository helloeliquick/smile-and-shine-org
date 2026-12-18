-- Kenya Data Protection Act 2019 Compliance - Part 4: Comments and Default Data
-- This adds table comments and inserts default processing activities

-- Add comments
COMMENT ON TABLE data_consents IS 'User consent tracking for Kenya Data Protection Act compliance';
COMMENT ON TABLE data_breach_notifications IS 'Data breach notification system for 72-hour reporting requirement';
COMMENT ON TABLE data_subject_requests IS 'Data subject rights implementation (access, correction, deletion, portability, objection)';
COMMENT ON TABLE data_processing_records IS 'Data processing transparency and accountability records';

-- Insert default processing activities
INSERT INTO data_processing_records (processing_activity, data_categories, purposes, data_subjects, retention_period, legal_basis) VALUES
('User Registration', ARRAY['personal_data', 'contact_information'], ARRAY['account_creation', 'authentication'], ARRAY['students', 'teachers', 'parents'], 'active_period + 5_years', 'contract');
