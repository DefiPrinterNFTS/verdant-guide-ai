-- Script pour générer les événements initiaux pour toutes les plantes existantes

-- Générer les événements pour toutes les plantes existantes
DO $$
DECLARE
  plant_record RECORD;
BEGIN
  FOR plant_record IN 
    SELECT id, user_id FROM plants 
  LOOP
    PERFORM generate_plant_events(plant_record.id, plant_record.user_id, 3);
  END LOOP;
END $$;

-- Vérifier le nombre d'événements générés
SELECT 
  event_type,
  status,
  COUNT(*) as count,
  MIN(scheduled_date) as earliest_date,
  MAX(scheduled_date) as latest_date
FROM plant_events 
GROUP BY event_type, status
ORDER BY event_type, status;