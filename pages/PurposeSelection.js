import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Dumbbell, Scale, Shield } from 'lucide-react';

function PurposeSelection() {
  const { user, updateFitnessGoal } = useAuth();
  const navigate = useNavigate();
  const [selectedGoal, setSelectedGoal] = useState('');
  const [loading, setLoading] = useState(false);

  const goals = [
    {
      id: 'gain_muscle',
      title: 'Gain Muscle',
      icon: <Dumbbell className="w-8 h-8" />,
      description: 'Build strength and muscle mass',
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      calorieModifier: 500, // Surplus
      recommendations: {
        calories: 'Increase calorie intake by 300-500 calories',
        protein: '1.6-2.2g protein per kg body weight',
        workouts: 'Strength training 4-5 times per week',
        foods: ['Lean meats', 'Greek yogurt', 'Quinoa', 'Nuts', 'Eggs']
      }
    },
    {
      id: 'lose_weight',
      title: 'Lose Weight',
      icon: <Scale className="w-8 h-8" />,
      description: 'Create a healthy calorie deficit',
      color: 'from-green-500 to-teal-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      calorieModifier: -500, // Deficit
      recommendations: {
        calories: 'Reduce calorie intake by 300-500 calories',
        protein: '1.2-1.6g protein per kg body weight',
        workouts: 'Cardio + strength training 5-6 times per week',
        foods: ['Vegetables', 'Lean proteins', 'Whole grains', 'Fruits', 'Legumes']
      }
    },
    {
      id: 'maintain_fitness',
      title: 'Maintain Fitness',
      icon: <Shield className="w-8 h-8" />,
      description: 'Stay healthy and active',
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-700',
      calorieModifier: 0, // Maintenance
      recommendations: {
        calories: 'Maintain current calorie intake',
        protein: '1.0-1.4g protein per kg body weight',
        workouts: 'Balanced cardio and strength training 3-4 times per week',
        foods: ['Balanced meals', 'Variety of vegetables', 'Whole foods', 'Healthy fats', 'Complex carbs']
      }
    }
  ];

  const handleGoalSelection = async (goal) => {
    setSelectedGoal(goal.id);
    setLoading(true);

    try {
      // Calculate daily calorie target based on user data and goal
      const userData = user || JSON.parse(localStorage.getItem('ft_user_data') || '{}');
      const baseCalories = calculateBaseCalories(userData);
      const dailyTarget = baseCalories + goal.calorieModifier;

      // Save goal to backend
      const fitnessGoal = {
        goal: goal.id,
        title: goal.title,
        calorieTarget: Math.round(dailyTarget)
      };

      await updateFitnessGoal(fitnessGoal);

      // Show success message and redirect to dashboard
      alert(`Fitness goal updated to: ${goal.title}`);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving goal:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate base calories using Harris-Benedict equation
  const calculateBaseCalories = (userData) => {
    const { height, weight, age, gender = 'male' } = userData;
    
    if (!height || !weight || !age) {
      return 2000; // Default fallback
    }

    // Harris-Benedict Equation
    let bmr;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    // Activity multiplier (assuming moderate activity)
    return bmr * 1.55;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-purple-900">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <Header userData={{ name: user?.name, email: user?.email }} showBackButton={false} />
        
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-4xl">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold gradient-text mb-4">
                What is your fitness goal?
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-lg">
                Choose your primary objective to get personalized recommendations
              </p>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {goals.map((goal) => (
            <div
              key={goal.id}
              onClick={() => !loading && handleGoalSelection(goal)}
              className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                selectedGoal === goal.id
                  ? `${goal.bgColor} ${goal.borderColor} ring-4 ring-opacity-50`
                  : 'bg-white border-gray-200 hover:shadow-lg hover:border-gray-300'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="text-center">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${goal.color} flex items-center justify-center text-white`}>
                  {goal.icon}
                </div>
                
                <h3 className={`text-xl font-bold mb-2 ${goal.textColor}`}>
                  {goal.title}
                </h3>
                
                <p className="text-gray-600 mb-4">
                  {goal.description}
                </p>

                {/* Show recommendations preview */}
                <div className="text-left space-y-2">
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Calorie Target:</span>
                    <br />
                    <span className="text-gray-600">
                      {goal.calorieModifier > 0 
                        ? `+${goal.calorieModifier} calories (surplus)`
                        : goal.calorieModifier < 0 
                        ? `${goal.calorieModifier} calories (deficit)`
                        : 'Maintenance calories'
                      }
                    </span>
                  </div>
                  
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Focus:</span>
                    <br />
                    <span className="text-gray-600">
                      {goal.recommendations.workouts}
                    </span>
                  </div>
                </div>

                {selectedGoal === goal.id && loading && (
                  <div className="absolute inset-0 bg-white bg-opacity-75 rounded-2xl flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {selectedGoal && loading && (
          <div className="text-center">
            <div className="inline-flex items-center px-6 py-3 bg-green-100 text-green-700 rounded-full">
              <span className="mr-2">✓</span>
              Updating your fitness goal...
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PurposeSelection;
