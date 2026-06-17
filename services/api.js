const API_BASE_URL = 'http://localhost:4000/api';

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('ft_token');
};

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Check if response is OK before parsing JSON
    if (!response.ok) {
      let errorMessage = `API request failed with status ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }
    
    // Parse JSON only if response is OK
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    // Handle network errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please make sure the backend is running.');
    }
    throw error;
  }
};

// Authentication API
export const authAPI = {
  signup: async (userData) => {
    const response = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Store token and user data
    if (response.token) {
      localStorage.setItem('ft_token', response.token);
      localStorage.setItem('ft_user_data', JSON.stringify(response.user));
    }
    
    return response;
  },

  login: async (credentials) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store token and user data
    if (response.token) {
      localStorage.setItem('ft_token', response.token);
      localStorage.setItem('ft_user_data', JSON.stringify(response.user));
    }
    
    return response;
  },

  getCurrentUser: async () => {
    return await apiRequest('/auth/me');
  },

  updateProfile: async (profileData) => {
    const response = await apiRequest('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
    
    // Update stored user data
    if (response.user) {
      localStorage.setItem('ft_user_data', JSON.stringify(response.user));
    }
    
    return response;
  },

  updateFitnessGoal: async (fitnessGoal) => {
    const response = await apiRequest('/auth/fitness-goal', {
      method: 'PUT',
      body: JSON.stringify({ fitnessGoal }),
    });
    
    // Update stored user data
    if (response.user) {
      localStorage.setItem('ft_user_data', JSON.stringify(response.user));
    }
    
    return response;
  },
};

// Water API
export const waterAPI = {
  getToday: async () => {
    return await apiRequest('/water/today');
  },

  add: async (glasses = 1) => {
    return await apiRequest('/water/add', {
      method: 'POST',
      body: JSON.stringify({ glasses }),
    });
  },

  remove: async (glasses = 1) => {
    return await apiRequest('/water/remove', {
      method: 'POST',
      body: JSON.stringify({ glasses }),
    });
  },

  setGoal: async (goal) => {
    return await apiRequest('/water/goal', {
      method: 'PUT',
      body: JSON.stringify({ goal }),
    });
  },

  getHistory: async (days = 7) => {
    return await apiRequest(`/water/history?days=${days}`);
  },
};

// Daily Tasks API
export const tasksAPI = {
  getToday: async () => {
    return await apiRequest('/daily-tasks/today');
  },

  toggle: async (taskId) => {
    return await apiRequest(`/daily-tasks/${taskId}/toggle`, {
      method: 'PUT',
    });
  },

  getStats: async (days = 7) => {
    return await apiRequest(`/daily-tasks/stats?days=${days}`);
  },
};

// Nutrition API
export const nutritionAPI = {
  getAll: async () => {
    return await apiRequest('/nutrition');
  },

  create: async (mealData) => {
    return await apiRequest('/nutrition', {
      method: 'POST',
      body: JSON.stringify(mealData),
    });
  },

  update: async (id, mealData) => {
    return await apiRequest(`/nutrition/${id}`, {
      method: 'PUT',
      body: JSON.stringify(mealData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/nutrition/${id}`, {
      method: 'DELETE',
    });
  },
};

// Achievements API
export const achievementsAPI = {
  getAll: async () => {
    return await apiRequest('/achievements');
  },

  check: async () => {
    return await apiRequest('/achievements/check', {
      method: 'POST',
    });
  },

  getStats: async () => {
    return await apiRequest('/achievements/stats');
  },
};

// Streaks API
export const streaksAPI = {
  getCurrent: async () => {
    return await apiRequest('/streaks/current');
  },

  getStats: async () => {
    return await apiRequest('/streaks/stats');
  },

  getHistory: async () => {
    return await apiRequest('/streaks/history');
  },

  getMilestones: async () => {
    return await apiRequest('/streaks/milestones');
  },
};

// Workouts API
export const workoutsAPI = {
  getAll: async () => {
    return await apiRequest('/workouts');
  },

  create: async (workoutData) => {
    return await apiRequest('/workouts', {
      method: 'POST',
      body: JSON.stringify(workoutData),
    });
  },

  update: async (id, workoutData) => {
    return await apiRequest(`/workouts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workoutData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/workouts/${id}`, {
      method: 'DELETE',
    });
  },
};

// Goals API
export const goalsAPI = {
  getAll: async () => {
    return await apiRequest('/goals');
  },

  create: async (goalData) => {
    return await apiRequest('/goals', {
      method: 'POST',
      body: JSON.stringify(goalData),
    });
  },

  update: async (id, goalData) => {
    return await apiRequest(`/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(goalData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/goals/${id}`, {
      method: 'DELETE',
    });
  },
};

export default {
  auth: authAPI,
  water: waterAPI,
  tasks: tasksAPI,
  nutrition: nutritionAPI,
  achievements: achievementsAPI,
  streaks: streaksAPI,
  workouts: workoutsAPI,
  goals: goalsAPI,
};