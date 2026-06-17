import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import Header from '../components/Header';
import { Target, User, Settings, LogOut } from 'lucide-react';

const USER_KEY = 'ft_user_data';

function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', height: 170, weight: 70 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ 
        name: user.name || '', 
        height: user.height || 170, 
        weight: user.weight || 70 
      });
    }
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await updateProfile({
        name: form.name,
        height: form.height,
        weight: form.weight
      });
      alert('Profile saved successfully!');
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeGoal = () => {
    navigate('/purpose-selection');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-6">
      <div className="max-w-xl mx-auto space-y-6">
        {/* Header */}
        <Header userData={{ name: user?.name, email: user?.email }} showBackButton={true} />
        
        {/* Current Fitness Goal */}
        {user?.fitnessGoal && (
          <div className="glass-card p-5 mt-6">
            <h2 className="text-xl font-semibold gradient-text mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Current Goal
            </h2>
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-green-700 dark:text-green-300">
                    {user.fitnessGoal.title}
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    Daily Calorie Target: {user.fitnessGoal.calorieTarget} calories
                  </p>
                </div>
                <button
                  onClick={handleChangeGoal}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Target className="w-4 h-4" />
                  <span>Change Goal</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile Settings */}
        <div className="glass-card p-5">
          <h2 className="text-xl font-semibold gradient-text mb-4 flex items-center">
            <User className="w-5 h-5 mr-2" />
            Profile Settings
          </h2>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="block text-sm text-black dark:text-white/80 mb-1">Name</label>
              <input 
                value={form.name} 
                onChange={(e)=>setForm(f=>({ ...f, name: e.target.value }))} 
                className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" 
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-black dark:text-white/80 mb-1">Height (cm)</label>
                <input 
                  type="number" 
                  value={form.height} 
                  onChange={(e)=>setForm(f=>({ ...f, height: Number(e.target.value) }))} 
                  className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-sm text-black dark:text-white/80 mb-1">Weight (kg)</label>
                <input 
                  type="number" 
                  value={form.weight} 
                  onChange={(e)=>setForm(f=>({ ...f, weight: Number(e.target.value) }))} 
                  className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" 
                />
              </div>
            </div>
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Account Actions */}
        <div className="glass-card p-5">
          <h2 className="text-xl font-semibold gradient-text mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Account Actions
          </h2>
          <div className="space-y-3">
            <button
              onClick={handleChangeGoal}
              className="w-full flex items-center justify-center space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="text-blue-700 dark:text-blue-300 font-medium">Change Goal Focus</span>
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              <LogOut className="w-5 h-5 text-red-600 dark:text-red-400" />
              <span className="text-red-700 dark:text-red-300 font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;


