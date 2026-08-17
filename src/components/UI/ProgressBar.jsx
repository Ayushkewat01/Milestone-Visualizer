import React from 'react';

export function ProgressBar({ value, max = 100, color = 'blue', showLabel = true, height = 'md' }) {
  const pct = Math.min(100, Math.max(0, max > 0 ? (value / max) * 100 : 0));

  const heightClass = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' }[height] || 'h-2.5';

  const gradients = {
    blue: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
    green: 'linear-gradient(90deg, #22c55e, #4ade80)',
    amber: 'linear-gradient(90deg, #f59e0b, #fcd34d)',
    red: 'linear-gradient(90deg, #ef4444, #f87171)',
    purple: 'linear-gradient(90deg, #8b5cf6, #a78bfa)',
  };

  const gradient = gradients[color] || gradients.blue;

  return (
    <div className="w-full">
      <div className={`w-full ${heightClass} rounded-full bg-white/10 overflow-hidden`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, background: gradient }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-slate-500">{Math.round(pct)}% complete</span>
          <span className="text-xs text-slate-500">{value}/{max}</span>
        </div>
      )}
    </div>
  );
}
