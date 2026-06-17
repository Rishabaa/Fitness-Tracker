import React, { useState } from 'react';
import { Plus, Dumbbell, Utensils, Droplets, Trophy, Calendar } from 'lucide-react';

const QuickActions = ({ updateUserData }) => {
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [showMealModal, setShowMealModal] = useState(false);

  const quickActions = [
    {
      icon: <Dumbbell className="w-6 h-6" />,
      label: 'Log Workout',
      description: 'Record your exercise session',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-100',
      onClick: () => setShowWorkoutModal(true)
    },
    {
      icon: <Utensils className="w-6 h-6" />,
      label: 'Add Meal',
      description: 'Track your nutrition',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-100',
      onClick: () => setShowMealModal(true)
    },
    {
      icon: <Droplets className="w-6 h-6" />,
      label: 'Add Water',
      description: 'Stay hydrated',
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-100',
      onClick: () => updateUserData('waterIntake', Math.min(8, (updateUserData.waterIntake || 0) + 1))
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      label: 'Join Challenge',
      description: 'Compete with friends',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-100',
      onClick: () => {}
    }
  ];

  const workoutTypes = [
    { name: 'Cardio', icon: '🏃‍♂️', duration: '30 min' },
    { name: 'Strength', icon: '💪', duration: '45 min' },
    { name: 'Yoga', icon: '🧘‍♀️', duration: '60 min' },
    { name: 'HIIT', icon: '⚡', duration: '25 min' }
  ];

  const mealTypes = [
    { name: 'Breakfast', icon: '🍳', calories: '350 cal' },
    { name: 'Lunch', icon: '🥗', calories: '450 cal' },
    { name: 'Dinner', icon: '🍽️', calories: '500 cal' },
    { name: 'Snack', icon: '🍎', calories: '150 cal' }
  ];

  return (
    <div className="glass-card p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className="group p-4 rounded-xl bg-white/50 hover:bg-white/70 transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-white/30"
          >
            <div className={`w-12 h-12 mx-auto mb-3 rounded-lg ${action.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
              <div className="text-gray-600">
                {action.icon}
              </div>
            </div>
            <h3 className="font-semibold text-gray-800 text-sm mb-1">{action.label}</h3>
            <p className="text-xs text-gray-600">{action.description}</p>
          </button>
        ))}
      </div>

      {/* Workout Modal */}
      {showWorkoutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Log Workout</h3>
              <button 
                onClick={() => setShowWorkoutModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-3">
              {workoutTypes.map((workout, index) => (
                <button
                  key={index}
                  className="w-full p-3 text-left rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{workout.icon}</span>
                    <div>
                      <p className="font-medium text-gray-800">{workout.name}</p>
                      <p className="text-sm text-gray-600">{workout.duration}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <button className="w-full mt-4 btn-primary">
              Start Workout
            </button>
          </div>
        </div>
      )}

      {/* Meal Modal */}
      {showMealModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Add Meal</h3>
              <button 
                onClick={() => setShowMealModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-3">
              {mealTypes.map((meal, index) => (
                <button
                  key={index}
                  className="w-full p-3 text-left rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{meal.icon}</span>
                    <div>
                      <p className="font-medium text-gray-800">{meal.name}</p>
                      <p className="text-sm text-gray-600">{meal.calories}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <button className="w-full mt-4 btn-primary">
              Log Meal
            </button>
          </div>
        </div>
      )}

      {/* Upcoming Schedule */}
      <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
        <div className="flex items-center space-x-3 mb-3">
          <Calendar className="w-5 h-5 text-indigo-600" />
          <h4 className="font-semibold text-gray-800">Upcoming Schedule</h4>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Today 6:00 PM</span>
            <span className="font-medium text-gray-800">Strength Training</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Tomorrow 7:00 AM</span>
            <span className="font-medium text-gray-800">Morning Cardio</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickActions;

