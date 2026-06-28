-- Run this in Supabase SQL Editor to fix the Accept button

-- 1. Add missing INSERT policy for connections table
CREATE POLICY "connections_insert" ON connections 
  FOR INSERT WITH CHECK (true);

-- 2. Recreate the trigger function with SECURITY DEFINER 
--    so it bypasses RLS when inserting into connections
CREATE OR REPLACE FUNCTION create_connection_on_accept()
RETURNS TRIGGER 
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.status = 'accepted' AND OLD.status = 'pending' THEN
    INSERT INTO connections (user1_id, user2_id)
    VALUES (
      LEAST(NEW.sender_id, NEW.receiver_id),
      GREATEST(NEW.sender_id, NEW.receiver_id)
    )
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
