-- Table des événements de plantes
CREATE TABLE IF NOT EXISTS plant_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plant_id UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('watering', 'fertilizing', 'repotting', 'pruning')),
  scheduled_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled', 'overdue')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  -- Eviter les doublons d'événements
  UNIQUE(plant_id, event_type, scheduled_date)
);

-- Index pour les performances
CREATE INDEX idx_plant_events_user_date ON plant_events(user_id, scheduled_date);
CREATE INDEX idx_plant_events_plant_type ON plant_events(plant_id, event_type);
CREATE INDEX idx_plant_events_status_date ON plant_events(status, scheduled_date);

-- RLS (Row Level Security)
ALTER TABLE plant_events ENABLE ROW LEVEL SECURITY;

-- Politique RLS : les utilisateurs ne peuvent voir que leurs événements
CREATE POLICY "Users can view their own plant events" ON plant_events
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own plant events" ON plant_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own plant events" ON plant_events
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own plant events" ON plant_events
  FOR DELETE USING (auth.uid() = user_id);