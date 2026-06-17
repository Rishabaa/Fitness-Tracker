import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingDown, Target, Zap } from 'lucide-react';

const ProgressOverview = ({ userData }) => {
  const chartData = userData.weeklyData.map((weight, index) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
    weight: weight
  }));

  const weightChangeColor = userData.weightChange < 0 ? 'text-green-600' : 'text-red-600';
  const weightChangeIcon = userData.weightChange < 0 ? <TrendingDown className="w-5 h-5" /> : <Target className="w-5 h-5" />;

  return (
    <div className="glass-card p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Progress Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Current Weight */}
        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
          <p className="text-sm text-gray-600 mb-2">Current Weight</p>
          <p className="text-3xl font-bold text-gray-800">{userData.weight} kg</p>
          <div className={`flex items-center justify-center space-x-1 mt-2 ${weightChangeColor}`}>
            {weightChangeIcon}
            <span className="text-sm font-medium">
              {userData.weightChange > 0 ? '+' : ''}{userData.weightChange} kg
            </span>
          </div>
        </div>

        {/* Weekly Goal */}
        <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
          <p className="text-sm text-gray-600 mb-2">Weekly Goal</p>
          <p className="text-3xl font-bold text-gray-800">-0.5 kg</p>
          <p className="text-sm text-green-600 font-medium mt-2">On Track</p>
        </div>

        {/* Streak Counter */}
        <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Zap className="w-5 h-5 text-orange-500" />
            <p className="text-sm text-gray-600">Streak</p>
          </div>
          <p className="text-3xl font-bold text-gray-800">{userData.streak}</p>
          <p className="text-sm text-orange-600 font-medium mt-2">Days</p>
        </div>
      </div>

      {/* Weekly Weight Chart */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-700">Weekly Weight Trend</h3>
          <div className="flex space-x-2">
            <button className="px-3 py-1 text-sm bg-blue-100 text-blue-600 rounded-lg font-medium">Week</button>
            <button className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700">Month</button>
            <button className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700">Year</button>
          </div>
        </div>
        
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="day" 
                stroke="#6b7280"
                fontSize={12}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                domain={['dataMin - 1', 'dataMax + 1']}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="weight" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Progress Insights */}
      <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
            <Target className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">Progress Insight</h4>
            <p className="text-sm text-gray-600 mt-1">
              You're making great progress! Your weight trend shows a healthy decline. 
              Keep up the consistent routine and you'll reach your goal in no time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressOverview;
