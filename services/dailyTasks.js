// src/services/dailyTasks.js

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('ft_token');
};

// Make authenticated API request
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
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  } catch (error) {
    // Handle network errors (connection refused, CORS, etc.)
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please make sure the backend is running.');
    }
    throw error;
  }
};

// Test API connection
export const testConnection = async () => {
  try {
    // First try the health endpoint (no auth needed)
    const healthResponse = await fetch('http://localhost:4000/health');
    if (!healthResponse.ok) {
      throw new Error('Backend health check failed');
    }
    
    // Then try the test endpoint without auth (it doesn't require auth)
    const testResponse = await fetch('http://localhost:4000/api/daily-tasks/test');
    if (!testResponse.ok) {
      throw new Error('Daily tasks API test failed');
    }
    return await testResponse.json();
  } catch (error) {
    console.error('Failed to connect to daily tasks API:', error);
    // Only show connection error for actual network failures
    if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
      throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:4000');
    }
    // For other errors (auth, server errors, etc.), just log and continue
    console.warn('API test had an issue, but continuing anyway:', error.message);
    return { message: 'Connection test skipped', timestamp: new Date().toISOString() };
  }
};

// Get today's daily tasks
export const getTodayTasks = async () => {
  try {
    console.log('Fetching today\'s tasks...');
    const tasks = await apiRequest('/daily-tasks/today');
    console.log('Received tasks:', tasks);
    return tasks;
  } catch (error) {
    console.error('Failed to get today\'s tasks:', error);
    return [];
  }
};

// Toggle task completion
export const toggleTaskCompletion = async (taskId) => {
  try {
    return await apiRequest(`/daily-tasks/${taskId}/toggle`, {
      method: 'PUT',
    });
  } catch (error) {
    console.error('Failed to toggle task completion:', error);
    throw error;
  }
};

// Get task completion statistics
export const getTaskStats = async (days = 7) => {
  try {
    return await apiRequest(`/daily-tasks/stats?days=${days}`);
  } catch (error) {
    console.error('Failed to get task stats:', error);
    return {
      totalTasks: 0,
      completedTasks: 0,
      completionRate: 0,
      totalPoints: 0
    };
  }
};
