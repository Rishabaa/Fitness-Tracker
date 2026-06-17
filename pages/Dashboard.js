import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BMICalculator from '../components/BMICalculator';
import Header from '../components/Header';
import DailyTasks from '../components/DailyTasks';
import { waterAPI, nutritionAPI } from '../services/api';
import { getLoginStreak } from '../services/auth';
import { 
  Flame, 
  Target, 
  TrendingUp, 
  Clock, 
  Users, 
  Calendar,
  Utensils,
  Dumbbell,
  Trophy,
  Star,
  Award
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState({
    name: user?.name || 'User',
    height: user?.height || null,
    weight: user?.weight || null,
    age: user?.age || null,
    streak: getLoginStreak(),
    dailyCaloriesConsumed: 0,
    dailyCalorieTarget: 2000,
    waterIntake: 0,
    targetWater: 8,
    weeklyData: [65, 68, 67, 69, 71, 70, 72.5]
  });
  const [waterData, setWaterData] = useState({ glasses: 0, goal: 8 });
  const [goalData, setGoalData] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [suggestedWorkouts, setSuggestedWorkouts] = useState([]);
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);

  // Load water data from backend
  const loadWaterData = async () => {
    try {
      const water = await waterAPI.getToday();
      setWaterData({ glasses: water.glasses, goal: water.goal });
      setUserData(prev => ({ 
        ...prev, 
        waterIntake: water.glasses, 
        targetWater: water.goal 
      }));
    } catch (error) {
      console.error('Failed to load water data:', error);
    }
  };

  // Load nutrition data from backend
  const loadNutritionData = async () => {
    try {
      const meals = await nutritionAPI.getAll();
      const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);
      setUserData(prev => ({ ...prev, dailyCaloriesConsumed: totalCalories }));
    } catch (error) {
      console.error('Failed to load nutrition data:', error);
      // Fallback to localStorage
      const meals = JSON.parse(localStorage.getItem('ft_daily_meals') || '[]');
      const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);
      setUserData(prev => ({ ...prev, dailyCaloriesConsumed: totalCalories }));
    }
  };

  useEffect(() => {
    if (user) {
      setUserData(prev => ({
        ...prev,
        name: user.name,
        height: user.height,
        weight: user.weight,
        age: user.age
      }));
    }

    // Load goal data from user object
    if (user?.fitnessGoal) {
      setGoalData(user.fitnessGoal);
      setUserData(prev => ({ 
        ...prev, 
        dailyCalorieTarget: user.fitnessGoal.calorieTarget 
      }));
    }

    // Load water data from backend
    loadWaterData();

    // Load nutrition data from backend
    loadNutritionData();

    // Load achievements
    const savedAchievements = JSON.parse(localStorage.getItem('ft_achievements') || '[]');
    setAchievements(savedAchievements);

    // Generate suggestions based on goal
    if (user?.fitnessGoal) {
      generateSuggestions(user.fitnessGoal);
    }
  }, [user]);

  const generateSuggestions = (goal) => {
    if (!goal) return;

    const workoutSuggestions = {
      gain_muscle: [
        { name: "Upper Body Strength", duration: "45 min", calories: 300, type: "Strength Training" },
        { name: "Lower Body Power", duration: "50 min", calories: 350, type: "Strength Training" },
        { name: "Core & Stability", duration: "30 min", calories: 200, type: "Strength Training" }
      ],
      lose_weight: [
        { name: "HIIT Cardio", duration: "30 min", calories: 400, type: "Cardio" },
        { name: "Full Body Circuit", duration: "45 min", calories: 450, type: "Circuit Training" },
        { name: "Morning Run", duration: "25 min", calories: 300, type: "Running" }
      ],
      maintain_fitness: [
        { name: "Balanced Workout", duration: "40 min", calories: 300, type: "Mixed" },
        { name: "Yoga Flow", duration: "35 min", calories: 200, type: "Yoga" },
        { name: "Swimming", duration: "30 min", calories: 250, type: "Swimming" }
      ]
    };

    const recipeSuggestions = {
      gain_muscle: [
        { name: "High-Protein Breakfast Bowl", calories: 450, protein: 35, time: "10 min" },
        { name: "Post-Workout Smoothie", calories: 300, protein: 25, time: "5 min" },
        { name: "Lean Chicken & Quinoa", calories: 400, protein: 30, time: "25 min" }
      ],
      lose_weight: [
        { name: "Green Detox Salad", calories: 250, protein: 20, time: "15 min" },
        { name: "Veggie Stir-Fry", calories: 200, protein: 15, time: "20 min" },
        { name: "Greek Yogurt Parfait", calories: 150, protein: 12, time: "5 min" }
      ],
      maintain_fitness: [
        { name: "Balanced Buddha Bowl", calories: 350, protein: 18, time: "20 min" },
        { name: "Mediterranean Wrap", calories: 320, protein: 16, time: "15 min" },
        { name: "Avocado Toast", calories: 280, protein: 12, time: "10 min" }
      ]
    };

    setSuggestedWorkouts(workoutSuggestions[goal.goal] || workoutSuggestions.maintain_fitness);
    setSuggestedRecipes(recipeSuggestions[goal.goal] || recipeSuggestions.maintain_fitness);
  };

  const updateUserData = (field, value) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  // Calculate BMI
  const bmi = (() => {
    const h = Number(userData.height);
    const w = Number(userData.weight);
    if (!h || !w) return null;
    const m = h / 100;
    return +(w / (m * m)).toFixed(1);
  })();

  // Calculate calorie progress
  const calorieProgress = (userData.dailyCaloriesConsumed / userData.dailyCalorieTarget) * 100;
  const remainingCalories = userData.dailyCalorieTarget - userData.dailyCaloriesConsumed;

  // Calculate water progress
  const waterProgress = (userData.waterIntake / userData.targetWater) * 100;

  // Get streak message
  const getStreakMessage = () => {
    if (userData.streak >= 30) return "🔥 You're on fire! 30+ day streak!";
    if (userData.streak >= 15) return "⚡ Amazing! 15+ day streak!";
    if (userData.streak >= 7) return "🚀 Great job! Weekly streak!";
    return "💪 Keep it up!";
  };

  // Handle water intake
  const handleWaterIntake = async (glasses) => {
    try {
      await waterAPI.add(glasses);
      await loadWaterData(); // Reload water data from backend
      
      // Also update localStorage for DailyTasks component
      const updatedWater = await waterAPI.getToday();
      localStorage.setItem('ft_daily_water', updatedWater.glasses.toString());
      
      // Trigger storage event for other components
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      console.error('Failed to add water:', error);
      const errorMessage = error.message || 'Failed to update water intake. Please try again.';
      alert(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <Header userData={userData} showBackButton={false} />
        
        {/* Welcome Section */}
        <div className="glass-card p-6 mb-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">Welcome back, {userData.name}! 👋</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                {goalData ? `Goal: ${goalData.title}` : 'Set your fitness goal to get started'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-500 flex items-center">
                  <Flame className="w-6 h-6 mr-1" />
                  {userData.streak}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Day Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{userData.dailyCaloriesConsumed}</div>
                <div className="text-sm text-gray-500">Calories Consumed</div>
                <div className="text-xs text-gray-400">Target: {userData.dailyCalorieTarget}</div>
              </div>
              <Target className="w-8 h-8 text-blue-500" />
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(calorieProgress, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-2xl font-bold text-green-600">{userData.waterIntake}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Glasses of Water</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">Target: {userData.targetWater}</div>
              </div>
              <div className="w-8 h-8 text-green-500">💧</div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(waterProgress, 100)}%` }}
              ></div>
            </div>
            <div className="flex space-x-1">
              <button 
                onClick={() => handleWaterIntake(1)}
                className="flex-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded text-xs font-medium hover:bg-green-200 dark:hover:bg-green-800"
              >
                +1 Glass
              </button>
              <button 
                onClick={() => handleWaterIntake(2)}
                className="flex-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded text-xs font-medium hover:bg-green-200 dark:hover:bg-green-800"
              >
                +2 Glasses
              </button>
            </div>
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">{bmi || '-'}</div>
                <div className="text-sm text-gray-500">BMI</div>
                <div className="text-xs text-gray-400">
                  {bmi ? (bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese') : 'Calculate BMI'}
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">{achievements.length}</div>
                <div className="text-sm text-gray-500">Achievements</div>
                <div className="text-xs text-gray-400">Badges earned</div>
              </div>
              <Award className="w-8 h-8 text-orange-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* BMI Calculator */}
          <div className="lg:col-span-2">
            <BMICalculator userData={userData} updateUserData={updateUserData} />
          </div>

          {/* Daily Tasks */}
          <div>
            <DailyTasks goalData={goalData} />
          </div>
        </div>


        {/* Suggestions Section */}
        {goalData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Suggested Workouts */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <Dumbbell className="w-5 h-5 mr-2 text-red-500" />
                Suggested Workouts
              </h3>
              <div className="space-y-3">
                {suggestedWorkouts.map((workout, index) => (
                  <div key={index} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{workout.name}</div>
                        <div className="text-sm text-gray-500">{workout.type}</div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-gray-600">{workout.duration}</div>
                        <div className="text-orange-600">{workout.calories} cal</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/workouts" className="btn-secondary w-full mt-4 text-center block">
                View All Workouts
              </Link>
            </div>

            {/* Suggested Recipes */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <Utensils className="w-5 h-5 mr-2 text-green-500" />
                Suggested Recipes
              </h3>
              <div className="space-y-3">
                {suggestedRecipes.map((recipe, index) => (
                  <div key={index} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{recipe.name}</div>
                        <div className="text-sm text-gray-500">{recipe.time}</div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-gray-600">{recipe.calories} cal</div>
                        <div className="text-green-600">{recipe.protein}g protein</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/nutrition" className="btn-secondary w-full mt-4 text-center block">
                View All Recipes
              </Link>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link to="/nutrition" className="glass-card p-5 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-3">
              <Utensils className="w-6 h-6 text-green-500 mr-3" />
              <div className="text-lg font-semibold">Nutrition</div>
            </div>
            <div className="text-sm text-gray-600">Track your meals and calories</div>
          </Link>

          <Link to="/workouts" className="glass-card p-5 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-3">
              <Dumbbell className="w-6 h-6 text-red-500 mr-3" />
              <div className="text-lg font-semibold">Workouts</div>
            </div>
            <div className="text-sm text-gray-600">Log your exercise sessions</div>
          </Link>

          <Link to="/goals" className="glass-card p-5 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-3">
              <Award className="w-6 h-6 text-blue-500 mr-3" />
              <div className="text-lg font-semibold">Achievements</div>
            </div>
            <div className="text-sm text-gray-600">View your completed tasks and progress</div>
          </Link>

          <Link to="/profile" className="glass-card p-5 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-3">
              <Users className="w-6 h-6 text-purple-500 mr-3" />
              <div className="text-lg font-semibold">Profile</div>
            </div>
            <div className="text-sm text-gray-600">Manage your account</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;