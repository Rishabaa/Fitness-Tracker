import React from 'react';
import { Lightbulb, Award, Target, Star, Heart, Zap } from 'lucide-react';

const Motivation = ({ userData }) => {
  const dailyTip = {
    title: "Stay Hydrated",
    content: "Drinking water before meals can help you feel fuller and eat less. Aim for 8 glasses daily!",
    icon: "💧"
  };

  const badges = [
    { name: "7-Day Streak", icon: "🔥", color: "from-orange-400 to-red-500", earned: true },
    { name: "Goal Crusher", icon: "🎯", color: "from-blue-400 to-purple-500", earned: true },
    { name: "Water Master", icon: "💧", color: "from-cyan-400 to-blue-500", earned: true },
    { name: "Fitness Guru", icon: "💪", color: "from-green-400 to-emerald-500", earned: false },
    { name: "Early Bird", icon: "🌅", color: "from-yellow-400 to-orange-500", earned: false },
    { name: "Social Butterfly", icon: "🦋", color: "from-pink-400 to-rose-500", earned: false }
  ];

  const goals = [
    { name: "Lose 5kg", progress: 60, target: "5kg", current: "3kg", icon: "⚖️" },
    { name: "Run 5K", progress: 80, target: "5km", current: "4km", icon: "🏃‍♂️" },
    { name: "Daily Meditation", progress: 100, target: "7 days", current: "7 days", icon: "🧘‍♀️" }
  ];

  return (
    <div className="space-y-6">
      {/* Daily Tip */}
      <div className="glass-card p-6">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center text-2xl">
            {dailyTip.icon}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Daily Tip</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{dailyTip.content}</p>
            <div className="flex items-center space-x-2 mt-3">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-gray-500">Tip #{Math.floor(Math.random() * 100) + 1}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Your Badges</h3>
        <div className="grid grid-cols-3 gap-3">
          {badges.map((badge, index) => (
            <div key={index} className="text-center">
              <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center text-xl ${
                badge.earned 
                  ? `bg-gradient-to-br ${badge.color} shadow-lg` 
                  : 'bg-gray-200 text-gray-400'
              }`}>
                {badge.icon}
              </div>
              <p className={`text-xs font-medium ${
                badge.earned ? 'text-gray-800' : 'text-gray-400'
              }`}>
                {badge.name}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            {badges.filter(b => b.earned).length} of {badges.length} badges earned
          </p>
        </div>
      </div>

      {/* Goal Reminders */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Goal Progress</h3>
        <div className="space-y-4">
          {goals.map((goal, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{goal.icon}</span>
                  <span className="font-medium text-gray-700">{goal.name}</span>
                </div>
                <span className="text-sm text-gray-600">
                  {goal.current} / {goal.target}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    goal.progress === 100 
                      ? 'bg-gradient-to-r from-green-400 to-emerald-500' 
                      : 'bg-gradient-to-r from-blue-400 to-purple-500'
                  }`}
                  style={{ width: `${goal.progress}%` }}
                ></div>
              </div>
              
              {goal.progress === 100 && (
                <div className="flex items-center space-x-2 text-green-600">
                  <Star className="w-4 h-4" />
                  <span className="text-sm font-medium">Goal Achieved!</span>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <button className="w-full mt-4 btn-secondary">
          <Target className="w-4 h-4 mr-2" />
          Set New Goal
        </button>
      </div>

      {/* Motivation Quote */}
      <div className="glass-card p-6 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <blockquote className="text-gray-700 italic mb-3">
          "The only bad workout is the one that didn't happen."
        </blockquote>
        <p className="text-sm text-gray-600">- Unknown</p>
      </div>
    </div>
  );
};

export default Motivation;

