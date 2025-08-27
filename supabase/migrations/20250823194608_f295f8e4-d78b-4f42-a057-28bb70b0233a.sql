-- Fix the remaining function search path issue
-- Update handle_new_user function to have proper search path

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    name,
    email,
    phone,
    avatar_url,
    stripe_customer_id,
    stripe_subscription_id,
    subscription_status,
    plan_type,
    trial_end_date,
    subscription_end_date,
    notification_preferences,
    onboarding_completed,
    signup_source,
    created_at,
    updated_at,
    last_login_at,
    onboarding_step
  ) VALUES (
    NEW.id,                                           -- id = auth.users.id
    COALESCE(NEW.raw_user_meta_data ->> 'name', ''),  -- name depuis metadata
    NEW.email,                                        -- email depuis auth.users
    NEW.raw_user_meta_data ->> 'phone',               -- phone depuis metadata
    NEW.raw_user_meta_data ->> 'avatar_url',          -- avatar depuis metadata
    NULL,                                             -- stripe_customer_id (vide)
    NULL,                                             -- stripe_subscription_id (vide)
    'trial',                                          -- subscription_status
    'free',                                           -- plan_type
    CURRENT_DATE + INTERVAL '14 days',                -- trial_end_date (+14 jours)
    NULL,                                             -- subscription_end_date (vide)
    COALESCE(
      (NEW.raw_user_meta_data ->> 'notification_preferences')::jsonb,
      jsonb_build_object(
        'time', COALESCE(NEW.raw_user_meta_data ->> 'notification_time', '09:00'),
        'type', 'email',
        'enabled', true,
        'reminders', jsonb_build_object(
          'watering', true,
          'repotting', true,
          'fertilizing', true
        )
      )
    ),                                                -- notification_preferences
    false,                                            -- onboarding_completed
    COALESCE(NEW.raw_user_meta_data ->> 'signup_source', 'web'), -- signup_source
    NOW(),                                            -- created_at
    NOW(),                                            -- updated_at
    NULL,                                             -- last_login_at (vide)
    NULL                                              -- onboarding_step (vide)
  );
  
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log l'erreur mais ne pas bloquer la création de l'utilisateur
    RAISE WARNING 'Erreur création profil pour user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;