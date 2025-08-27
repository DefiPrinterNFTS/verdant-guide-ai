# Installation de la nouvelle architecture Calendrier

## Vue d'ensemble
Cette mise à jour remplace le système de calendrier basé sur les champs `next_*` de la table `plants` par une table `plant_events` dédiée qui gère les événements récurrents.

## Étapes d'installation

### 1. Créer la table plant_events
1. Ouvrez votre dashboard Supabase : https://supabase.com/dashboard/project/mzvtzcbwxoejlvaysxcj/
2. Allez dans l'onglet **SQL Editor**
3. Copiez et collez le contenu de `create_events_table.sql`
4. Cliquez sur **Run** pour exécuter le script

### 2. Créer les fonctions de gestion des événements
1. Dans le **SQL Editor**, créez une nouvelle requête
2. Copiez et collez le contenu de `create_events_functions.sql`
3. Cliquez sur **Run** pour exécuter le script

### 3. Peupler les événements initiaux
1. Dans le **SQL Editor**, créez une nouvelle requête
2. Copiez et collez le contenu de `populate_initial_events.sql`
3. Cliquez sur **Run** pour exécuter le script

### 4. Vérifier l'installation
Exécutez cette requête pour vérifier que tout fonctionne :

```sql
-- Vérifier la table et les données
SELECT 
  pe.event_type,
  pe.status,
  COUNT(*) as count,
  MIN(pe.scheduled_date) as earliest_date,
  MAX(pe.scheduled_date) as latest_date
FROM plant_events pe 
GROUP BY pe.event_type, pe.status
ORDER BY pe.event_type, pe.status;

-- Vérifier les fonctions
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name IN (
  'generate_plant_events', 
  'complete_plant_event', 
  'cleanup_old_events'
) 
AND routine_schema = 'public';
```

## Nouvelles fonctionnalités

### Architecture
- **Table `plant_events`** : Stockage des événements individuels avec récurrence
- **Événements automatiques** : Génération automatique des 3 prochains mois d'événements
- **Gestion des états** : pending, completed, overdue, cancelled
- **Sécurité RLS** : Chaque utilisateur ne voit que ses propres événements

### Fonctions disponibles
- `generate_plant_events(plant_id, user_id, months_ahead)` - Génère les événements futurs
- `complete_plant_event(event_id, user_id, notes)` - Marque un événement terminé et génère le suivant
- `cleanup_old_events()` - Nettoie les anciens événements

### Triggers automatiques
- Génération automatique d'événements lors de l'ajout d'une nouvelle plante

## Migration des données
Le script `populate_initial_events.sql` utilise les données existantes des champs `next_*` pour créer les premiers événements. Les anciennes données ne sont pas supprimées pour assurer la compatibilité.

## Résolution de problèmes

### Erreur "function does not exist"
Assurez-vous d'avoir exécuté `create_events_functions.sql` avant `populate_initial_events.sql`.

### Aucun événement généré
Vérifiez que vos plantes ont des fréquences définies (`watering_frequency`, etc.).

### Erreurs RLS
Vérifiez que l'utilisateur est bien authentifié et que les politiques RLS sont correctement configurées.