import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { ProgressBar } from '../UI/ProgressBar';
import { StatusBadge } from '../UI/StatusBadge';
import { formatDate } from '../../utils/dateUtils';
import { getPhaseStatus } from '../../utils/statusConfig';

function StatCard({ id, value, label, sublabel, gradient, icon, border }) {
  return (
    <div
      id={id}
      className="rounded-2xl p-5 flex flex-col justify-between transition-all hover:scale-[1.01]"
      style={{
        background: gradient,
        border: border || '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-3xl font-extrabold text-white tracking-tight">{value}</span>
        <span className="text-2xl opacity-90 p-2 rounded-xl bg-white/10">{icon}</span>
      </div>
      <div className="mt-4">
        <p className="text-sm font-semibold text-white/95">{label}</p>
        {sublabel && <p className="text-xs text-white/60 mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
}

export function Dashboard({ onAddPhase, onAddMilestone }) {
  const { activeProject, activePhases, activeMilestones, stats } = useProject();

  if (!activeProject) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="text-6xl mb-4 opacity-30">📅</div>
        <h2 className="text-2xl font-bold text-white mb-2">No Project Selected</h2>
        <p className="text-slate-400 text-sm">Create a new project or load the sample project to get started.</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto fade-in">
      {/* Project Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">{activeProject.name}</h1>
          <p className="text-slate-400 text-xs mt-1">
            {formatDate(activeProject.startDate)} → {formatDate(activeProject.endDate)}
          </p>
          {activeProject.description && (
            <p className="text-slate-400 text-xs mt-2 max-w-2xl leading-relaxed">
              {activeProject.description}
            </p>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-total"
          value={stats.total}
          label="Total Milestones"
          sublabel={`across ${activePhases.length} roadmap phases`}
          icon="🎯"
          gradient="linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))"
          border="1px solid rgba(255, 255, 255, 0.1)"
        />
        <StatCard
          id="stat-completed"
          value={stats.completed}
          label="Completed"
          sublabel={stats.total > 0 ? `${stats.pct}% delivered` : 'none yet'}
          icon="✅"
          gradient="linear-gradient(135deg, rgba(5, 46, 22, 0.8), rgba(20, 83, 45, 0.9))"
          border="1px solid rgba(16, 185, 129, 0.3)"
        />
        <StatCard
          id="stat-at-risk"
          value={stats.atRisk}
          label="At Risk"
          sublabel="requires attention"
          icon="⚠️"
          gradient="linear-gradient(135deg, rgba(66, 32, 6, 0.8), rgba(120, 53, 15, 0.9))"
          border="1px solid rgba(245, 158, 11, 0.3)"
        />
        <StatCard
          id="stat-delayed"
          value={stats.delayed}
          label="Delayed"
          sublabel="past target timeline"
          icon="🔴"
          gradient="linear-gradient(135deg, rgba(69, 10, 10, 0.8), rgba(127, 29, 29, 0.9))"
          border="1px solid rgba(239, 68, 68, 0.3)"
        />
      </div>

      {/* Overall Progress Bar */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: 'rgba(23, 26, 43, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Overall Roadmap Progress</h3>
            <p className="text-xs text-slate-400 mt-0.5">Aggregated completion rate across all active deliverables</p>
          </div>
          <span className="text-2xl font-black text-blue-400">{stats.pct}%</span>
        </div>
        <ProgressBar
          value={stats.completed}
          max={stats.total}
          color="blue"
          showLabel={false}
          height="lg"
        />
      </div>

      {/* Phase Breakdown */}
      {activePhases.length > 0 && (
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'rgba(23, 26, 43, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-white">Phase Completion Breakdown</h3>
            <button
              id="dashboard-add-phase-btn"
              onClick={onAddPhase}
              className="text-xs px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-300 font-semibold transition-all"
            >
              + Add Phase
            </button>
          </div>
          <div className="space-y-4">
            {activePhases.map(phase => {
              const phaseMilestones = activeMilestones.filter(m => m.phaseId === phase.id);
              const done = phaseMilestones.filter(m => m.status === 'completed').length;
              return (
                <div key={phase.id} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 rounded-xl bg-white/[0.02]">
                  <div className="w-44 flex-shrink-0">
                    <p className="text-xs text-white font-bold truncate">{phase.name}</p>
                    <div className="mt-1">
                      <StatusBadge status={phase.status} type="phase" showPrefix={true} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <ProgressBar
                      value={done}
                      max={phaseMilestones.length || 1}
                      color="blue"
                      showLabel={false}
                      height="sm"
                    />
                  </div>
                  <div className="w-24 text-right flex-shrink-0">
                    <span className="text-xs font-semibold text-slate-400">
                      {done}/{phaseMilestones.length} done
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Milestone List */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: 'rgba(23, 26, 43, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">Upcoming & Active Milestones</h3>
          <button
            id="dashboard-add-milestone-btn"
            onClick={onAddMilestone}
            className="text-xs px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-md shadow-blue-500/20"
          >
            + Add Milestone
          </button>
        </div>
        {activeMilestones.length === 0 ? (
          <p className="text-slate-500 text-xs text-center py-6">No milestones yet. Add one to get started!</p>
        ) : (
          <div className="space-y-2">
            {activeMilestones
              .slice()
              .sort((a, b) => (a.targetDate || '').localeCompare(b.targetDate || ''))
              .map(m => {
                const phase = m.phaseId ? activePhases.find(p => p.id === m.phaseId) : null;
                return (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/05 transition-colors"
                  >
                    <StatusBadge status={m.status} type="milestone" size="xs" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white font-semibold truncate">{m.title}</p>
                      {phase && <p className="text-[11px] text-slate-400 truncate mt-0.5">{phase.name}</p>}
                    </div>
                    <span className="text-xs text-slate-400 font-medium flex-shrink-0">{formatDate(m.targetDate)}</span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
