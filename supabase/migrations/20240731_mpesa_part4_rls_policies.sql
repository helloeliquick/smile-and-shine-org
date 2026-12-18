-- ========================================
-- PART 4: Create RLS Policies
-- ========================================

-- Drop policies if they exist
DROP POLICY IF EXISTS "Service role full access mpesa_transactions" ON public.mpesa_transactions;
DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.open_class_subscriptions;
DROP POLICY IF EXISTS "Service role full access open_class_subscriptions" ON public.open_class_subscriptions;

-- RLS Policies for mpesa_transactions
-- Service role (backend) can do everything
CREATE POLICY "Service role full access mpesa_transactions"
  ON public.mpesa_transactions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies for open_class_subscriptions
-- Users can see their own subscriptions (using student_id instead of user_id)
CREATE POLICY "Users can view own subscriptions"
  ON public.open_class_subscriptions
  FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

-- Service role (backend) can do everything
CREATE POLICY "Service role full access open_class_subscriptions"
  ON public.open_class_subscriptions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
