import React from 'react';
import { NavLink } from 'react-router-dom';

function Tab({ to, label }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) => `flex-1 text-center py-2 rounded-xl ${isActive ? 'bg-blue-600 text-white' : 'text-gray-800 dark:text-white/80'}`}
    >
      {label}
    </NavLink>
  );
}

function MobileNav() {
  return (
    <div className="md:hidden fixed bottom-2 left-2 right-2 z-20 bg-white/90 dark:bg-white/10 backdrop-blur-lg border border-gray-200 dark:border-white/20 rounded-2xl shadow-lg flex gap-1 px-1">
      <Tab to="/" label="Home" />
      <Tab to="/workouts" label="Work" />
      <Tab to="/nutrition" label="Food" />
      <Tab to="/goals" label="Goals" />
    </div>
  );
}

export default MobileNav;


