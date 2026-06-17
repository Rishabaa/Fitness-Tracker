import React from 'react';
import { TrendingUp, Flame, Clock, Droplets, Target, Zap } from 'lucide-react';

const DailySummary = ({ userData, updateUserData }) => {
  const metrics = [
    {
      icon: <TrendingUp className="w-6 h-6" />,
      label: 'Steps',
      value: userData.steps,
      target: userData.targetSteps,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600',
      unit: 'steps'
    },
    {
      icon: <Flame className="w-6 h-6" />,
      label: 'Calories',
      value: userData.calories,
      target: userData.targetCalories,
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-600',
      unit: 'cal'
    },
    {
      icon: <Clock className="w-6 h-6" />,
      label: 'Active Minutes',
      value: userData.activeMinutes,
      target: userData.targetActiveMinutes,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600',
      unit: 'min'
    },
    {
      icon: <Droplets className="w-6 h-6" />,
      label: 'Water Intake',
      value: userData.waterIntake,
      target: userData.targetWater,
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-100',
      textColor: 'text-cyan-600',
      unit: 'cups'
    }
  ];

  const addWater = () => {
    if (userData.waterIntake < userData.targetWater) {
      updateUserData('waterIntake', userData.waterIntake + 1);
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'from-green-400 to-emerald-500';
    if (percentage >= 75) return 'from-blue-400 to-blue-500';
    if (percentage >= 50) return 'from-yellow-400 to-orange-500';
    return 'from-red-400 to-red-500';
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Daily Summary</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Zap className="w-4 h-4 text-yellow-500" />
          <span>Today's Progress</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {metrics.map((metric, index) => {
          const percentage = Math.round((metric.value / metric.target) * 100);
          const progressColor = getProgressColor(percentage);
          
          return (
            <div key={index} className="group p-4 rounded-xl bg-white/50 hover:bg-white/70 transition-all duration-300 border border-white/30 hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-xl ${metric.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                    <div className={metric.textColor}>
                      {metric.icon}
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{metric.label}</p>
                    <p className="text-sm text-gray-500">
                      {metric.value} / {metric.target} {metric.unit}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${progressColor} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                    {percentage}%
                  </div>
                </div>
              </div>
              
              {/* Enhanced Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>Progress</span>
                  <span className="font-medium">{percentage}% Complete</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-r ${progressColor} rounded-full transition-all duration-700 ease-out shadow-sm`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Section */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Quick Actions</h3>
            <p className="text-sm text-gray-600">Stay on track with your daily goals</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={addWater}
              disabled={userData.waterIntake >= userData.targetWater}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2 ${
                userData.waterIntake >= userData.targetWater
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-cyan-500 hover:bg-cyan-600 text-white transform hover:scale-105 shadow-lg'
              }`}
            >
              <Droplets className="w-4 h-4" />
              <span>Add Water</span>
            </button>
            
            <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg">
              <Target className="w-4 h-4 inline mr-2" />
              Log Activity
            </button>
          </div>
        </div>
        
        {/* Daily Goal Status */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-sm font-medium text-gray-700">Steps Goal</p>
            <p className={`text-lg font-bold ${userData.steps >= userData.targetSteps ? 'text-green-600' : 'text-gray-600'}`}>
              {userData.steps >= userData.targetSteps ? 'Achieved!' : `${userData.targetSteps - userData.steps} left`}
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-orange-100 rounded-full flex items-center justify-center">
              <Flame className="w-6 h-6 text-orange-600" />
            </div>
            <p className="text-sm font-medium text-gray-700">Calorie Goal</p>
            <p className={`text-lg font-bold ${userData.calories >= userData.targetCalories ? 'text-green-600' : 'text-gray-600'}`}>
              {userData.calories >= userData.targetCalories ? 'Achieved!' : `${userData.targetCalories - userData.calories} left`}
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-cyan-100 rounded-full flex items-center justify-center">
              <Droplets className="w-6 h-6 text-cyan-600" />
            </div>
            <p className="text-sm font-medium text-gray-700">Water Goal</p>
            <p className={`text-lg font-bold ${userData.waterIntake >= userData.targetWater ? 'text-green-600' : 'text-gray-600'}`}>
              {userData.waterIntake >= userData.targetWater ? 'Achieved!' : `${userData.targetWater - userData.waterIntake} left`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailySummary;
