import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { Modal } from '../UI/Modal';
import { PHASE_STATUSES } from '../../utils/statusConfig';
import { today } from '../../utils/dateUtils';

const EMPTY_PHASE = {
  name: '',
  startDate: '',
  targetEndDate: '',
  actualEndDate: '',
  status: 'not_started',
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

export function PhaseForm({ isOpen, onClose, editData = null }) {
  const { dispatch } = useProject();
  const [form, setForm] = useState(editData || EMPTY_PHASE);

  React.useEffect(() => {
    setForm(editData || EMPTY_PHASE);
  }, [editData, isOpen]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.startDate || !form.targetEndDate) return;
    if (editData) {
      dispatch({ type: 'EDIT_PHASE', payload: { ...form, id: editData.id } });
    } else {
      dispatch({ type: 'ADD_PHASE', payload: form });
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editData ? 'Edit Phase' : 'Add Phase'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="Phase Name" required>
          <input
            id="phase-name-input"
            className={inputClass}
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="e.g. Development, Testing..."
            autoFocus
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Start Date" required>
            <input
              id="phase-start-date"
              type="date"
              className={inputClass}
              value={form.startDate}
              onChange={e => set('startDate', e.target.value)}
            />
          </FormField>
          <FormField label="Target End Date" required>
            <input
              id="phase-target-end-date"
              type="date"
              className={inputClass}
              value={form.targetEndDate}
              onChange={e => set('targetEndDate', e.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Actual Completion Date">
          <input
            id="phase-actual-end-date"
            type="date"
            className={inputClass}
            value={form.actualEndDate || ''}
            onChange={e => set('actualEndDate', e.target.value || null)}
          />
        </FormField>

        <FormField label="Status" required>
          <select
            id="phase-status-select"
            className={inputClass}
            value={form.status}
            onChange={e => set('status', e.target.value)}
          >
            {Object.entries(PHASE_STATUSES).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.icon} {cfg.label}</option>
            ))}
          </select>
        </FormField>

        <div className="flex gap-3 pt-2">
          <button
            id="phase-cancel-btn"
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            id="phase-submit-btn"
            type="submit"
            className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            {editData ? 'Save Changes' : 'Add Phase'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
