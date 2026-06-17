import React, { useEffect, useState } from 'react';
import { computeGamificationSummary } from '../services/gamification';

function ProgressBar({ value }) {
  return (
    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
      <div className="h-full bg-gradient-to-r from-blue-500 to-purple-600" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

function Gamification() {
  const [summary, setSummary] = useState(computeGamificationSummary());

  useEffect(() => {
    const onStorage = () => setSummary(computeGamificationSummary());
    const interval = setInterval(onStorage, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-card card-hover p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold gradient-text">Gamification</h3>
        <div className="text-gray-700 dark:text-white/80 text-sm">Streak: {summary.streak} days</div>
      </div>
      <div className="bg-white/60 dark:bg-white/5 border border-white/40 dark:border-white/10 rounded-xl p-4 mb-4">
        <div className="flex items-center justify-between text-black dark:text-white/90">
          <div className="font-semibold">Level {summary.level}</div>
          <div className="text-sm">{summary.points} pts</div>
        </div>
        <div className="mt-2"><ProgressBar value={summary.progressToNext} /></div>
      </div>
      <div>
        <div className="text-black dark:text-white/90 font-semibold mb-2">Badges</div>
        <div className="flex flex-wrap gap-2">
          {summary.badges.length === 0 && <div className="text-gray-700 dark:text-white/70">No badges yet. Keep going!</div>}
          {summary.badges.map(b => (
            <div key={b.id} className="px-3 py-2 rounded-xl bg-white/70 dark:bg-white/10 border border-white/40 dark:border-white/20 text-gray-900 dark:text-white/90 text-sm">
              {b.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Gamification;


