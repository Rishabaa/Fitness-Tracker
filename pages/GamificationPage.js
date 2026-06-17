import React from 'react';
import Gamification from '../components/Gamification';
import { computeGamificationSummary } from '../services/gamification';

function GamificationPage() {
  const s = computeGamificationSummary();
  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Gamification />
        <div className="glass-card p-5">
          <h2 className="text-xl font-semibold gradient-text mb-3">Details</h2>
          <div className="text-black dark:text-white/90">Points: {s.points}</div>
          <div className="text-black dark:text-white/90">Level: {s.level}</div>
          <div className="text-black dark:text-white/90">Progress: {Math.round(s.progressToNext * 100)}%</div>
          <div className="text-black dark:text-white/90">Streak: {s.streak} days</div>
          <div className="text-black dark:text-white/90 mt-2">Badges: {s.badges.map(b => b.name).join(', ') || 'None yet'}</div>
        </div>
      </div>
    </div>
  );
}

export default GamificationPage;


