import React from 'react';
import { getMilestoneStatus, getPhaseStatus } from '../../utils/statusConfig';

export function StatusBadge({ status, type = 'milestone', size = 'sm', showPrefix = false }) {
  const config = type === 'phase' ? getPhaseStatus(status) : getMilestoneStatus(status);

  if (showPrefix) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <span
          className="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase leading-none"
          style={{ background: config.tagBg || config.bg, color: config.tagText || config.text }}
        >
          {config.badge}
        </span>
        <span className="text-xs font-semibold" style={{ color: config.text }}>
          {config.label}
        </span>
      </div>
    );
  }

  const sizeClasses = {
    xs: 'text-[10px] px-2 py-0.5 gap-1',
    sm: 'text-xs px-2.5 py-1 gap-1.5',
    md: 'text-sm px-3 py-1.5 gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium transition-all ${sizeClasses[size]}`}
      style={{
        background: config.bg,
        color: config.text,
        border: `1px solid ${config.border}`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: config.hex, boxShadow: `0 0 6px ${config.hex}` }}
      />
      <span>{config.label}</span>
    </span>
  );
}
