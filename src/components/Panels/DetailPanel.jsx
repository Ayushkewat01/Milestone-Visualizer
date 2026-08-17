import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { StatusBadge } from '../UI/StatusBadge';
import { MilestoneForm } from './MilestoneForm';
import { PhaseForm } from './PhaseForm';
import { formatDate } from '../../utils/dateUtils';
import { getMilestoneStatus, getPhaseStatus, MILESTONE_STATUS_CYCLE, PHASE_STATUS_CYCLE, cycleStatus } from '../../utils/statusConfig';

export function DetailPanel({ item, type, onClose }) {
  const { dispatch, activePhases } = useProject();
  const [editing, setEditing] = useState(false);

  if (!item) return null;

  const isPhase = type === 'phase';
  const config = isPhase ? getPhaseStatus(item.status) : getMilestoneStatus(item.status);
  const phaseName = !isPhase && item.phaseId
    ? activePhases.find(p => p.id === item.phaseId)?.name
    : null;

  const handleDelete = () => {
    if (!window.confirm(`Delete "${isPhase ? item.name : item.title}"?`)) return;
    dispatch({ type: isPhase ? 'DELETE_PHASE' : 'DELETE_MILESTONE', payload: item.id });
    onClose();
  };

  const handleCycleStatus = () => {
    const cycle = isPhase ? PHASE_STATUS_CYCLE : MILESTONE_STATUS_CYCLE;
    const newStatus = cycleStatus(item.status, cycle);
    dispatch({
      type: isPhase ? 'EDIT_PHASE' : 'EDIT_MILESTONE',
      payload: { ...item, status: newStatus },
    });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-30"
        onClick={onClose}
        style={{ background: 'transparent' }}
      />
      <div
        className="fixed right-0 top-0 h-full w-96 z-40 flex flex-col slide-in-right"
        style={{ background: '#12122a', borderLeft: '1px solid rgba(255,255,255,0.10)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-2 mr-3">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: config.hex }}
            />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {isPhase ? 'Phase' : 'Milestone'}
            </span>
          </div>
          <button
            id="detail-panel-close"
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-white leading-tight">
              {isPhase ? item.name : item.title}
            </h2>
            {phaseName && (
              <p className="text-sm text-slate-400 mt-1">in {phaseName}</p>
            )}
          </div>

          {/* Status — click to cycle */}
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Status</p>
            <button
              id="cycle-status-btn"
              onClick={handleCycleStatus}
              title="Click to cycle status"
              className="hover:opacity-80 transition-opacity"
            >
              <StatusBadge status={item.status} type={type} size="md" />
            </button>
            <p className="text-xs text-slate-600 mt-1">Click to cycle status →</p>
          </div>

          {/* Dates */}
          <div className="space-y-3">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Dates</p>
            {isPhase ? (
              <>
                <DateRow label="Start" value={formatDate(item.startDate)} />
                <DateRow label="Target End" value={formatDate(item.targetEndDate)} />
                {item.actualEndDate && <DateRow label="Actual End" value={formatDate(item.actualEndDate)} accent />}
              </>
            ) : (
              <>
                <DateRow label="Target Date" value={formatDate(item.targetDate)} />
                {item.actualDate && <DateRow label="Actual Date" value={formatDate(item.actualDate)} accent />}
              </>
            )}
          </div>

          {/* Description */}
          {(isPhase ? false : item.description) && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Notes</p>
              <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-5 border-t border-white/10 space-y-2">
          <button
            id="edit-item-btn"
            onClick={() => setEditing(true)}
            className="w-full px-4 py-2.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-300 text-sm font-medium transition-all"
          >
            ✎ Edit {isPhase ? 'Phase' : 'Milestone'}
          </button>
          <button
            id="delete-item-btn"
            onClick={handleDelete}
            className="w-full px-4 py-2.5 rounded-lg bg-red-600/10 hover:bg-red-600/30 border border-red-500/20 text-red-400 text-sm font-medium transition-all"
          >
            🗑 Delete {isPhase ? 'Phase' : 'Milestone'}
          </button>
        </div>
      </div>

      {/* Edit modals */}
      {editing && isPhase && (
        <PhaseForm
          isOpen={editing}
          onClose={() => setEditing(false)}
          editData={item}
        />
      )}
      {editing && !isPhase && (
        <MilestoneForm
          isOpen={editing}
          onClose={() => setEditing(false)}
          editData={item}
        />
      )}
    </>
  );
}

function DateRow({ label, value, accent }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-sm font-medium ${accent ? 'text-green-400' : 'text-slate-200'}`}>
        {value}
      </span>
    </div>
  );
}
