import { useState, useEffect, useCallback } from 'react';
import { usePlants } from './usePlants';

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

export const useCalendarData = () => {
  const { plants } = usePlants();
  const [tasks, setTasks] = useState<CalendarTask[]>([]);

  useEffect(() => {
    generateTasksFromPlants();
  }, [plants]);

  const generateTasksFromPlants = useCallback(() => {
    const generatedTasks: CalendarTask[] = [];
    const today = new Date();

    plants.forEach((plant) => {
      // Tâches d'arrosage
      if (plant.next_watering) {
        const wateringDate = new Date(plant.next_watering);
        const daysUntil = Math.ceil((wateringDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        generatedTasks.push({
          id: `watering-${plant.id}`,
          plant: plant.name,
          plantId: plant.id,
          action: 'Arrosage',
          date: wateringDate,
          time: '09:00',
          type: 'watering',
          priority: daysUntil < 0 ? 'high' : daysUntil <= 1 ? 'medium' : 'low',
          completed: false,
          daysOverdue: daysUntil < 0 ? Math.abs(daysUntil) : undefined
        });
      }

      // Tâches de fertilisation
      if (plant.next_fertilizing) {
        const fertilizingDate = new Date(plant.next_fertilizing);
        const daysUntil = Math.ceil((fertilizingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        generatedTasks.push({
          id: `fertilizing-${plant.id}`,
          plant: plant.name,
          plantId: plant.id,
          action: 'Fertilisation',
          date: fertilizingDate,
          time: '14:00',
          type: 'fertilizing',
          priority: daysUntil < 0 ? 'high' : daysUntil <= 2 ? 'medium' : 'low',
          completed: false,
          daysOverdue: daysUntil < 0 ? Math.abs(daysUntil) : undefined
        });
      }

      // Tâches de rempotage
      if (plant.next_repotting) {
        const repottingDate = new Date(plant.next_repotting);
        const daysUntil = Math.ceil((repottingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        generatedTasks.push({
          id: `repotting-${plant.id}`,
          plant: plant.name,
          plantId: plant.id,
          action: 'Rempotage',
          date: repottingDate,
          time: '16:00',
          type: 'repotting',
          priority: daysUntil < 0 ? 'high' : daysUntil <= 7 ? 'medium' : 'low',
          completed: false,
          daysOverdue: daysUntil < 0 ? Math.abs(daysUntil) : undefined
        });
      }
    });

    setTasks(generatedTasks);
  }, [plants]);

  const markTaskCompleted = (taskId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, completed: true } : task
    ));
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

  return {
    tasks,
    getTasksForDate,
    getOverdueTasks,
    getUpcomingTasks,
    markTaskCompleted,
    refreshTasks: generateTasksFromPlants
  };
};