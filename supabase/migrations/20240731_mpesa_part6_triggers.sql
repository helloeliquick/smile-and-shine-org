-- ========================================
-- PART 6: Create Triggers
-- ========================================

-- Drop triggers if they exist
DROP TRIGGER IF EXISTS update_mpesa_transactions_updated_at ON public.mpesa_transactions;
DROP TRIGGER IF EXISTS update_open_class_subscriptions_updated_at ON public.open_class_subscriptions;

-- Create triggers for updated_at
CREATE TRIGGER update_mpesa_transactions_updated_at
  BEFORE UPDATE ON public.mpesa_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_open_class_subscriptions_updated_at
  BEFORE UPDATE ON public.open_class_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
