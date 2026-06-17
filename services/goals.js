// src/services/goals.js

const STORAGE_KEY = 'ft_goals';

// Mock delay to simulate API calls
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Get all goals
export async function getGoals() {
  await delay(200);
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    // Ensure we always return an array
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Error loading goals:', error);
    return [];
  }
}

// Create goal
export async function createGoal(goal) {
  await delay(300);
  const goals = await getGoals();
  const newGoal = {
    id: Date.now().toString(),
    ...goal,
    progress: 0,
    createdAt: new Date().toISOString(),
  };
  
  const updatedGoals = Array.isArray(goals) ? [...goals, newGoal] : [newGoal];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedGoals));
  return newGoal;
}

// Update goal
export async function updateGoal(id, goal) {
  await delay(300);
  const goals = await getGoals();
  if (!Array.isArray(goals)) {
    console.error('Goals is not an array, cannot update');
    return null;
  }
  const updatedGoals = goals.map(g => 
    g.id === id ? { ...g, ...goal, updatedAt: new Date().toISOString() } : g
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedGoals));
  return updatedGoals.find(g => g.id === id);
}

// Delete goal
export async function deleteGoal(id) {
  await delay(300);
  const goals = await getGoals();
  if (!Array.isArray(goals)) {
    console.error('Goals is not an array, cannot delete');
    return { success: false };
  }
  const updatedGoals = goals.filter(g => g.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedGoals));
  return { success: true };
}
