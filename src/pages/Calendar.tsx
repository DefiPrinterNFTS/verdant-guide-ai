import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Grid3X3, List } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { useCalendarData } from "@/hooks/useCalendarData";
import { usePlants } from "@/hooks/usePlants";
const Calendar = () => {
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day' | 'list'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [completingTasks, setCompletingTasks] = useState<Set<string>>(new Set());
  
  const { tasks, getTasksForDate, refreshTasks } = useCalendarData();
  const { 
    markPlantWateredToday, 
    markPlantFertilizedToday, 
    markPlantRepottedToday 
  } = usePlants();
  
  // Fonction pour marquer une tâche comme terminée
  const markTaskCompleted = async (taskId: string) => {
    // Extraire le type et l'ID de la plante du taskId
    const [taskType, plantId] = taskId.split('-');
    
    // Ajouter l'animation de completion
    setCompletingTasks(prev => new Set(prev).add(taskId));
    
    try {
      let success = false;
      
      // Appeler la fonction appropriée selon le type de tâche
      switch (taskType) {
        case 'watering':
          success = await markPlantWateredToday(plantId);
          break;
        case 'fertilizing':
          success = await markPlantFertilizedToday(plantId);
          break;
        case 'repotting':
          success = await markPlantRepottedToday(plantId);
          break;
        default:
          console.error('Type de tâche inconnu:', taskType);
          return;
      }
      
      if (success) {
        // Attendre un peu pour l'animation puis rafraîchir les données
        setTimeout(() => {
          refreshTasks();
          setCompletingTasks(prev => {
            const newSet = new Set(prev);
            newSet.delete(taskId);
            return newSet;
          });
        }, 800);
      } else {
        // Retirer l'animation si échec
        setCompletingTasks(prev => {
          const newSet = new Set(prev);
          newSet.delete(taskId);
          return newSet;
        });
      }
    } catch (error) {
      console.error('Erreur lors de la completion de la tâche:', error);
      // Retirer l'animation en cas d'erreur
      setCompletingTasks(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
    }
  };
  
  const getTaskColor = (type: string) => {
    const colors = {
      watering: "bg-blue-500",
      fertilizing: "bg-green-500",
      rotation: "bg-orange-500",
      repotting: "bg-purple-500"
    };
    return colors[type as keyof typeof colors] || "bg-gray-500";
  };
  const getTaskEmoji = (type: string) => {
    const emojis = {
      watering: "💧",
      fertilizing: "🌱",
      rotation: "🔄",
      repotting: "🪴"
    };
    return emojis[type as keyof typeof emojis] || "📋";
  };
  const getPriorityColor = (priority: string) => {
    const colors = {
      high: "destructive",
      medium: "default",
      low: "secondary"
    };
    return colors[priority as keyof typeof colors] || "secondary";
  };
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    return days;
  };
  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        if (viewMode === 'day') {
          newDate.setDate(prev.getDate() - 1);
        } else if (viewMode === 'week') {
          newDate.setDate(prev.getDate() - 7);
        } else {
          newDate.setMonth(prev.getMonth() - 1);
        }
      } else {
        if (viewMode === 'day') {
          newDate.setDate(prev.getDate() + 1);
        } else if (viewMode === 'week') {
          newDate.setDate(prev.getDate() + 7);
        } else {
          newDate.setMonth(prev.getMonth() + 1);
        }
      }
      return newDate;
    });
  };

  const getWeekDates = (date: Date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);
    
    const week = [];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfWeek);
      dayDate.setDate(startOfWeek.getDate() + i);
      week.push(dayDate);
    }
    return week;
  };

  const formatNavigationTitle = () => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('fr-FR', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
    if (viewMode === 'week') {
      const weekDates = getWeekDates(currentDate);
      const start = weekDates[0];
      const end = weekDates[6];
      if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()} - ${end.getDate()} ${monthNames[start.getMonth()]} ${start.getFullYear()}`;
      }
      return `${start.getDate()} ${monthNames[start.getMonth()]} - ${end.getDate()} ${monthNames[end.getMonth()]} ${start.getFullYear()}`;
    }
    return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  };
  return <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Calendrier</h1>
            <p className="text-muted-foreground">
              Planifiez et suivez les soins de vos plantes
            </p>
          </div>

          {/* View Controls */}
          <div className="flex items-center space-x-2">
            <Button variant={viewMode === 'month' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('month')}>
              Mois
            </Button>
            <Button variant={viewMode === 'week' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('week')}>
              Semaine
            </Button>
            <Button variant={viewMode === 'day' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('day')}>
              Jour
            </Button>
            <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('list')}>
              <List className="h-4 w-4 mr-2" />
              Liste
            </Button>
          </div>
        </div>

        {/* Calendar Navigation */}
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <h2 className="text-xl font-semibold">
            {formatNavigationTitle()}
          </h2>
          
          <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Calendar Views */}
        {viewMode === 'month' && <Card>
            <CardContent className="p-6">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {dayNames.map(day => <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                    {day}
                  </div>)}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2">
                {getDaysInMonth(currentDate).map((date, index) => <div key={index} className={`min-h-[100px] p-2 border border-border rounded-lg ${date ? 'bg-background hover:bg-muted/50' : 'bg-muted/30'}`}>
                    {date && <>
                        <div className="text-sm font-medium mb-2">
                          {date.getDate()}
                        </div>
                        <div className="space-y-1">
                           {getTasksForDate(date).map(task => <div key={task.id} className={`text-xs p-1 rounded text-white ${getTaskColor(task.type)} ${task.completed || completingTasks.has(task.id) ? 'opacity-50 line-through' : ''} ${completingTasks.has(task.id) ? 'animate-pulse' : ''} flex items-center justify-between transition-all duration-300`}>
                               <span>{getTaskEmoji(task.type)} {task.action}</span>
                               {!task.completed && !completingTasks.has(task.id) && <button 
                                 onClick={() => markTaskCompleted(task.id)}
                                 className="ml-1 text-white hover:bg-white/20 rounded px-1 transition-colors"
                                 title="Marquer comme terminé"
                               >
                                 ✓
                               </button>}
                               {completingTasks.has(task.id) && <span className="ml-1 text-xs">⏳</span>}
                             </div>)}
                        </div>
                      </>}
                  </div>)}
              </div>
            </CardContent>
          </Card>}

        {viewMode === 'week' && <Card>
            <CardContent className="p-6">
              {/* Week Header */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {getWeekDates(currentDate).map((date, index) => (
                  <div key={index} className="text-center">
                    <div className="text-sm font-medium text-muted-foreground">
                      {dayNames[index]}
                    </div>
                    <div className="text-lg font-semibold">
                      {date.getDate()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Week Grid */}
              <div className="grid grid-cols-7 gap-2">
                {getWeekDates(currentDate).map((date, index) => (
                  <div key={index} className="min-h-[200px] p-2 border border-border rounded-lg bg-background">
                    <div className="space-y-2">
                      {getTasksForDate(date).map(task => (
                         <div key={task.id} className={`text-xs p-2 rounded text-white ${getTaskColor(task.type)} ${task.completed || completingTasks.has(task.id) ? 'opacity-50 line-through' : ''} ${completingTasks.has(task.id) ? 'animate-pulse' : ''} transition-all duration-300`}>
                           <div className="flex items-center justify-between mb-1">
                             <span>{getTaskEmoji(task.type)} {task.action}</span>
                             {!task.completed && !completingTasks.has(task.id) && <button 
                               onClick={() => markTaskCompleted(task.id)}
                               className="text-white hover:bg-white/20 rounded px-1 transition-colors"
                               title="Marquer comme terminé"
                             >
                               ✓
                             </button>}
                             {completingTasks.has(task.id) && <span className="text-xs">⏳</span>}
                           </div>
                          <div className="text-xs opacity-80">{task.plant}</div>
                          <div className="text-xs opacity-80">{task.time}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>}

        {viewMode === 'day' && <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {getTasksForDate(currentDate).length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    Aucune tâche prévue pour cette journée
                  </div>
                ) : (
                  getTasksForDate(currentDate).map(task => (
                     <div key={task.id} className={`p-4 rounded-lg border ${task.completed || completingTasks.has(task.id) ? 'opacity-50' : ''} ${completingTasks.has(task.id) ? 'animate-pulse' : ''} transition-all duration-300`}>
                       <div className="flex items-center justify-between">
                         <div className="flex items-center space-x-4">
                           <div className={`w-4 h-4 rounded ${getTaskColor(task.type)}`}></div>
                           <div>
                             <div className="flex items-center space-x-2">
                               <span className="text-lg">{getTaskEmoji(task.type)}</span>
                               <h3 className="font-medium">{task.action}</h3>
                               <Badge variant={getPriorityColor(task.priority) as 'default' | 'secondary' | 'destructive' | 'outline'}>
                                 {task.priority === 'high' ? 'Urgent' : task.priority === 'medium' ? 'Important' : 'Normal'}
                               </Badge>
                               {(task.completed || completingTasks.has(task.id)) && <Badge variant="outline" className="text-success">
                                   {completingTasks.has(task.id) ? 'En cours...' : 'Terminé'}
                                 </Badge>}
                             </div>
                             <p className="text-muted-foreground">{task.plant}</p>
                             <p className="text-sm text-muted-foreground">{task.time}</p>
                           </div>
                         </div>
                         {!task.completed && !completingTasks.has(task.id) && (
                           <Button 
                             size="sm" 
                             variant="outline"
                             onClick={() => markTaskCompleted(task.id)}
                           >
                             Marquer terminé
                           </Button>
                         )}
                         {completingTasks.has(task.id) && (
                           <Button size="sm" variant="outline" disabled>
                             ⏳ En cours...
                           </Button>
                         )}
                       </div>
                     </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>}

        {viewMode === 'list' && <div className="space-y-4">
            {tasks.sort((a, b) => a.date.getTime() - b.date.getTime()).map(task => <Card key={task.id} className={`${completingTasks.has(task.id) ? 'animate-pulse opacity-50' : ''} transition-all duration-300`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">{getTaskEmoji(task.type)}</div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium">{task.plant}</h3>
                            <Badge variant={getPriorityColor(task.priority) as 'default' | 'secondary' | 'destructive' | 'outline'}>
                              {task.priority === 'high' ? 'Urgent' : task.priority === 'medium' ? 'Important' : 'Normal'}
                            </Badge>
                            {(task.completed || completingTasks.has(task.id)) && <Badge variant="outline" className="text-success">
                                {completingTasks.has(task.id) ? 'En cours...' : 'Terminé'}
                              </Badge>}
                          </div>
                          <p className="text-muted-foreground">{task.action}</p>
                          <p className="text-sm text-muted-foreground">
                            {task.date.toLocaleDateString('fr-FR')} à {task.time}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        {!task.completed && !completingTasks.has(task.id) && <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => markTaskCompleted(task.id)}
                          >
                            Marquer terminé
                          </Button>}
                        {completingTasks.has(task.id) && <Button size="sm" variant="outline" disabled>
                            ⏳ En cours...
                          </Button>}
                        <Button size="sm" variant="ghost">
                          Reporter
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>)}
          </div>}

        {/* Legend */}
        <Card>
          <CardHeader>
            <CardTitle>Légende</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-sm">💧 Arrosage</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-sm">🌱 Fertilisation</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-orange-500 rounded"></div>
                <span className="text-sm">🔄 Rotation</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-purple-500 rounded"></div>
                <span className="text-sm">🪴 Rempotage</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>;
};
export default Calendar;