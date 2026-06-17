// src/services/nutrition.js

const API_URL = 'http://localhost:4000/api/nutrition';

// Helper for authenticated fetch requests
async function authFetch(url, options = {}) {
  const token = localStorage.getItem('ft_token');
  console.log('Making request to:', `${API_URL}${url}`);
  console.log('Token available:', !!token);
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  console.log('Request headers:', headers);

  const response = await fetch(`${API_URL}${url}`, { ...options, headers });
  
  console.log('Response status:', response.status);
  
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('ft_token');
      localStorage.removeItem('ft_user_data');
    }
    const error = await response.json();
    console.error('Request failed:', error);
    throw new Error(error.error || 'Request failed');
  }
  
  if (response.status === 204) return null; // No content for DELETE
  return response.json();
}

// Get all nutrition entries
export async function getNutrition() {
  return authFetch('/');
}

// Create nutrition entry
export async function createNutrition(nutrition) {
  console.log('Creating nutrition entry:', nutrition);
  console.log('Token:', localStorage.getItem('ft_token'));
  return authFetch('/', {
    method: 'POST',
    body: JSON.stringify(nutrition),
  });
}

// Update nutrition entry
export async function updateNutrition(id, nutrition) {
  return authFetch(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify(nutrition),
  });
}

// Delete nutrition entry
export async function deleteNutrition(id) {
  return authFetch(`/${id}`, {
    method: 'DELETE',
  });
}
