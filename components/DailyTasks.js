import React, { useState, useEffect } from 'react';
import { CheckCircle, Circle, Target, Trophy, RefreshCw } from 'lucide-react';
import { getTodayTasks, toggleTaskCompletion, testConnection } from '../services/dailyTasks';

const DailyTasks = ({ goalData }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [waterIntake, setWaterIntake] = useState(0);

  // Load water intake
  useEffect(() => {
    const savedWater = localStorage.getItem('ft_daily_water');
    setWaterIntake(savedWater ? parseInt(savedWater) : 0);
  }, []);

  // Listen for water intake changes
  useEffect(() => {
    const handleWaterUpdate = () => {
      const savedWater = localStorage.getItem('ft_daily_water');
      setWaterIntake(savedWater ? parseInt(savedWater) : 0);
    };

    // Listen for storage changes (when water is updated from Dashboard)
    window.addEventListener('storage', handleWaterUpdate);
    
    // Also check periodically for updates within the same tab
    const interval = setInterval(handleWaterUpdate, 1000);
    
    return () => {
      window.removeEventListener('storage', handleWaterUpdate);
      clearInterval(interval);
    };
  }, []);

  // Load tasks from backend
  useEffect(() => {
    loadTasks();
  }, [goalData]);

  // Reload tasks when water intake changes or nutrition/workouts are added
  useEffect(() => {
    const handleStorageChange = () => {
      loadTasks(); // Reload tasks to check if water/nutrition/workout tasks can now be completed
    };
    
    const handleNutritionAdded = () => {
      loadTasks(); // Reload tasks when nutrition is added
    };
    
    const handleWorkoutAdded = () => {
      loadTasks(); // Reload tasks when workout is added
    };
    
    window.addEventListener('storage', handleStorageChange);
    // Also listen for custom events when nutrition/workouts are added
    window.addEventListener('nutritionAdded', handleNutritionAdded);
    window.addEventListener('workoutAdded', handleWorkoutAdded);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('nutritionAdded', handleNutritionAdded);
      window.removeEventListener('workoutAdded', handleWorkoutAdded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - we want this to set up listeners once

  const loadTasks = async () => {
    try {
      setLoading(true);
      
      // Test API connection first (non-blocking - if it fails, we still try to load tasks)
      try {
        await testConnection();
        console.log('API connection successful');
      } catch (error) {
        // Only show alert if it's a real connection error
        if (error.message.includes('Cannot connect to server')) {
          console.error('API connection failed:', error);
          alert('Cannot connect to server. Please make sure the backend is running.');
          return;
        }
        // For other errors, log but continue
        console.warn('API test had issues, but continuing:', error.message);
      }
      
      const tasksData = await getTodayTasks();
      setTasks(Array.isArray(tasksData) ? tasksData : []);
    } catch (error) {
      console.error('Failed to load tasks:', error);
      setTasks([]);
      // Don't show alert if tasks are just empty - this is normal if no tasks exist yet
      if (error.message && !error.message.includes('Cannot connect')) {
        alert('Failed to load tasks. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle task completion
  const toggleTask = async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Prevent checking water task if user hasn't drunk 8 glasses
    if (task.taskId === 'water_intake' && waterIntake < 8) {
      alert(`You need to drink at least 8 glasses of water first! You've currently drunk ${waterIntake} glasses.`);
      return;
    }

    try {
      await toggleTaskCompletion(taskId);
      // Reload tasks to get updated state
      await loadTasks();
    } catch (error) {
      console.error('Failed to toggle task:', error);
      alert('Failed to update task. Please try again.');
    }
  };


  // Get category color
  const getCategoryColor = (category) => {
    const colors = {
      nutrition: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      exercise: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      hydration: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300',
      lifestyle: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
    };
    return colors[category] || 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300';
  };

  // Calculate completion percentage and total points
  const completedTasks = tasks.filter(task => task.completed);
  const completionPercentage = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;
  const totalPoints = completedTasks.reduce((sum, task) => sum + task.points, 0);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold flex items-center">
          <Target className="w-5 h-5 mr-2 text-blue-500" />
          Daily Tasks
        </h3>
        <div className="flex items-center space-x-4">
          <button 
            onClick={loadTasks}
            disabled={loading}
            className="p-2 text-gray-500 hover:text-blue-600 disabled:opacity-50"
            title="Refresh tasks"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="text-right">
            <div className="text-sm text-gray-500 dark:text-gray-400">Progress</div>
            <div className="text-lg font-bold text-blue-600">{Math.round(completionPercentage)}%</div>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${completionPercentage}%` }}
        ></div>
      </div>

      {/* Points display */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center text-yellow-600">
          <Trophy className="w-4 h-4 mr-1" />
          <span className="text-sm font-medium">{totalPoints} points today</span>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {completedTasks.length}/{tasks.length} completed
        </div>
      </div>

      {/* Tasks list */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-4">
            <div className="text-gray-500 dark:text-gray-400">Loading tasks...</div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-4">
            <div className="text-gray-500 dark:text-gray-400">No tasks available today</div>
          </div>
        ) : (
          tasks.map((task) => {
            const isCompleted = task.completed;
            const isWaterTask = task.taskId === 'water_intake';
            const isNutritionTask = task.taskId === 'log_food' || task.taskId === 'track_meals' || task.taskId === 'track_calories';
            const isWorkoutTask = task.taskId === 'workout';
            const isCardioTask = task.taskId === 'cardio_workout' || task.taskId === 'cardio_45min';
            const isStrengthTask = task.taskId === 'strength_training' || task.taskId === 'mixed_exercise';
            
            // Check if task can be completed (from backend or local check)
            const canComplete = task.canComplete !== undefined ? task.canComplete : true;
            const isDisabled = !canComplete && !isCompleted;
            
            // Get appropriate message for disabled tasks
            let disabledMessage = '';
            if (isDisabled) {
              if (isWaterTask) {
                disabledMessage = ' - Update water intake first!';
              } else if (isNutritionTask) {
                disabledMessage = ' - Log meals in Nutrition tab first!';
              } else if (isWorkoutTask) {
                disabledMessage = ' - Log workout in Workouts tab first!';
              } else if (isCardioTask) {
                disabledMessage = ' - Log cardio workout first!';
              } else if (isStrengthTask) {
                disabledMessage = ' - Log strength training workout first!';
              }
            }
            
            return (
              <div
                key={task.id}
                onClick={() => !isDisabled && toggleTask(task.id)}
                className={`flex items-center p-3 rounded-lg transition-colors ${
                  isCompleted 
                    ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 cursor-pointer' 
                    : isDisabled
                      ? 'bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 cursor-not-allowed opacity-60'
                      : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'
                }`}
              >
                <div className="flex-shrink-0 mr-3">
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Circle className={`w-5 h-5 ${isDisabled ? 'text-gray-300' : 'text-gray-400'}`} />
                  )}
                </div>
                
                <div className="flex-1">
                  <div className={`font-medium ${
                    isCompleted 
                      ? 'text-green-700 dark:text-green-300 line-through' 
                      : isDisabled
                        ? 'text-gray-400 dark:text-gray-500'
                        : 'text-gray-900 dark:text-white'
                  }`}>
                    {task.title}
                    {isWaterTask && !isCompleted && (
                      <span className={`text-xs ml-2 ${isDisabled ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>
                        ({waterIntake}/8 glasses)
                      </span>
                    )}
                    {!isCompleted && disabledMessage && (
                      <span className="text-xs ml-2 text-red-600 dark:text-red-400">
                        {disabledMessage}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(task.category)}`}>
                      {task.category}
                    </span>
                    <span className={`text-xs font-medium ${
                      isDisabled ? 'text-gray-400' : 'text-yellow-600'
                    }`}>
                      +{task.points} pts
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {completionPercentage === 100 && (
        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
          <div className="flex items-center text-yellow-700 dark:text-yellow-300">
            <Trophy className="w-4 h-4 mr-2" />
            <span className="font-medium">🎉 All tasks completed! Great job!</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyTasks;
