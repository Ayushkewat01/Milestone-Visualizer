import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { Modal } from '../UI/Modal';

function ProjectModal({ isOpen, onClose, editData }) {
  const { dispatch } = useProject();
  const [form, setForm] = useState(
    editData || { name: '', startDate: '', endDate: '', description: '' }
  );

  React.useEffect(() => {
    setForm(editData || { name: '', startDate: '', endDate: '', description: '' });
  }, [editData, isOpen]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editData) {
      dispatch({ type: 'EDIT_PROJECT', payload: form });
    } else {
      dispatch({ type: 'ADD_PROJECT', payload: form });
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editData ? 'Edit Project' : 'Create New Project'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">Project Name <span className="text-red-400">*</span></label>
          <input id="project-name-input" className={inputClass} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Project Aurora — Web Launch" autoFocus />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">Start Date</label>
            <input id="project-start-date" type="date" className={inputClass} value={form.startDate} onChange={e => set('startDate', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">Target End Date</label>
            <input id="project-end-date" type="date" className={inputClass} value={form.endDate} onChange={e => set('endDate', e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">Description</label>
          <textarea id="project-description" className={`${inputClass} resize-none`} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief summary of goals and deliverables..." rows={3} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-colors">Cancel</button>
          <button id="project-submit-btn" type="submit" className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-blue-500/25">{editData ? 'Save Changes' : 'Create Project'}</button>
        </div>
      </form>
    </Modal>
  );
}

function HelpModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Milestone Visualizer Guide">
      <div className="space-y-4 text-xs text-slate-300">
        <p className="leading-relaxed">
          Welcome to <strong className="text-white">Milestone Visualizer</strong> — your centralized roadmap timeline and milestone tracker.
        </p>
        <div className="bg-white/05 p-3 rounded-xl space-y-2 border border-white/05">
          <p className="font-semibold text-white">✨ Keyboard & Navigation Shortcuts:</p>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li>Click any phase or milestone bar to view details and cycle status.</li>
            <li>Use the <span className="text-blue-300">Week / Month / Quarter</span> toggle to zoom your roadmap view.</li>
            <li>Click <span className="text-blue-300">+ Phase</span> or <span className="text-violet-300">+ Milestone</span> in the top bar to add new timeline items.</li>
            <li>Export and backup your data anytime from Settings or the sidebar.</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

function AccountModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Account">
      <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/05 border border-white/10 mb-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-xl font-bold text-white shadow-md">
          A
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">Team Lead / Developer</h4>
          <p className="text-xs text-slate-400">Local Workspace Active</p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
            Auto-Sync Enabled
          </span>
        </div>
      </div>
      <p className="text-xs text-slate-400 text-center pb-2">
        Project changes are continuously saved to your browser storage.
      </p>
    </Modal>
  );
}

export function Sidebar({ activeView, onViewChange, onNewProjectRequested }) {
  const { state, dispatch, activeProject } = useProject();
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const openNewProject = () => {
    if (onNewProjectRequested) {
      onNewProjectRequested();
    } else {
      setNewProjectOpen(true);
    }
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  return (
    <aside
      className="flex flex-col h-full flex-shrink-0 z-20"
      style={{
        width: 230,
        background: 'rgba(13, 14, 25, 0.95)',
        borderRight: '1px solid rgba(255, 255, 255, 0.07)',
      }}
    >
      {/* Brand Header */}
      <div className="px-6 pt-6 pb-5">
        <h1 className="text-xl font-extrabold text-blue-500 tracking-tight leading-tight">
          Milestone
        </h1>
        <p className="text-xs font-medium text-slate-400 leading-tight">Visualizer</p>
      </div>

      {/* Main Navigation */}
      <nav className="px-3 py-2 space-y-1 flex-1">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                isActive
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <span className={`w-5 flex items-center justify-center ${isActive ? 'text-blue-400' : 'text-slate-400'}`}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 space-y-3 border-t border-white/05">
        {/* + New Project Button */}
        <button
          id="sidebar-new-project-btn"
          onClick={openNewProject}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
        >
          <span>+</span> New Project
        </button>

        {/* Help & Account Links */}
        <div className="space-y-1 pt-1">
          <button
            onClick={() => setHelpOpen(true)}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/05 transition-all text-left"
          >
            <span className="text-sm">❓</span>
            <span>Help</span>
          </button>
          <button
            onClick={() => setAccountOpen(true)}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/05 transition-all text-left"
          >
            <span className="text-sm">👤</span>
            <span>Account</span>
          </button>
        </div>
      </div>

      <ProjectModal
        isOpen={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        editData={null}
      />
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      <AccountModal isOpen={accountOpen} onClose={() => setAccountOpen(false)} />
    </aside>
  );
}
