-- Add function to delete old GamiSpark participants (older than 24 hours)
CREATE OR REPLACE FUNCTION cleanup_old_gamispark_participants()
RETURNS void AS $$
BEGIN
  -- Delete participants older than 24 hours
  -- Cascade will delete associated attempts and responses
  DELETE FROM public.gamispark_participants
  WHERE joined_at < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Add index on joined_at for better cleanup performance
CREATE INDEX IF NOT EXISTS idx_gamispark_participants_joined_at 
ON public.gamispark_participants(joined_at);

-- Comment explaining the function
COMMENT ON FUNCTION cleanup_old_gamispark_participants() IS 
'Deletes GamiSpark participants older than 24 hours to keep database clean. 
Called manually or via cron job.';
