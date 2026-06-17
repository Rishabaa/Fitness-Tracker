import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { searchFood, calculateNutrition } from '../data/foodDatabase';
import { nutritionAPI } from '../services/api';
import Header from '../components/Header';
import { Search, Plus, Target, TrendingUp, TrendingDown, Utensils } from 'lucide-react';

function Nutrition() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState('piece');
  const [dailyMeals, setDailyMeals] = useState([]);
  const [dailyTotals, setDailyTotals] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });
  const [goalData, setGoalData] = useState(null);

  // Load nutrition data from backend
  const loadNutritionData = async () => {
    try {
      const meals = await nutritionAPI.getAll();
      // Map backend data to frontend format
      const mappedMeals = meals.map(meal => ({
        ...meal,
        id: meal.id || meal._id, // Handle both id formats
        name: meal.food, // Map food to name
        mealType: meal.meal || 'meal' // Map meal to mealType
      }));
      setDailyMeals(mappedMeals);
    } catch (error) {
      console.error('Failed to load nutrition data:', error);
      // Fallback to localStorage if backend fails
      const savedMeals = JSON.parse(localStorage.getItem('ft_daily_meals') || '[]');
      setDailyMeals(savedMeals);
    }
  };

  // Load user data and goals
  useEffect(() => {
    if (user?.fitnessGoal) {
      setGoalData(user.fitnessGoal);
    }
    
    // Load saved meals from backend
    loadNutritionData();
  }, [user]);

  // Calculate daily totals
  useEffect(() => {
    const totals = dailyMeals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    
    setDailyTotals(totals);
  }, [dailyMeals]);

  // Search for food
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.length > 2) {
      const results = searchFood(query);
      console.log('Search query:', query);
      console.log('Search results:', results);
      setSearchResults(results.slice(0, 5)); // Show top 5 results
    } else {
      setSearchResults([]);
    }
  };

  // Add meal to daily log
  const addMeal = async () => {
    if (!selectedFood) {
      alert('Please select a food from the search results');
      return;
    }

    // Auto-set amount and unit based on common serving
    const amountToUse = amount || (selectedFood.commonServing ? selectedFood.commonServing.size : 1);
    const unitToUse = selectedFood.commonServing ? selectedFood.commonServing.unit : unit;

    const nutrition = calculateNutrition(selectedFood.name, parseFloat(amountToUse), unitToUse);
    console.log('Selected food:', selectedFood);
    console.log('Amount:', amountToUse, unitToUse);
    console.log('Calculated nutrition:', nutrition);
    
    if (nutrition) {
      try {
        // Map frontend data to backend format
        const backendMeal = {
          date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
          meal: 'meal', // Default meal type
          food: nutrition.name,
          calories: nutrition.calories,
          protein: nutrition.protein,
          carbs: nutrition.carbs,
          fat: nutrition.fat,
          amount: nutrition.amount,
          serving: nutrition.serving,
          description: nutrition.description,
          notes: ''
        };

        await nutritionAPI.create(backendMeal);
        await loadNutritionData(); // Reload from backend

        // Dispatch event to notify DailyTasks component that nutrition was added
        window.dispatchEvent(new Event('nutritionAdded'));

        // Reset form
        setSelectedFood(null);
        setAmount('');
        setSearchQuery('');
        setSearchResults([]);
        
        alert(`Added: ${nutrition.name} (${nutrition.calories} calories)`);
      } catch (error) {
        console.error('Failed to add meal:', error);
        alert('Failed to add meal. Please try again.');
      }
    } else {
      alert('Could not calculate nutrition for this food. Please try again.');
    }
  };

  // Remove meal
  const removeMeal = async (mealId) => {
    try {
      await nutritionAPI.delete(mealId);
      await loadNutritionData(); // Reload from backend
    } catch (error) {
      console.error('Failed to remove meal:', error);
      alert('Failed to remove meal. Please try again.');
    }
  };

  // Get calorie target based on goal
  const getCalorieTarget = () => {
    if (!goalData) return 2000;
    return goalData.dailyCalorieTarget || 2000;
  };

  // Get progress percentage
  const getProgressPercentage = () => {
    const target = getCalorieTarget();
    return Math.min((dailyTotals.calories / target) * 100, 100);
  };

  // Get suggested recipes based on goal
  const getSuggestedRecipes = () => {
    if (!goalData) return [];

    const recipes = {
      gain_muscle: [
        { name: "High-Protein Chicken Bowl", calories: 450, protein: 35, description: "Grilled chicken, quinoa, and vegetables" },
        { name: "Protein Smoothie", calories: 300, protein: 25, description: "Greek yogurt, banana, and protein powder" },
        { name: "Salmon & Sweet Potato", calories: 400, protein: 30, description: "Baked salmon with roasted sweet potato" }
      ],
      lose_weight: [
        { name: "Green Salad with Lean Protein", calories: 250, protein: 20, description: "Mixed greens, grilled chicken, and light dressing" },
        { name: "Vegetable Stir-fry", calories: 200, protein: 15, description: "Mixed vegetables with lean protein" },
        { name: "Greek Yogurt Parfait", calories: 150, protein: 12, description: "Greek yogurt with berries and nuts" }
      ],
      maintain_fitness: [
        { name: "Balanced Quinoa Bowl", calories: 350, protein: 18, description: "Quinoa, vegetables, and lean protein" },
        { name: "Avocado Toast", calories: 280, protein: 12, description: "Whole grain toast with avocado and egg" },
        { name: "Mediterranean Wrap", calories: 320, protein: 16, description: "Whole wheat wrap with vegetables and hummus" }
      ]
    };

    return recipes[goalData.goal] || recipes.maintain_fitness;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <Header userData={{ name: user?.name, email: user?.email }} showBackButton={true} />
        
        {/* Page Title */}
        <div className="glass-card p-6 mb-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">Nutrition Tracker</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Track your daily food intake and reach your goals</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 dark:text-gray-400">Daily Goal</div>
              <div className="text-2xl font-bold text-blue-600">{getCalorieTarget()} cal</div>
            </div>
          </div>
        </div>

        {/* Daily Progress */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="glass-card p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{dailyTotals.calories}</div>
            <div className="text-sm text-gray-500">Calories</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              ></div>
            </div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{Math.round(dailyTotals.protein)}g</div>
            <div className="text-sm text-gray-500">Protein</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{Math.round(dailyTotals.carbs)}g</div>
            <div className="text-sm text-gray-500">Carbs</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{Math.round(dailyTotals.fat)}g</div>
            <div className="text-sm text-gray-500">Fat</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Food Search & Add */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <Search className="w-5 h-5 mr-2" />
              Add Food
            </h2>
            
            {/* Search Input */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search for food..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="mb-4">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Search Results:</div>
                {searchResults.map((food, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedFood(food)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedFood?.name === food.name
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{food.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {food.commonServing ? food.commonServing.description : `${food.calories} cal • ${food.protein}g protein • ${food.carbs}g carbs • ${food.fat}g fat`}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Smart Serving Options */}
            {selectedFood && (
              <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-medium text-blue-900 dark:text-blue-100">{selectedFood.name}</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      {selectedFood.commonServing ? selectedFood.commonServing.description : `${selectedFood.calories} cal/${selectedFood.serving}`}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedFood(null);
                      setAmount('');
                    }}
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                  >
                    ✕
                  </button>
                </div>
                
                {/* Quick Add Button */}
                {selectedFood.commonServing && (
                  <div className="mb-3">
                    <button
                      onClick={() => {
                        setAmount(selectedFood.commonServing.size);
                        setUnit(selectedFood.commonServing.unit);
                        addMeal();
                      }}
                      className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Quick Add: {selectedFood.commonServing.description}
                    </button>
                  </div>
                )}
                
                {/* Custom Amount */}
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Custom amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    min="0.1"
                    step="0.1"
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                  >
                    <option value="piece">piece</option>
                    <option value="cup">cup</option>
                    <option value="slice">slice</option>
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                    <option value="tbsp">tbsp</option>
                    <option value="tsp">tsp</option>
                  </select>
                </div>
              </div>
            )}

            {/* Add Button */}
            {selectedFood && amount && (
              <button
                onClick={addMeal}
                className="btn-primary w-full flex items-center justify-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Amount
              </button>
            )}
          </div>

          {/* Daily Meals */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <Utensils className="w-5 h-5 mr-2" />
              Today's Meals
            </h2>
            
            {dailyMeals.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Utensils className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No meals logged yet</p>
                <p className="text-sm">Start by searching and adding food above</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {dailyMeals.map((meal) => (
                  <div key={meal.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{meal.name}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {meal.description || meal.amount} • {meal.calories} cal
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-500">
                          {meal.protein}g protein • {meal.carbs}g carbs • {meal.fat}g fat
                        </div>
                      </div>
                      <button
                        onClick={() => removeMeal(meal.id)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Suggested Recipes */}
        {goalData && (
          <div className="glass-card p-6 mt-6">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Suggested Recipes for {goalData.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {getSuggestedRecipes().map((recipe, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="font-medium">{recipe.name}</div>
                  <div className="text-sm text-gray-600 mb-2">{recipe.description}</div>
                  <div className="text-sm text-gray-500">
                    {recipe.calories} cal • {recipe.protein}g protein
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Nutrition;