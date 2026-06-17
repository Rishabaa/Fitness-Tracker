// Note: This gamification service still uses localStorage for now
// In a full implementation, it would fetch data from the database APIs
const KEYS = {
  workouts: 'ft_workouts',
  nutrition: 'ft_nutrition',
  completedTasks: 'ft_completed_tasks_history',
  userData: 'ft_user_data'
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function computeGamificationSummary() {
  const workouts = safeRead(KEYS.workouts, []);
  const meals = safeRead(KEYS.nutrition, []);
  const completedTasks = safeRead(KEYS.completedTasks, []);
  const userData = safeRead(KEYS.userData, {});

  const today = startOfDay(new Date());

  // Points
  const workoutPoints = workouts.reduce((acc, w) => acc + Math.round((Number(w.duration) || 0) / 10) * 5, 0);
  const mealPoints = meals.reduce((acc, m) => acc + Math.min(10, Math.round((Number(m.protein) || 0) / 10)), 0);
  const taskPoints = completedTasks.reduce((acc, t) => acc + 10, 0); // 10 points per completed task
  const points = workoutPoints + mealPoints + taskPoints;

  // Level formula: level increases with sqrt of points
  const level = Math.max(1, Math.floor(Math.sqrt(points) / 2) + 1);
  const nextLevelAt = Math.pow((level) * 2, 2);
  const currentLevelAt = Math.pow((level - 1) * 2, 2);
  const progressToNext = Math.max(0, Math.min(1, (points - currentLevelAt) / (nextLevelAt - currentLevelAt || 1)));

  // Streak: count consecutive days with task completion
  const taskDates = completedTasks
    .map(t => startOfDay(t.completedDate || t.completedAt))
    .filter(Boolean);
  const uniqueTaskDays = Array.from(new Set(taskDates)).sort((a, b) => b - a);
  let streak = 0;
  let dayCursor = today;
  for (let i = 0; i < uniqueTaskDays.length; i++) {
    if (uniqueTaskDays.includes(dayCursor)) {
      streak += 1;
      dayCursor -= 24 * 60 * 60 * 1000;
    } else if (i === 0 && uniqueTaskDays[0] === today) {
      // covered above
    } else {
      break;
    }
  }
  // fallback to existing streak if higher (manual tracking)
  streak = Math.max(streak, Number(userData.streak) || 0);

  // Badges
  const badges = [];
  if (points >= 50) badges.push({ id: 'starter', name: 'Starter', desc: 'First 50 points' });
  if (points >= 200) badges.push({ id: 'motivated', name: 'Motivated', desc: '200 total points' });
  if (streak >= 3) badges.push({ id: 'streak-3', name: '3-Day Streak', desc: 'Completed tasks 3 days in a row' });
  if (streak >= 7) badges.push({ id: 'streak-7', name: '7-Day Streak', desc: 'Completed tasks 7 days in a row' });
  const longWorkout = workouts.some(w => Number(w.duration) >= 60);
  if (longWorkout) badges.push({ id: 'hour-hero', name: 'Hour Hero', desc: '60+ min workout' });
  if (completedTasks.length >= 10) badges.push({ id: 'task-master', name: 'Task Master', desc: 'Completed 10 tasks' });
  if (completedTasks.length >= 50) badges.push({ id: 'achievement-hunter', name: 'Achievement Hunter', desc: 'Completed 50 tasks' });

  return {
    points,
    level,
    progressToNext,
    nextLevelAt,
    currentLevelAt,
    streak,
    badges
  };
}


