import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface CalendarTask {
  id: string;
  plant: string;
  plantId: string;
  action: string;
  date: Date;
  time: string;
  type: 'watering' | 'fertilizing' | 'repotting';
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  daysOverdue?: number;
}

interface PlantEvent {
  id: string;
  plant_id: string;
  event_type: string;
  scheduled_date: string;
  status: string;
  notes?: string;
  created_at: string;
  completed_at?: string;
  plants: {
    name: string;
  };
}

export const useCalendarData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch events from plant_events table
  const fetchEvents = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Get current date and 3 months ahead for performance
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7); // Include past week for overdue tasks
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 3);

      const { data: events, error } = await supabase
        .from('plant_events')
        .select(`
          id,
          plant_id,
          event_type,
          scheduled_date,
          status,
          notes,
          created_at,
          completed_at,
          plants:plants!plant_id (
            name
          )
        `)
        .eq('user_id', user.id)
        .gte('scheduled_date', startDate.toISOString().split('T')[0])
        .lte('scheduled_date', endDate.toISOString().split('T')[0])
        .in('status', ['pending', 'overdue'])
        .order('scheduled_date', { ascending: true });

      if (error) {
        throw error;
      }

      // Transform events to tasks
      const transformedTasks: CalendarTask[] = (events as PlantEvent[]).map(event => {
        const eventDate = new Date(event.scheduled_date);
        const today = new Date();
        const daysUntil = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        // Determine action text and time based on event type
        let action = '';
        let time = '09:00';
        
        switch (event.event_type) {
          case 'watering':
            action = 'Arrosage';
            time = '09:00';
            break;
          case 'fertilizing':
            action = 'Fertilisation';
            time = '14:00';
            break;
          case 'repotting':
            action = 'Rempotage';
            time = '16:00';
            break;
          default:
            action = event.event_type;
            time = '12:00';
        }

        // Determine priority
        let priority: 'high' | 'medium' | 'low' = 'low';
        if (event.status === 'overdue' || daysUntil < 0) {
          priority = 'high';
        } else if (daysUntil <= 1) {
          priority = 'medium';
        }

        return {
          id: event.id,
          plant: event.plants.name,
          plantId: event.plant_id,
          action,
          date: eventDate,
          time,
          type: event.event_type as 'watering' | 'fertilizing' | 'repotting',
          priority,
          completed: event.status === 'completed',
          daysOverdue: daysUntil < 0 ? Math.abs(daysUntil) : undefined
        };
      });

      setTasks(transformedTasks);
    } catch (error: unknown) {
      console.error('Error fetching plant events:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger les événements du calendrier",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  // Mark task as completed using the complete_plant_event function
  const markTaskCompleted = async (taskId: string, notes?: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase.rpc('complete_plant_event', {
        p_event_id: taskId,
        p_user_id: user.id,
        p_notes: notes
      });

      if (error) {
        throw error;
      }

      // Refresh the events
      await fetchEvents();
      
      toast({
        title: "Tâche terminée",
        description: "L'événement a été marqué comme terminé et le suivant a été programmé.",
      });

      return true;
    } catch (error: unknown) {
      console.error('Error completing plant event:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de marquer l'événement comme terminé",
      });
      return false;
    }
  };

  const getTasksForDate = (date: Date) => {
    return tasks.filter(task => 
      task.date.toDateString() === date.toDateString()
    );
  };

  const getOverdueTasks = () => {
    const today = new Date();
    return tasks.filter(task => 
      task.date < today && !task.completed
    );
  };

  const getUpcomingTasks = (days = 7) => {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);
    
    return tasks.filter(task => 
      task.date >= today && 
      task.date <= futureDate && 
      !task.completed
    ).sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return {
    tasks,
    loading,
    getTasksForDate,
    getOverdueTasks,
    getUpcomingTasks,
    markTaskCompleted,
    refreshTasks: fetchEvents
  };
};