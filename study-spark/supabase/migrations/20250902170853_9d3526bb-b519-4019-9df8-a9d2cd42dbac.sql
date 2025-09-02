-- Create missing profile records for existing users who signed up before the profile system was set up
INSERT INTO public.profiles (id, first_name, last_name, avatar_url, bio)
SELECT 
  au.id,
  au.raw_user_meta_data ->> 'first_name',
  au.raw_user_meta_data ->> 'last_name',
  NULL,
  NULL
FROM auth.users au
WHERE au.id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO NOTHING;

-- Create missing learning preferences for existing users
INSERT INTO public.learning_preferences (
  id,
  email_notifications,
  push_notifications, 
  assignment_reminders,
  course_updates,
  preferred_study_time,
  study_streak_goals,
  daily_study_goal_minutes
)
SELECT 
  au.id,
  true,
  true,
  true, 
  true,
  'morning',
  7,
  30
FROM auth.users au
WHERE au.id NOT IN (SELECT id FROM public.learning_preferences)
ON CONFLICT (id) DO NOTHING;