import React, { useState } from 'react';
import { Trophy, Users, TrendingUp, Calendar, Award, Crown } from 'lucide-react';

const ChallengesLeaderboard = () => {
  const [activeTab, setActiveTab] = useState('challenges');

  const activeChallenges = [
    {
      id: 1,
      name: "30-Day Fitness Challenge",
      description: "Complete 30 days of consistent workouts",
      participants: 1247,
      daysLeft: 12,
      progress: 60,
      reward: "🏆 Gold Badge",
      type: "Workout"
    },
    {
      id: 2,
      name: "Hydration Hero",
      description: "Drink 8 glasses of water daily for 2 weeks",
      participants: 892,
      daysLeft: 8,
      progress: 85,
      reward: "💧 Water Master",
      type: "Hydration"
    },
    {
      id: 3,
      name: "Step Master",
      description: "Achieve 10,000 steps daily for 1 week",
      participants: 2156,
      daysLeft: 3,
      progress: 100,
      reward: "👟 Step Champion",
      type: "Steps"
    }
  ];

  const leaderboard = [
    { rank: 1, name: "Sarah Wilson", points: 2847, avatar: "👩‍🦰", streak: 45, badge: "🥇" },
    { rank: 2, name: "Mike Chen", points: 2712, avatar: "👨‍🦱", streak: 38, badge: "🥈" },
    { rank: 3, name: "Emma Davis", points: 2589, avatar: "👩‍🦳", streak: 42, badge: "🥉" },
    { rank: 4, name: "Alex Johnson", points: 2456, avatar: "👨‍🦲", streak: 7, badge: "🏅" },
    { rank: 5, name: "Lisa Park", points: 2312, avatar: "👩‍🦱", streak: 29, badge: "🏅" }
  ];

  return (
    <div className="glass-card p-6">
      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('challenges')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'challenges'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <Trophy className="w-4 h-4 inline mr-2" />
          Challenges
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'leaderboard'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <Users className="w-4 h-4 inline mr-2" />
          Leaderboard
        </button>
      </div>

      {activeTab === 'challenges' && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Active Challenges</h3>
          
          {activeChallenges.map((challenge) => (
            <div key={challenge.id} className="p-4 bg-white/50 rounded-xl border border-white/30 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{challenge.type === 'Workout' ? '💪' : challenge.type === 'Hydration' ? '💧' : '👟'}</span>
                    <h4 className="font-semibold text-gray-800">{challenge.name}</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{challenge.description}</p>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center space-x-1">
                      <Users className="w-3 h-3" />
                      <span>{challenge.participants}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{challenge.daysLeft} days left</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Trophy className="w-3 h-3" />
                      <span>{challenge.reward}</span>
                    </span>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {challenge.progress}%
                  </div>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div 
                  className="h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-500"
                  style={{ width: `${challenge.progress}%` }}
                ></div>
              </div>
              
              <button className="w-full btn-secondary">
                {challenge.progress === 100 ? 'Completed!' : 'Continue Challenge'}
              </button>
            </div>
          ))}
          
          <button className="w-full btn-primary">
            <Trophy className="w-4 h-4 mr-2" />
            Discover More Challenges
          </button>
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Top Performers</h3>
          
          <div className="space-y-3">
            {leaderboard.map((user, index) => (
              <div key={user.rank} className="flex items-center space-x-3 p-3 bg-white/50 rounded-lg hover:bg-white/70 transition-all">
                <div className="relative">
                  <span className="text-2xl">{user.avatar}</span>
                  {user.rank <= 3 && (
                    <span className="absolute -top-2 -right-2 text-lg">{user.badge}</span>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">{user.name}</p>
                      <p className="text-xs text-gray-600">{user.streak} day streak</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">{user.points}</p>
                      <p className="text-xs text-gray-600">points</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-3">Your Ranking</p>
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full">
              <Award className="w-4 h-4" />
              <span className="font-medium">Rank #4</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChallengesLeaderboard;

