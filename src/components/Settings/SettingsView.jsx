import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';

export function SettingsView() {
  const { state, dispatch, activeProject } = useProject();
  const [timelineDensity, setTimelineDensity] = useState('comfortable');
  const [showTodayMarker, setShowTodayMarker] = useState(true);
  const [showMilestoneChips, setShowMilestoneChips] = useState(true);
  const [notificationSaved, setNotificationSaved] = useState(false);

  const handleExport = () => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milestone-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          dispatch({ type: 'IMPORT', payload: data });
          alert('Project data imported successfully!');
        } catch {
          alert('Invalid backup JSON file.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to reset all data and load the initial sample?')) {
      dispatch({ type: 'LOAD_SAMPLE' });
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Customize your visualization preferences and manage your data.</p>
      </div>

      {/* Timeline Display Preferences */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <span>⚙️</span> Timeline Display
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-white/05">
            <div>
              <p className="text-sm font-medium text-white">Current Date Marker</p>
              <p className="text-xs text-slate-400">Display the glowing red vertical line for today's date</p>
            </div>
            <input
              type="checkbox"
              checked={showTodayMarker}
              onChange={(e) => setShowTodayMarker(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/05">
            <div>
              <p className="text-sm font-medium text-white">Milestone Chips on Bars</p>
              <p className="text-xs text-slate-400">Show attached milestone badges directly beneath phase bars</p>
            </div>
            <input
              type="checkbox"
              checked={showMilestoneChips}
              onChange={(e) => setShowMilestoneChips(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-white">Timeline Row Spacing</p>
              <p className="text-xs text-slate-400">Select standard or compact vertical density</p>
            </div>
            <select
              value={timelineDensity}
              onChange={(e) => setTimelineDensity(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="comfortable" className="bg-[#121324] text-white">Comfortable</option>
              <option value="compact" className="bg-[#121324] text-white">Compact</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Backup & Restore */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <span>💾</span> Data Management
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <button
            onClick={handleExport}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/05 hover:bg-white/10 border border-white/10 transition-all text-center group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">📥</span>
            <span className="text-xs font-semibold text-white">Export Backup</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Download full JSON data</span>
          </button>

          <button
            onClick={handleImport}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/05 hover:bg-white/10 border border-white/10 transition-all text-center group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">📤</span>
            <span className="text-xs font-semibold text-white">Import Backup</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Restore from JSON file</span>
          </button>

          <button
            onClick={handleClearData}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 transition-all text-center group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">🔄</span>
            <span className="text-xs font-semibold text-red-400">Reset Demo Data</span>
            <span className="text-[10px] text-red-400/60 mt-0.5">Re-populate sample project</span>
          </button>
        </div>
      </div>
    </div>
  );
}
