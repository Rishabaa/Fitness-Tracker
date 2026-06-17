// src/services/mood.js

const API_URL = 'http://localhost:4000/api/mood';

// Helper for authenticated fetch requests
async function authFetch(url, options = {}) {
  const token = localStorage.getItem('ft_jwt');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${url}`, { ...options, headers });
  
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('ft_jwt');
      localStorage.removeItem('ft_user');
    }
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  if (response.status === 204) return null; // No content for DELETE
  return response.json();
}

// Get all mood entries
export async function getMoods() {
  return authFetch('/');
}

// Create mood entry
export async function createMood(mood) {
  return authFetch('/', {
    method: 'POST',
    body: JSON.stringify(mood),
  });
}

// Update mood entry
export async function updateMood(id, mood) {
  return authFetch(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify(mood),
  });
}

// Delete mood entry
export async function deleteMood(id) {
  return authFetch(`/${id}`, {
    method: 'DELETE',
  });
}
