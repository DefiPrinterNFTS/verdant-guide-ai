-- Fonction pour générer les événements futurs pour une plante
CREATE OR REPLACE FUNCTION generate_plant_events(
  p_plant_id UUID,
  p_user_id UUID,
  p_months_ahead INTEGER DEFAULT 3
)
RETURNS VOID AS $$
DECLARE
  plant_record RECORD;
  current_date DATE := NOW()::DATE;
  end_date DATE := (NOW() + INTERVAL '1 month' * p_months_ahead)::DATE;
  next_watering_date DATE;
  next_fertilizing_date DATE;
  next_repotting_date DATE;
BEGIN
  -- Récupérer les informations de la plante
  SELECT * INTO plant_record 
  FROM plants 
  WHERE id = p_plant_id AND user_id = p_user_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Plant not found';
  END IF;
  
  -- Supprimer les anciens événements en attente pour cette plante
  DELETE FROM plant_events 
  WHERE plant_id = p_plant_id AND status = 'pending' AND scheduled_date >= current_date;
  
  -- Générer les événements d'arrosage
  IF plant_record.watering_frequency IS NOT NULL AND plant_record.watering_frequency > 0 THEN
    next_watering_date := COALESCE(plant_record.next_watering, current_date);
    
    WHILE next_watering_date <= end_date LOOP
      INSERT INTO plant_events (user_id, plant_id, event_type, scheduled_date)
      VALUES (p_user_id, p_plant_id, 'watering', next_watering_date)
      ON CONFLICT (plant_id, event_type, scheduled_date) DO NOTHING;
      
      next_watering_date := next_watering_date + INTERVAL '1 day' * plant_record.watering_frequency;
    END LOOP;
  END IF;
  
  -- Générer les événements de fertilisation
  IF plant_record.fertilizing_frequency IS NOT NULL AND plant_record.fertilizing_frequency > 0 THEN
    next_fertilizing_date := COALESCE(plant_record.next_fertilizing, current_date);
    
    WHILE next_fertilizing_date <= end_date LOOP
      INSERT INTO plant_events (user_id, plant_id, event_type, scheduled_date)
      VALUES (p_user_id, p_plant_id, 'fertilizing', next_fertilizing_date)
      ON CONFLICT (plant_id, event_type, scheduled_date) DO NOTHING;
      
      next_fertilizing_date := next_fertilizing_date + INTERVAL '1 day' * plant_record.fertilizing_frequency;
    END LOOP;
  END IF;
  
  -- Générer les événements de rempotage
  IF plant_record.repotting_frequency IS NOT NULL AND plant_record.repotting_frequency > 0 THEN
    next_repotting_date := COALESCE(plant_record.next_repotting, current_date + INTERVAL '1 year');
    
    WHILE next_repotting_date <= end_date LOOP
      INSERT INTO plant_events (user_id, plant_id, event_type, scheduled_date)
      VALUES (p_user_id, p_plant_id, 'repotting', next_repotting_date)
      ON CONFLICT (plant_id, event_type, scheduled_date) DO NOTHING;
      
      next_repotting_date := next_repotting_date + INTERVAL '1 month' * plant_record.repotting_frequency;
    END LOOP;
  END IF;
  
END;
$$ LANGUAGE plpgsql;

-- Fonction pour marquer un événement comme terminé et générer le suivant
CREATE OR REPLACE FUNCTION complete_plant_event(
  p_event_id UUID,
  p_user_id UUID,
  p_notes TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  event_record RECORD;
  plant_record RECORD;
  next_date DATE;
BEGIN
  -- Récupérer l'événement
  SELECT * INTO event_record 
  FROM plant_events 
  WHERE id = p_event_id AND user_id = p_user_id AND status = 'pending';
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Event not found or already completed';
  END IF;
  
  -- Marquer l'événement comme terminé
  UPDATE plant_events 
  SET status = 'completed', 
      completed_at = NOW(),
      notes = COALESCE(p_notes, notes)
  WHERE id = p_event_id;
  
  -- Mettre à jour la table plants avec la date du dernier soin
  IF event_record.event_type = 'watering' THEN
    UPDATE plants 
    SET last_watering = event_record.scheduled_date,
        next_watering = event_record.scheduled_date + INTERVAL '1 day' * watering_frequency
    WHERE id = event_record.plant_id;
  ELSIF event_record.event_type = 'fertilizing' THEN
    UPDATE plants 
    SET last_fertilizing = event_record.scheduled_date,
        next_fertilizing = event_record.scheduled_date + INTERVAL '1 day' * fertilizing_frequency
    WHERE id = event_record.plant_id;
  ELSIF event_record.event_type = 'repotting' THEN
    UPDATE plants 
    SET last_repotting = event_record.scheduled_date,
        next_repotting = event_record.scheduled_date + INTERVAL '1 month' * repotting_frequency
    WHERE id = event_record.plant_id;
  END IF;
  
  -- Régénérer les événements futurs pour cette plante
  PERFORM generate_plant_events(event_record.plant_id, p_user_id, 3);
  
END;
$$ LANGUAGE plpgsql;

-- Fonction pour nettoyer les anciens événements
CREATE OR REPLACE FUNCTION cleanup_old_events()
RETURNS VOID AS $$
BEGIN
  -- Marquer les événements en retard comme "overdue"
  UPDATE plant_events 
  SET status = 'overdue' 
  WHERE status = 'pending' 
    AND scheduled_date < NOW()::DATE - INTERVAL '1 day';
  
  -- Supprimer les événements terminés de plus de 30 jours
  DELETE FROM plant_events 
  WHERE status IN ('completed', 'cancelled') 
    AND completed_at < NOW() - INTERVAL '30 days';
    
END;
$$ LANGUAGE plpgsql;

-- Trigger pour générer automatiquement les événements quand une plante est ajoutée
CREATE OR REPLACE FUNCTION trigger_generate_events_for_new_plant()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM generate_plant_events(NEW.id, NEW.user_id, 3);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Créer le trigger
DROP TRIGGER IF EXISTS generate_events_on_plant_insert ON plants;
CREATE TRIGGER generate_events_on_plant_insert
  AFTER INSERT ON plants
  FOR EACH ROW
  EXECUTE FUNCTION trigger_generate_events_for_new_plant();