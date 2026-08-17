import React, { useState } from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './components/Dashboard/Dashboard';
import { TimelineView } from './components/Timeline/TimelineView';
import { ProjectsView } from './components/Projects/ProjectsView';
import { SettingsView } from './components/Settings/SettingsView';
import { PhaseForm } from './components/Panels/PhaseForm';
import { MilestoneForm } from './components/Panels/MilestoneForm';
import { Modal } from './components/UI/Modal';
import './index.css';

function NotificationsModal({ isOpen, onClose }) {
  const { activeMilestones } = useProject();
  const atRiskMilestones = activeMilestones.filter(m => m.status === 'at_risk' || m.status === 'delayed');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Activity & Notifications">
      <div className="space-y-3">
        {atRiskMilestones.length > 0 ? (
          atRiskMilestones.map(m => (
            <div key={m.id} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
              <span className="text-base">⚠️</span>
              <div>
                <h5 className="text-xs font-bold text-white">{m.title}</h5>
                <p className="text-[11px] text-amber-300/80 mt-0.5">
                  Target date is flagged as {m.status === 'delayed' ? 'Delayed' : 'At Risk'}.
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-slate-400">
            <span className="text-2xl">✨</span>
            <p className="text-xs mt-2">All project milestones are currently on track!</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

function AppContent() {
  const [view, setView] = useState('timeline'); // dashboard | timeline | projects | settings
  const [phaseFormOpen, setPhaseFormOpen] = useState(false);
  const [milestoneFormOpen, setMilestoneFormOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { activeMilestones } = useProject();

  const unreadAlerts = activeMilestones.filter(m => m.status === 'at_risk' || m.status === 'delayed').length;

  return (
    <div className="flex h-screen overflow-hidden app-bg text-slate-200">
      {/* Sidebar Navigation */}
      <Sidebar activeView={view} onViewChange={setView} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header
          className="flex items-center justify-between px-8 py-3.5 flex-shrink-0 z-10"
          style={{
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            background: 'rgba(11, 12, 22, 0.6)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* View Title */}
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-white capitalize tracking-wide">{view}</h2>
            <span className="text-slate-600 text-xs">·</span>
            <span className="text-xs text-slate-400 font-medium">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Calendar Quick Toggle */}
            <button
              onClick={() => setView('timeline')}
              title="Timeline Calendar"
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all text-xs"
            >
              📅
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setNotificationsOpen(true)}
              title="Notifications"
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all relative text-xs"
            >
              🔔
              {unreadAlerts > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 shadow-sm" />
              )}
            </button>

            {/* + Phase Button */}
            <button
              id="header-add-phase-btn"
              onClick={() => setPhaseFormOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-950/40 hover:bg-blue-900/50 border border-blue-500/30 text-blue-300 text-xs font-semibold transition-all"
            >
              <span>+</span> Phase
            </button>

            {/* + Milestone Button */}
            <button
              id="header-add-milestone-btn"
              onClick={() => setMilestoneFormOpen(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-500/25"
            >
              <span>+</span> Milestone
            </button>
          </div>
        </header>

        {/* Dynamic View Body */}
        <div className="flex-1 overflow-auto">
          {view === 'dashboard' && (
            <Dashboard
              onAddPhase={() => setPhaseFormOpen(true)}
              onAddMilestone={() => setMilestoneFormOpen(true)}
            />
          )}
          {view === 'timeline' && (
            <div className="h-full flex flex-col">
              <TimelineView
                onAddPhase={() => setPhaseFormOpen(true)}
                onAddMilestone={() => setMilestoneFormOpen(true)}
              />
            </div>
          )}
          {view === 'projects' && <ProjectsView onNewProject={() => {}} />}
          {view === 'settings' && <SettingsView />}
        </div>
      </main>

      {/* Forms & Modals */}
      <PhaseForm isOpen={phaseFormOpen} onClose={() => setPhaseFormOpen(false)} />
      <MilestoneForm isOpen={milestoneFormOpen} onClose={() => setMilestoneFormOpen(false)} />
      <NotificationsModal isOpen={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <ProjectProvider>
      <AppContent />
    </ProjectProvider>
  );
}

export default App;
