-- Create the complete PlantCare Pro database schema

-- ===============================================
-- 1. PROFILES TABLE (for additional user data)
-- ===============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  avatar_url TEXT,
  
  -- Subscription
  stripe_customer_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  subscription_status VARCHAR(50) DEFAULT 'trial',
  plan_type VARCHAR(100) DEFAULT 'free',
  trial_end_date DATE DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
  subscription_end_date DATE,
  
  -- Preferences
  notification_preferences JSONB DEFAULT '{
    "type": "email",
    "time": "09:00",
    "enabled": true,
    "reminders": {
      "watering": true,
      "fertilizing": true,
      "repotting": true
    }
  }',
  
  -- Onboarding
  onboarding_completed BOOLEAN DEFAULT false,
  signup_source VARCHAR(50) DEFAULT 'web',
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_login_at TIMESTAMP WITH TIME ZONE
);

-- ===============================================
-- 2. PLANTS TABLE
-- ===============================================
CREATE TABLE public.plants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Basic info
  name VARCHAR(255) NOT NULL,
  species VARCHAR(255),
  common_name VARCHAR(255),
  photo_url TEXT,
  description TEXT,
  
  -- Location
  room VARCHAR(100),
  light_condition VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'bright', 'direct'
  
  -- Care schedule
  watering_frequency INTEGER DEFAULT 7, -- days
  fertilizing_frequency INTEGER DEFAULT 30, -- days
  repotting_frequency INTEGER DEFAULT 12, -- months
  
  -- Next care dates
  next_watering DATE,
  next_fertilizing DATE,
  next_repotting DATE,
  
  -- Last care dates
  last_watering DATE,
  last_fertilizing DATE,
  last_repotting DATE,
  
  -- Health status
  health_status VARCHAR(50) DEFAULT 'healthy', -- 'healthy', 'warning', 'sick'
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ===============================================
-- 3. CARE LOGS TABLE
-- ===============================================
CREATE TABLE public.care_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id UUID NOT NULL REFERENCES public.plants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Care type
  care_type VARCHAR(50) NOT NULL, -- 'watering', 'fertilizing', 'repotting', 'pruning', 'other'
  
  -- Details
  notes TEXT,
  photo_url TEXT,
  
  -- Metadata
  performed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ===============================================
-- 4. CHAT CONVERSATIONS TABLE
-- ===============================================
CREATE TABLE public.chat_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plant_id UUID REFERENCES public.plants(id) ON DELETE CASCADE,
  
  -- Message
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  
  -- Context
  session_id UUID,
  conversation_context JSONB,
  
  -- Analytics
  response_time_ms INTEGER,
  tokens_used INTEGER DEFAULT 0,
  user_rating INTEGER CHECK (user_rating >= 1 AND user_rating <= 5),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ===============================================
-- 5. REMINDERS TABLE
-- ===============================================
CREATE TABLE public.reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plant_id UUID NOT NULL REFERENCES public.plants(id) ON DELETE CASCADE,
  
  -- Type and status
  reminder_type VARCHAR(50) NOT NULL, -- 'watering', 'fertilizing', 'repotting'
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'completed', 'snoozed'
  
  -- Scheduling
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  snoozed_until TIMESTAMP WITH TIME ZONE,
  
  -- Notification
  notification_type VARCHAR(20) DEFAULT 'email', -- 'email', 'sms', 'push'
  notification_sent BOOLEAN DEFAULT false,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ===============================================
-- 6. ENABLE ROW LEVEL SECURITY
-- ===============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

-- ===============================================
-- 7. RLS POLICIES
-- ===============================================

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Plants policies
CREATE POLICY "Users can manage own plants" ON public.plants
  FOR ALL USING (auth.uid() = user_id);

-- Care logs policies
CREATE POLICY "Users can manage own care logs" ON public.care_logs
  FOR ALL USING (auth.uid() = user_id);

-- Chat conversations policies
CREATE POLICY "Users can manage own conversations" ON public.chat_conversations
  FOR ALL USING (auth.uid() = user_id);

-- Reminders policies
CREATE POLICY "Users can manage own reminders" ON public.reminders
  FOR ALL USING (auth.uid() = user_id);

-- ===============================================
-- 8. USEFUL VIEWS
-- ===============================================

-- Plants with next care view
CREATE VIEW plants_with_next_care AS
SELECT 
  p.*,
  CASE 
    WHEN p.next_watering <= CURRENT_DATE THEN 'watering'
    WHEN p.next_fertilizing <= CURRENT_DATE THEN 'fertilizing'
    WHEN p.next_repotting <= CURRENT_DATE THEN 'repotting'
    ELSE NULL
  END as urgent_care_needed,
  LEAST(
    COALESCE(p.next_watering, '2099-12-31'::date),
    COALESCE(p.next_fertilizing, '2099-12-31'::date),
    COALESCE(p.next_repotting, '2099-12-31'::date)
  ) as next_care_date
FROM public.plants p;

-- User dashboard view
CREATE VIEW user_dashboard AS
SELECT 
  u.id as user_id,
  p.name,
  u.email,
  COUNT(pl.id) as total_plants,
  COUNT(CASE WHEN pl.health_status = 'healthy' THEN 1 END) as healthy_plants,
  COUNT(CASE WHEN pl.health_status = 'warning' THEN 1 END) as warning_plants,
  COUNT(CASE WHEN pl.health_status = 'sick' THEN 1 END) as sick_plants,
  COUNT(CASE WHEN pl.next_watering <= CURRENT_DATE THEN 1 END) as plants_need_watering,
  p.subscription_status,
  p.trial_end_date
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.user_id
LEFT JOIN public.plants pl ON u.id = pl.user_id
GROUP BY u.id, p.name, u.email, p.subscription_status, p.trial_end_date;

-- ===============================================
-- 9. FUNCTIONS
-- ===============================================

-- Function to update next care date
CREATE OR REPLACE FUNCTION public.update_next_care_date(
  p_plant_id UUID,
  p_care_type VARCHAR
) RETURNS VOID AS $$
BEGIN
  CASE p_care_type
    WHEN 'watering' THEN
      UPDATE public.plants 
      SET 
        last_watering = CURRENT_DATE,
        next_watering = CURRENT_DATE + INTERVAL '1 day' * watering_frequency,
        updated_at = NOW()
      WHERE id = p_plant_id;
    
    WHEN 'fertilizing' THEN
      UPDATE public.plants 
      SET 
        last_fertilizing = CURRENT_DATE,
        next_fertilizing = CURRENT_DATE + INTERVAL '1 day' * fertilizing_frequency,
        updated_at = NOW()
      WHERE id = p_plant_id;
    
    WHEN 'repotting' THEN
      UPDATE public.plants 
      SET 
        last_repotting = CURRENT_DATE,
        next_repotting = CURRENT_DATE + INTERVAL '1 month' * repotting_frequency,
        updated_at = NOW()
      WHERE id = p_plant_id;
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to get user daily tasks
CREATE OR REPLACE FUNCTION public.get_user_daily_tasks(p_user_id UUID)
RETURNS TABLE(
  plant_id UUID,
  plant_name VARCHAR,
  care_type VARCHAR,
  days_overdue INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    CASE 
      WHEN p.next_watering <= CURRENT_DATE THEN 'watering'
      WHEN p.next_fertilizing <= CURRENT_DATE THEN 'fertilizing'
      WHEN p.next_repotting <= CURRENT_DATE THEN 'repotting'
    END::VARCHAR,
    CASE 
      WHEN p.next_watering <= CURRENT_DATE THEN CURRENT_DATE - p.next_watering
      WHEN p.next_fertilizing <= CURRENT_DATE THEN CURRENT_DATE - p.next_fertilizing
      WHEN p.next_repotting <= CURRENT_DATE THEN CURRENT_DATE - p.next_repotting
    END::INTEGER
  FROM public.plants p
  WHERE p.user_id = p_user_id
  AND (p.next_watering <= CURRENT_DATE 
       OR p.next_fertilizing <= CURRENT_DATE
       OR p.next_repotting <= CURRENT_DATE)
  ORDER BY 
    CASE 
      WHEN p.next_watering <= CURRENT_DATE THEN p.next_watering
      WHEN p.next_fertilizing <= CURRENT_DATE THEN p.next_fertilizing
      WHEN p.next_repotting <= CURRENT_DATE THEN p.next_repotting
    END ASC;
END;
$$ LANGUAGE plpgsql;

-- ===============================================
-- 10. PERFORMANCE INDEXES
-- ===============================================
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_plants_user_id ON public.plants(user_id);
CREATE INDEX idx_plants_next_care ON public.plants(next_watering, next_fertilizing, next_repotting);
CREATE INDEX idx_plants_health_status ON public.plants(health_status);
CREATE INDEX idx_care_logs_plant_user ON public.care_logs(plant_id, user_id);
CREATE INDEX idx_care_logs_date ON public.care_logs(performed_at DESC);
CREATE INDEX idx_reminders_scheduled ON public.reminders(scheduled_for) WHERE status = 'pending';
CREATE INDEX idx_chat_user_plant ON public.chat_conversations(user_id, plant_id);
CREATE INDEX idx_profiles_subscription ON public.profiles(subscription_status);

-- ===============================================
-- 11. AUTOMATIC TRIGGERS
-- ===============================================

-- Trigger for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  
CREATE TRIGGER update_plants_updated_at BEFORE UPDATE ON public.plants
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reminders_updated_at BEFORE UPDATE ON public.reminders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to create automatic reminders
CREATE OR REPLACE FUNCTION public.create_automatic_reminders()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_reminders AFTER INSERT ON public.plants
  FOR EACH ROW EXECUTE FUNCTION public.create_automatic_reminders();

-- ===============================================
-- 12. SAMPLE DATA FOR TESTING
-- ===============================================

-- Note: Sample data will be inserted after authentication is set up