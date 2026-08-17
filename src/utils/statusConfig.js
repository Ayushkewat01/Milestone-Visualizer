// Status configuration — single source of truth for colors, icons, badges, and labels

export const MILESTONE_STATUSES = {
  completed: {
    key: 'completed',
    label: 'Completed',
    badge: 'DONE',
    color: 'emerald',
    hex: '#10b981',
    fill: '#10b981',
    gradient: 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.3)',
    text: '#34d399',
    icon: '✓',
  },
  on_track: {
    key: 'on_track',
    label: 'On Track',
    badge: 'ACTIVE',
    color: 'blue',
    hex: '#3b82f6',
    fill: '#3b82f6',
    gradient: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)',
    bg: 'rgba(59, 130, 246, 0.15)',
    border: 'rgba(59, 130, 246, 0.3)',
    text: '#60a5fa',
    icon: '▶',
  },
  at_risk: {
    key: 'at_risk',
    label: 'At Risk',
    badge: 'BLOCKED',
    color: 'amber',
    hex: '#f59e0b',
    fill: '#f59e0b',
    gradient: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)',
    bg: 'rgba(245, 158, 11, 0.15)',
    border: 'rgba(245, 158, 11, 0.3)',
    text: '#fbbf24',
    icon: '⚠',
  },
  delayed: {
    key: 'delayed',
    label: 'Delayed',
    badge: 'DELAYED',
    color: 'rose',
    hex: '#ef4444',
    fill: '#ef4444',
    gradient: 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)',
    bg: 'rgba(239, 68, 68, 0.15)',
    border: 'rgba(239, 68, 68, 0.3)',
    text: '#f87171',
    icon: '✗',
  },
  upcoming: {
    key: 'upcoming',
    label: 'Upcoming',
    badge: 'WAIT',
    color: 'slate',
    hex: '#64748b',
    fill: '#475569',
    gradient: 'linear-gradient(90deg, #475569 0%, #334155 100%)',
    bg: 'rgba(100, 116, 139, 0.15)',
    border: 'rgba(100, 116, 139, 0.3)',
    text: '#94a3b8',
    icon: '⏳',
  },
};

export const PHASE_STATUSES = {
  completed: {
    key: 'completed',
    label: 'Completed',
    badge: 'DONE',
    hex: '#10b981',
    fill: '#10b981',
    gradient: 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.3)',
    text: '#34d399',
    tagBg: '#064e3b',
    tagText: '#6ee7b7',
    icon: '★',
  },
  in_progress: {
    key: 'in_progress',
    label: 'On Track',
    badge: 'ACTIVE',
    hex: '#3b82f6',
    fill: '#3b82f6',
    gradient: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)',
    bg: 'rgba(59, 130, 246, 0.15)',
    border: 'rgba(59, 130, 246, 0.3)',
    text: '#60a5fa',
    tagBg: '#1e3a8a',
    tagText: '#93c5fd',
    icon: '▶',
  },
  at_risk: {
    key: 'at_risk',
    label: 'At Risk',
    badge: 'BLOCKED',
    hex: '#f59e0b',
    fill: '#f59e0b',
    gradient: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)',
    bg: 'rgba(245, 158, 11, 0.15)',
    border: 'rgba(245, 158, 11, 0.3)',
    text: '#fbbf24',
    tagBg: '#78350f',
    tagText: '#fde68a',
    icon: '⚠',
  },
  delayed: {
    key: 'delayed',
    label: 'Delayed',
    badge: 'DELAYED',
    hex: '#ef4444',
    fill: '#ef4444',
    gradient: 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)',
    bg: 'rgba(239, 68, 68, 0.15)',
    border: 'rgba(239, 68, 68, 0.3)',
    text: '#f87171',
    tagBg: '#7f1d1d',
    tagText: '#fca5a5',
    icon: '✗',
  },
  not_started: {
    key: 'not_started',
    label: 'Upcoming',
    badge: 'WAIT',
    hex: '#64748b',
    fill: '#334155',
    gradient: 'linear-gradient(90deg, #334155 0%, #1e293b 100%)',
    bg: 'rgba(100, 116, 139, 0.15)',
    border: 'rgba(100, 116, 139, 0.3)',
    text: '#94a3b8',
    tagBg: '#1e293b',
    tagText: '#94a3b8',
    icon: '⏳',
  },
};

export const MILESTONE_STATUS_CYCLE = ['completed', 'on_track', 'at_risk', 'delayed', 'upcoming'];
export const PHASE_STATUS_CYCLE = ['completed', 'in_progress', 'at_risk', 'delayed', 'not_started'];

export function getMilestoneStatus(key) {
  return MILESTONE_STATUSES[key] || MILESTONE_STATUSES.upcoming;
}

export function getPhaseStatus(key) {
  return PHASE_STATUSES[key] || PHASE_STATUSES.not_started;
}

export function cycleStatus(current, cycle) {
  const idx = cycle.indexOf(current);
  return cycle[(idx + 1) % cycle.length];
}
