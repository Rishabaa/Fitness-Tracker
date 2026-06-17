// src/services/auth.js

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'ft_token';
const USER_KEY = 'ft_user_data';
const STREAK_KEY = 'ft_login_streak';
const LAST_LOGIN_KEY = 'ft_last_login_date';

const parseJson = async (response) => {
  const text = await response.text();
  return text ? JSON.parse(text) : {};
};

const saveAuthState = (token, user) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

// Get JWT token from localStorage
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Get current logged-in user from localStorage
export function getCurrentUser() {
  const raw = localStorage.getItem(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Check if user is authenticated
export function isAuthenticated() {
  return Boolean(getToken());
}

// Logout user
export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function signup({ name, email, password, height, weight, age }) {
  const resp = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, height, weight, age }),
  });

  if (!resp.ok) {
    const error = await parseJson(resp);
    throw new Error(error.message || 'Signup failed');
  }

  const data = await parseJson(resp);
  saveAuthState(data.token, data.user);
  updateLoginStreak();
  return data;
}

export async function login({ email, password }) {
  const resp = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!resp.ok) {
    const error = await parseJson(resp);
    throw new Error(error.message || 'Invalid credentials');
  }

  const data = await parseJson(resp);
  saveAuthState(data.token, data.user);
  updateLoginStreak();
  return data;
}

// Update streak based on daily login
function updateLoginStreak() {
  const today = new Date().toDateString();
  const lastLogin = localStorage.getItem(LAST_LOGIN_KEY);

  if (!lastLogin) {
    localStorage.setItem(STREAK_KEY, '1');
    localStorage.setItem(LAST_LOGIN_KEY, today);
    return;
  }

  if (lastLogin === today) {
    return;
  }

  const diffTime = new Date(today) - new Date(lastLogin);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    const currentStreak = parseInt(localStorage.getItem(STREAK_KEY) || '0', 10) + 1;
    localStorage.setItem(STREAK_KEY, currentStreak.toString());
  } else {
    localStorage.setItem(STREAK_KEY, '1');
  }
  localStorage.setItem(LAST_LOGIN_KEY, today);
}

// Get current login streak
export function getLoginStreak() {
  return parseInt(localStorage.getItem(STREAK_KEY) || '0', 10);
}

export async function getCurrentUserFromAPI() {
  const token = getToken();
  if (!token) return null;

  const resp = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!resp.ok) {
    if (resp.status === 401 || resp.status === 403) {
      logout();
      return null;
    }
    const error = await parseJson(resp);
    throw new Error(error.message || 'Failed to load user');
  }

  const data = await parseJson(resp);
  if (data?.user) {
    saveAuthState(token, data.user);
    return data.user;
  }
  return null;
}

export async function authFetch(endpoint, options = {}) {
  const token = getToken();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const resp = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (!resp.ok) {
    if (resp.status === 401) {
      logout();
    }
    const error = await parseJson(resp);
    throw new Error(error.message || 'Request failed');
  }

  const contentType = resp.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    return parseJson(resp);
  }
  return resp.text();
}
