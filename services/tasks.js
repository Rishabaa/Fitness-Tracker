const STORAGE_KEY = 'ft_daily_tasks';

// BMI-based task templates
const getBMITasks = (bmi) => {
  if (bmi < 18.5) {
    return [
      { id: 'eat_protein', title: 'Eat protein-rich foods in every meal', category: 'nutrition' },
      { id: 'strength_training', title: 'Complete strength training workout', category: 'exercise' },
      { id: 'healthy_fats', title: 'Include healthy fats (nuts, avocados)', category: 'nutrition' },
      { id: 'track_calories', title: 'Track daily calorie intake', category: 'nutrition' },
      { id: 'hydrate', title: 'Drink 8+ glasses of water', category: 'hydration' }
    ];
  } else if (bmi >= 18.5 && bmi < 25) {
    return [
      { id: 'balanced_meal', title: 'Eat a balanced meal with all food groups', category: 'nutrition' },
      { id: 'cardio_workout', title: 'Complete 30 minutes of cardio', category: 'exercise' },
      { id: 'strength_training', title: 'Do strength training exercises', category: 'exercise' },
      { id: 'track_meals', title: 'Log all meals and snacks', category: 'nutrition' },
      { id: 'hydrate', title: 'Drink 8+ glasses of water', category: 'hydration' }
    ];
  } else if (bmi >= 25 && bmi < 30) {
    return [
      { id: 'calorie_deficit', title: 'Stay within calorie deficit goal', category: 'nutrition' },
      { id: 'cardio_workout', title: 'Complete 45 minutes of cardio', category: 'exercise' },
      { id: 'strength_training', title: 'Do strength training to preserve muscle', category: 'exercise' },
      { id: 'track_food', title: 'Track all food intake meticulously', category: 'nutrition' },
      { id: 'hydrate', title: 'Drink 8+ glasses of water', category: 'hydration' }
    ];
  } else {
    return [
      { id: 'portion_control', title: 'Practice portion control at meals', category: 'nutrition' },
      { id: 'low_impact', title: 'Do 30 minutes of low-impact exercise', category: 'exercise' },
      { id: 'mindful_eating', title: 'Practice mindful eating', category: 'nutrition' },
      { id: 'track_food', title: 'Log all food intake', category: 'nutrition' },
      { id: 'hydrate', title: 'Drink 8+ glasses of water', category: 'hydration' }
    ];
  }
};

// Get today's date in YYYY-MM-DD format
const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};

// Initialize daily tasks based on BMI
export const initializeDailyTasks = (bmi) => {
  const today = getTodayString();
  const existingTasks = getDailyTasks();
  
  // If tasks already exist for today, return them
  if (existingTasks.date === today) {
    return existingTasks;
  }
  
  // Create new tasks for today
  const bmiTasks = getBMITasks(bmi);
  const newTasks = {
    date: today,
    tasks: bmiTasks.map(task => ({
      ...task,
      completed: false,
      completedAt: null,
      notes: ''
    })),
    streak: calculateStreak()
  };
  
  saveDailyTasks(newTasks);
  return newTasks;
};

// Get current daily tasks
export const getDailyTasks = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    
    const parsed = JSON.parse(stored);
    const today = getTodayString();
    
    // If stored tasks are not for today, initialize new ones
    if (parsed.date !== today) {
      return null;
    }
    
    return parsed;
  } catch (error) {
    console.error('Error loading daily tasks:', error);
    return null;
  }
};

// Save daily tasks
export const saveDailyTasks = (tasks) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Error saving daily tasks:', error);
  }
};

// Complete a task
export const completeTask = (taskId, notes = '') => {
  const dailyTasks = getDailyTasks();
  if (!dailyTasks) return false;
  
  const updatedTasks = {
    ...dailyTasks,
    tasks: dailyTasks.tasks.map(task => 
      task.id === taskId 
        ? { 
            ...task, 
            completed: true, 
            completedAt: new Date().toISOString(),
            notes 
          }
        : task
    )
  };
  
  saveDailyTasks(updatedTasks);
  return true;
};

// Update task notes
export const updateTaskNotes = (taskId, notes) => {
  const dailyTasks = getDailyTasks();
  if (!dailyTasks) return false;
  
  const updatedTasks = {
    ...dailyTasks,
    tasks: dailyTasks.tasks.map(task => 
      task.id === taskId 
        ? { ...task, notes }
        : task
    )
  };
  
  saveDailyTasks(updatedTasks);
  return true;
};

// Calculate current streak
export const calculateStreak = () => {
  const streakKey = 'ft_task_streak';
  const lastCompletedKey = 'ft_last_task_completion';
  
  try {
    const lastCompleted = localStorage.getItem(lastCompletedKey);
    const today = getTodayString();
    
    if (!lastCompleted) {
      return 0;
    }
    
    const lastDate = new Date(lastCompleted);
    const todayDate = new Date(today);
    const diffTime = todayDate - lastDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      // Consecutive day, increment streak
      const currentStreak = parseInt(localStorage.getItem(streakKey) || '0') + 1;
      localStorage.setItem(streakKey, currentStreak.toString());
      localStorage.setItem(lastCompletedKey, today);
      return currentStreak;
    } else if (diffDays === 0) {
      // Same day, return current streak
      return parseInt(localStorage.getItem(streakKey) || '0');
    } else {
      // Streak broken, reset to 1
      localStorage.setItem(streakKey, '1');
      localStorage.setItem(lastCompletedKey, today);
      return 1;
    }
  } catch (error) {
    console.error('Error calculating streak:', error);
    return 0;
  }
};

// Check if all tasks are completed today
export const areAllTasksCompleted = () => {
  const dailyTasks = getDailyTasks();
  if (!dailyTasks) return false;
  
  return dailyTasks.tasks.every(task => task.completed);
};

// Get completed tasks for goals/achievements page
export const getCompletedTasks = () => {
  try {
    const completedKey = 'ft_completed_tasks_history';
    const stored = localStorage.getItem(completedKey);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading completed tasks:', error);
    return [];
  }
};

// Save completed task to history
export const saveCompletedTaskToHistory = (task) => {
  try {
    const completedKey = 'ft_completed_tasks_history';
    const existing = getCompletedTasks();
    const updated = [...existing, {
      ...task,
      completedDate: getTodayString(),
      completedAt: new Date().toISOString()
    }];
    localStorage.setItem(completedKey, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving completed task to history:', error);
  }
};
