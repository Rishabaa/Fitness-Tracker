import React from 'react';

function Insights({ userData }) {
  const trends = [
    { label: 'Step consistency', value: 'High', color: 'text-green-400' },
    { label: 'Active minutes trend', value: '+12% wk/wk', color: 'text-blue-400' },
    { label: 'Calorie balance', value: '-150 avg', color: 'text-purple-400' },
    { label: 'Hydration', value: `${userData?.waterIntake || 0}/${userData?.targetWater || 8} cups`, color: 'text-cyan-400' },
  ];

  return (
    <div className="glass-card card-hover p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold gradient-text">Insights</h3>
        <span className="text-xs text-black dark:text-white/70">Auto-generated tips</span>
      </div>

      <div className="space-y-4">
        {trends.map((t) => (
          <div key={t.label} className="flex items-center justify-between bg-white/60 dark:bg-white/5 rounded-xl p-3 border border-white/40 dark:border-white/10">
            <span className="text-black dark:text-white/90">{t.label}</span>
            <span className={`font-semibold ${t.color}`}>{t.value}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 text-sm text-black dark:text-white/80">
        <p>
          Try a 20-min brisk walk after lunch to boost active minutes and aid
          recovery.
        </p>
      </div>
    </div>
  );
}

export default Insights;


