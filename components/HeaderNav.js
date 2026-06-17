import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function HeaderNav() {
  const { authenticated, user, logout } = useAuth();
  const { theme, toggle } = useTheme();

  return (
    <div className="w-full bg-white/80 dark:bg-white/10 backdrop-blur-lg border-b border-gray-200 dark:border-white/20">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-bold gradient-text text-xl">FitTrack</Link>
          {authenticated && (
            <nav className="hidden sm:flex items-center gap-3 text-black dark:text-white/90">
              <Link to="/" className="btn-secondary">Dashboard</Link>
              <Link to="/workouts" className="btn-secondary">Workouts</Link>
              <Link to="/nutrition" className="btn-secondary">Nutrition</Link>
              <Link to="/goals" className="btn-secondary">Goals & Achievements</Link>
            </nav>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="btn-secondary" aria-label="Toggle theme">{theme === 'dark' ? 'Light' : 'Dark'}</button>
          {authenticated ? (
            <>
              <div className="text-black dark:text-white/90 hidden sm:block">Hi, {user?.name || 'Athlete'}</div>
              <button onClick={logout} className="btn-secondary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/signup" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default HeaderNav;


