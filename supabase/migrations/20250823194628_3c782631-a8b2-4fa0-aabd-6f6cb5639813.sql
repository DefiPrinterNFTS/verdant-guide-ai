-- Fix remaining function search path warnings
-- Update all functions to have proper search paths for security

-- Update update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$;

-- Update create_automatic_reminders function
CREATE OR REPLACE FUNCTION public.create_automatic_reminders()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- Create watering reminder if date is set
  IF NEW.next_watering IS NOT NULL THEN
    INSERT INTO public.reminders (user_id, plant_id, reminder_type, scheduled_for)
    VALUES (NEW.user_id, NEW.id, 'watering', NEW.next_watering + TIME '09:00:00')
    ON CONFLICT DO NOTHING;
  END IF;
  
  -- Create fertilizing reminder if date is set
  IF NEW.next_fertilizing IS NOT NULL THEN
    INSERT INTO public.reminders (user_id, plant_id, reminder_type, scheduled_for)
    VALUES (NEW.user_id, NEW.id, 'fertilizing', NEW.next_fertilizing + TIME '09:00:00')
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update handle_updated_at function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$;

-- Update handle_new_user function (this one should already have search_path set but let's make sure)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', ''),
    NEW.email,
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'avatar_url',
    NULL,
    NULL,
    'trial',
    'free',
    CURRENT_DATE + INTERVAL '14 days',
    NULL,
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
    ),
    false,
    COALESCE(NEW.raw_user_meta_data ->> 'signup_source', 'web'),
    NOW(),
    NOW(),
    NULL,
    NULL
  );
  
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    RAISE WARNING 'Erreur création profil pour user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$function$;