import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCompletedTasks, getCompletedTaskStats } from '../services/completedTasks';
import { achievementsAPI } from '../services/api';
import Header from '../components/Header';

function Goals() {
  const { user } = useAuth();
  const [completedTasks, setCompletedTasks] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    totalPoints: 0,
    tasksByCategory: {},
    averageTasksPerDay: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
    loadCompletedTasks();
    loadStats();
  }, []);

  const loadAchievements = async () => {
    try {
      const achievementsData = await achievementsAPI.getAll();
      setAchievements(Array.isArray(achievementsData) ? achievementsData : []);
    } catch (error) {
      console.error('Failed to load achievements:', error);
      setAchievements([]);
    }
  };

  const loadCompletedTasks = async () => {
    try {
      const tasks = await getCompletedTasks();
      setCompletedTasks(Array.isArray(tasks) ? tasks : []);
    } catch (error) {
      console.error('Failed to load completed tasks:', error);
      setCompletedTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const taskStats = await getCompletedTaskStats();
      setStats(taskStats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  // Use backend stats
  const totalTasks = stats.totalTasks;
  const tasksByCategory = stats.tasksByCategory;

  const recentTasks = completedTasks
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Header userData={{ name: user?.name, email: user?.email }} showBackButton={true} />
        
        {/* Page Title and Description */}
        <div className="glass-card p-6 mt-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold gradient-text mb-2">Your Achievements</h1>
            <p className="text-gray-600 dark:text-gray-300">
              Track your progress and celebrate your completed tasks and fitness milestones
            </p>
          </div>
        </div>

        {/* Statistics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{achievements.length}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Achievements Unlocked</div>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{totalTasks}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Tasks Completed</div>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{stats.totalPoints}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Points</div>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {achievements.reduce((sum, a) => sum + (a.points || 0), 0)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Bonus Points</div>
          </div>
        </div>

        {/* Achievements Section */}
        <div className="glass-card p-6">
          <h2 className="text-2xl font-bold gradient-text mb-6">Your Achievements 🏆</h2>
          
          {loading ? (
            <div className="text-black dark:text-white/70 text-center py-8">Loading achievements...</div>
          ) : achievements.length === 0 ? (
            <div className="text-gray-700 dark:text-white/80 text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-2">No Achievements Yet!</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Complete tasks, earn points, and build streaks to unlock achievements!
              </p>
              <div className="text-sm text-gray-500 dark:text-gray-500 space-y-1">
                <p>💧 Drink 8+ glasses of water</p>
                <p>✅ Complete all daily tasks</p>
                <p>🎯 Earn 100+ points</p>
                <p>🔥 Build a 7-day streak</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <div key={achievement.id} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-700 rounded-xl hover:shadow-lg transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className="text-4xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-purple-700 dark:text-purple-300 mb-1">
                        {achievement.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {achievement.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          achievement.type === 'points' 
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                          achievement.type === 'streak' 
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' :
                          achievement.type === 'milestone'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' :
                            'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                        }`}>
                          {achievement.type}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(achievement.earnedAt).toLocaleDateString()}
                        </span>
                      </div>
                      {achievement.points > 0 && (
                        <div className="mt-2 text-xs text-orange-600 dark:text-orange-400 font-medium">
                          +{achievement.points} bonus points
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Achievements */}
        <div className="glass-card p-6">
          <h2 className="text-2xl font-bold gradient-text mb-6">Recent Achievements</h2>
          
          {loading ? (
            <div className="text-black dark:text-white/70 text-center py-8">Loading achievements...</div>
          ) : completedTasks.length === 0 ? (
            <div className="text-gray-700 dark:text-white/80 text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-2">Start Your Journey!</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Complete your daily tasks to see your achievements here
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Go to Dashboard to see your daily tasks and start building your streak!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-sm text-gray-600 dark:text-white/70 mb-4">
                Showing your 10 most recent achievements
              </div>
              
              <div className="space-y-3">
                {recentTasks.map((task, index) => (
                  <div key={`${task.id}-${task.completedAt}`} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-700 rounded-xl hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                          <span className="text-green-600 dark:text-green-400 text-sm">✅</span>
                        </div>
                        <div>
                          <span className="font-medium text-green-700 dark:text-green-300">{task.title}</span>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(task.completedDate).toLocaleDateString()} at {new Date(task.completedAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                        task.category === 'nutrition' 
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                        task.category === 'exercise' 
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
                        task.category === 'hydration'
                          ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300' :
                          'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      }`}>
                        {task.category}
                      </span>
                    </div>
                    
                    {task.notes && (
                      <div className="mt-3 p-3 bg-white/60 dark:bg-white/10 rounded-lg">
                        <p className="text-sm text-gray-700 dark:text-white/80 italic">
                          "{task.notes}"
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {completedTasks.length > 10 && (
                <div className="text-center pt-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    And {completedTasks.length - 10} more achievements! Keep up the great work! 🎉
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Motivation Section */}
        <div className="glass-card p-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
            <span className="text-white text-2xl">🏆</span>
          </div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Keep Going!</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Every completed task is a step closer to your fitness goals. 
            {totalTasks > 0 && ` You've already completed ${totalTasks} tasks - that's amazing!`}
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Visit your Dashboard to see today's tasks and continue your journey
          </div>
        </div>
      </div>
    </div>
  );
}

export default Goals;


