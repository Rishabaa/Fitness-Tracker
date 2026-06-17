import React, { useState } from 'react';
import { Calculator, TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle } from 'lucide-react';

const BMICalculator = ({ userData, updateUserData }) => {
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(userData.weight || 70);
  const [showCalculator, setShowCalculator] = useState(false);

  // Calculate BMI
  const calculateBMI = (weight, height) => {
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const bmi = calculateBMI(weight, height);

  // Determine BMI category and get recommendations
  const getBMICategory = (bmi) => {
    if (bmi < 18.5) {
      return {
        category: 'Underweight',
        color: 'from-blue-400 to-cyan-500',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-600',
        icon: <TrendingUp className="w-5 h-5" />,
        status: 'Below healthy range',
        recommendations: [
          'Increase caloric intake with nutrient-dense foods',
          'Include protein-rich foods in every meal',
          'Add healthy fats like nuts, avocados, and olive oil',
          'Consider strength training to build muscle mass',
          'Eat 5-6 smaller meals throughout the day'
        ]
      };
    } else if (bmi >= 18.5 && bmi < 25) {
      return {
        category: 'Normal Weight',
        color: 'from-green-400 to-emerald-500',
        bgColor: 'bg-green-100',
        textColor: 'text-green-600',
        icon: <CheckCircle className="w-5 h-5" />,
        status: 'Healthy range',
        recommendations: [
          'Maintain current healthy eating habits',
          'Continue regular exercise routine',
          'Focus on balanced nutrition',
          'Stay hydrated throughout the day',
          'Monitor weight monthly to maintain stability'
        ]
      };
    } else if (bmi >= 25 && bmi < 30) {
      return {
        category: 'Overweight',
        color: 'from-orange-400 to-amber-500',
        bgColor: 'bg-orange-100',
        textColor: 'text-orange-600',
        icon: <TrendingDown className="w-5 h-5" />,
        status: 'Above healthy range',
        recommendations: [
          'Create a moderate caloric deficit (300-500 calories)',
          'Increase protein intake to preserve muscle mass',
          'Focus on whole foods and reduce processed foods',
          'Combine cardio and strength training',
          'Track food intake to increase awareness'
        ]
      };
    } else {
      return {
        category: 'Obese',
        color: 'from-red-400 to-pink-500',
        bgColor: 'bg-red-100',
        textColor: 'text-red-600',
        icon: <AlertTriangle className="w-5 h-5" />,
        status: 'Significantly above healthy range',
        recommendations: [
          'Consult with a healthcare professional',
          'Start with low-impact exercises like walking',
          'Gradually reduce caloric intake',
          'Focus on portion control and mindful eating',
          'Set realistic, achievable weight loss goals'
        ]
      };
    }
  };

  const bmiInfo = getBMICategory(bmi);

  const updateWeight = (newWeight) => {
    setWeight(newWeight);
    updateUserData('weight', newWeight)
  };

  return (
    <div className="glass-card p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-800">BMI Calculator</h2>
        <button
          onClick={() => setShowCalculator(!showCalculator)}
          className="btn-secondary"
        >
          <Calculator className="w-4 h-4 mr-2" />
          {showCalculator ? 'Hide Calculator' : 'Show Calculator'}
        </button>
      </div>

      {/* BMI Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Current BMI */}
        <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl">
          <p className="text-sm text-gray-600 mb-2">Your BMI</p>
          <p className="text-4xl font-bold text-gray-800">{bmi}</p>
          <p className="text-sm text-gray-500">kg/m²</p>
        </div>

        {/* BMI Category */}
        <div className={`text-center p-4 bg-gradient-to-br ${bmiInfo.bgColor} rounded-xl`}>
          <div className={`w-12 h-12 mx-auto mb-2 rounded-full bg-gradient-to-br ${bmiInfo.color} flex items-center justify-center`}>
            <div className="text-white">
              {bmiInfo.icon}
            </div>
          </div>
          <p className="text-lg font-bold text-gray-800">{bmiInfo.category}</p>
          <p className={`text-sm font-medium ${bmiInfo.textColor}`}>{bmiInfo.status}</p>
        </div>

        {/* BMI Range */}
        <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl">
          <p className="text-sm text-gray-600 mb-2">Healthy BMI Range</p>
          <p className="text-lg font-bold text-gray-800">18.5 - 24.9</p>
          <p className="text-sm text-gray-500">kg/m²</p>
        </div>
      </div>

      {/* Calculator Form */}
      {showCalculator && (
        <div className="p-4 bg-white/50 rounded-xl border border-white/30 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Calculate Your BMI</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Height (cm)
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="170"
                min="100"
                max="250"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => updateWeight(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="70"
                min="30"
                max="300"
              />
            </div>
          </div>
        </div>
      )}

      {/* Personalized Recommendations */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Personalized Recommendations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bmiInfo.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-white/50 rounded-lg border border-white/30">
              <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${bmiInfo.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                <Target className="w-3 h-3 text-white" />
              </div>
              <p className="text-sm text-gray-700">{recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* BMI Chart */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
        <h4 className="font-semibold text-gray-800 mb-3">BMI Categories</h4>
        <div className="grid grid-cols-4 gap-2 text-xs">
          <div className="text-center p-2 bg-blue-100 rounded">
            <p className="font-medium text-blue-800">Underweight</p>
            <p className="text-blue-600">&lt; 18.5</p>
          </div>
          <div className="text-center p-2 bg-green-100 rounded">
            <p className="font-medium text-green-800">Normal</p>
            <p className="text-green-600">18.5 - 24.9</p>
          </div>
          <div className="text-center p-2 bg-orange-100 rounded">
            <p className="font-medium text-orange-800">Overweight</p>
            <p className="text-orange-600">25.0 - 29.9</p>
          </div>
          <div className="text-center p-2 bg-red-100 rounded">
            <p className="font-medium text-red-800">Obese</p>
            <p className="text-red-600">≥ 30.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BMICalculator;

