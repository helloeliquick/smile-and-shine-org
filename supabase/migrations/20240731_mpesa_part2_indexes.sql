-- ========================================
-- PART 2: Create Indexes
-- ========================================

-- Indexes for mpesa_transactions
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_checkout_request_id ON public.mpesa_transactions(checkout_request_id);
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_transaction_id ON public.mpesa_transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_phone ON public.mpesa_transactions(phone_number);
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_created_at ON public.mpesa_transactions(created_at);

-- Indexes for open_class_subscriptions (using student_id instead of user_id)
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_student_id ON public.open_class_subscriptions(student_id);
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_open_class_id ON public.open_class_subscriptions(open_class_id);
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_payment_reference ON public.open_class_subscriptions(payment_reference);
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_payment_status ON public.open_class_subscriptions(payment_status);
