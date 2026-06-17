// src/services/completedTasks.js

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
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

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};

// Get user's completed tasks (achievements)
export const getCompletedTasks = async (limit = 50, offset = 0, category = null) => {
  try {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });
    
    if (category) {
      params.append('category', category);
    }
    
    return await apiRequest(`/completed-tasks?${params.toString()}`);
  } catch (error) {
    console.error('Failed to get completed tasks:', error);
    return [];
  }
};

// Get recent achievements (last 10)
export const getRecentAchievements = async () => {
  try {
    return await apiRequest('/completed-tasks/recent');
  } catch (error) {
    console.error('Failed to get recent achievements:', error);
    return [];
  }
};

// Get completed task statistics
export const getCompletedTaskStats = async (days = 30) => {
  try {
    return await apiRequest(`/completed-tasks/stats?days=${days}`);
  } catch (error) {
    console.error('Failed to get completed task stats:', error);
    return {
      totalTasks: 0,
      totalPoints: 0,
      tasksByCategory: {},
      averageTasksPerDay: 0
    };
  }
};

// Save a completed task as achievement (usually called automatically when task is completed)
export const saveCompletedTask = async (taskId, notes = '') => {
  try {
    return await apiRequest('/completed-tasks', {
      method: 'POST',
      body: JSON.stringify({ taskId, notes }),
    });
  } catch (error) {
    console.error('Failed to save completed task:', error);
    throw error;
  }
};
