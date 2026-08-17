import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { Modal } from '../UI/Modal';
import { MILESTONE_STATUSES } from '../../utils/statusConfig';

const EMPTY = {
  title: '',
  description: '',
  phaseId: '',
  targetDate: '',
  actualDate: '',
  status: 'upcoming',
};

function FormField({ label, children, required }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-slate-300">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass = "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all";

export function MilestoneForm({ isOpen, onClose, editData = null, defaultPhaseId = null }) {
  const { dispatch, activePhases } = useProject();
  const [form, setForm] = useState({ ...EMPTY, phaseId: defaultPhaseId || '' });

  React.useEffect(() => {
    if (editData) {
      setForm({ ...editData, actualDate: editData.actualDate || '', phaseId: editData.phaseId || '' });
    } else {
      setForm({ ...EMPTY, phaseId: defaultPhaseId || '' });
    }
  }, [editData, isOpen, defaultPhaseId]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.targetDate) return;
    const payload = {
      ...form,
      phaseId: form.phaseId || null,
      actualDate: form.actualDate || null,
    };
    if (editData) {
      dispatch({ type: 'EDIT_MILESTONE', payload: { ...payload, id: editData.id } });
    } else {
      dispatch({ type: 'ADD_MILESTONE', payload });
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editData ? 'Edit Milestone' : 'Add Milestone'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="Milestone Title" required>
          <input
            id="milestone-title-input"
            className={inputClass}
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="e.g. API Contracts Defined"
            autoFocus
          />
        </FormField>

        <FormField label="Description">
          <textarea
            id="milestone-description"
            className={`${inputClass} resize-none`}
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Optional notes or acceptance criteria..."
            rows={3}
          />
        </FormField>

        <FormField label="Phase (optional)">
          <select
            id="milestone-phase-select"
            className={inputClass}
            value={form.phaseId || ''}
            onChange={e => set('phaseId', e.target.value)}
          >
            <option value="">— No phase (standalone) —</option>
            {activePhases.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Target Date" required>
            <input
              id="milestone-target-date"
              type="date"
              className={inputClass}
              value={form.targetDate}
              onChange={e => set('targetDate', e.target.value)}
            />
          </FormField>
          <FormField label="Actual Date">
            <input
              id="milestone-actual-date"
              type="date"
              className={inputClass}
              value={form.actualDate || ''}
              onChange={e => set('actualDate', e.target.value || null)}
            />
          </FormField>
        </div>

        <FormField label="Status" required>
          <select
            id="milestone-status-select"
            className={inputClass}
            value={form.status}
            onChange={e => set('status', e.target.value)}
          >
            {Object.entries(MILESTONE_STATUSES).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.icon} {cfg.label}</option>
            ))}
          </select>
        </FormField>

        <div className="flex gap-3 pt-2">
          <button
            id="milestone-cancel-btn"
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            id="milestone-submit-btn"
            type="submit"
            className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            {editData ? 'Save Changes' : 'Add Milestone'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
