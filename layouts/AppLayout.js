import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MobileNav from '../components/MobileNav';

function AppLayout() {
  const { logout } = useAuth();
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-gray-200 dark:border-white/20 bg-white/80 dark:bg-white/5 backdrop-blur-lg">
        <div className="p-4 font-bold text-xl gradient-text">FitTrack</div>
        <nav className="flex-1 p-2 space-y-2">
          <NavLink to="/" end className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}>Dashboard</NavLink>
          <NavLink to="/workouts" className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}>Workouts</NavLink>
          <NavLink to="/nutrition" className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}>Nutrition</NavLink>
          <NavLink to="/goals" className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}>Goals & Achievements</NavLink>
          <NavLink to="/profile" className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}>Profile</NavLink>
        </nav>
        <div className="p-4 flex gap-2">
          <button onClick={toggle} className="btn-secondary w-full">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</button>
          <button onClick={logout} className="btn-secondary">Logout</button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col pb-16 md:pb-0">
        {/* Top bar */}
        <div className="md:hidden sticky top-0 z-10 bg-white/10 dark:bg-white/5 backdrop-blur-lg border-b border-white/20 p-3 flex items-center justify-between">
          <div className="font-bold gradient-text">FitTrack</div>
          <div className="flex gap-2">
            <button onClick={toggle} className="btn-secondary">{theme === 'dark' ? 'Light' : 'Dark'}</button>
            <button onClick={logout} className="btn-secondary">Logout</button>
          </div>
        </div>
        <main className="p-4">
          <Outlet />
        </main>
        <MobileNav />
      </div>
    </div>
  );
}

export default AppLayout;


