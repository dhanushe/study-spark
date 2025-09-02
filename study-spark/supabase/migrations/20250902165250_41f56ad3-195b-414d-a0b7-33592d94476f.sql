-- Disable email confirmation requirement for user signups
UPDATE auth.config 
SET 
  enable_signup = true,
  enable_confirmations = false
WHERE instance_id = '00000000-0000-0000-0000-000000000000';

-- Allow users to sign in without email confirmation
UPDATE auth.users 
SET email_confirmed_at = now() 
WHERE email_confirmed_at IS NULL;