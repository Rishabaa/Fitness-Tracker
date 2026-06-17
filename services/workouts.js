// src/services/workouts.js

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

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }
  
  // Handle 204 No Content responses
  if (response.status === 204) {
    return { success: true };
  }
  
  return response.json();
};

// Get all workouts
export async function getWorkouts() {
  try {
    const workouts = await apiRequest('/workouts');
    console.log('Received workouts:', workouts);
    return workouts;
  } catch (error) {
    console.error('Failed to get workouts:', error);
    return [];
  }
}

// Create workout
export async function createWorkout(workout) {
  try {
    const newWorkout = await apiRequest('/workouts', {
      method: 'POST',
      body: JSON.stringify(workout),
    });
    return newWorkout;
  } catch (error) {
    console.error('Failed to create workout:', error);
    throw error;
  }
}

// Update workout
export async function updateWorkout(id, workout) {
  try {
    const updatedWorkout = await apiRequest(`/workouts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workout),
    });
    return updatedWorkout;
  } catch (error) {
    console.error('Failed to update workout:', error);
    throw error;
  }
}

// Delete workout
export async function deleteWorkout(id) {
  try {
    const result = await apiRequest(`/workouts/${id}`, {
      method: 'DELETE',
    });
    return result;
  } catch (error) {
    console.error('Failed to delete workout:', error);
    throw error;
  }
}
