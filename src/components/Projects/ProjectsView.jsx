import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { formatDate } from '../../utils/dateUtils';
import { StatusBadge } from '../UI/StatusBadge';

export function ProjectsView({ onNewProject }) {
  const { state, dispatch, activeProject } = useProject();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProjects = state.projects.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Projects</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage and track all your active project roadmaps.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all w-48 sm:w-64"
            />
          </div>
          <button
            onClick={onNewProject}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/25 transition-all"
          >
            <span>+</span> New Project
          </button>
        </div>
      </div>

      {/* Grid of Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.map((project) => {
          const isActive = project.id === state.activeProjectId;
          const projectPhases = state.phases.filter(p => p.projectId === project.id);
          const projectMilestones = state.milestones.filter(m => m.projectId === project.id);
          const completedCount = projectMilestones.filter(m => m.status === 'completed').length;
          const pct = projectMilestones.length > 0
            ? Math.round((completedCount / projectMilestones.length) * 100)
            : 0;

          return (
            <div
              key={project.id}
              onClick={() => dispatch({ type: 'SELECT_PROJECT', payload: project.id })}
              className={`p-5 rounded-2xl cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden group ${
                isActive
                  ? 'bg-blue-950/20 border-2 border-blue-500/50 shadow-lg shadow-blue-500/10'
                  : 'bg-white/[0.03] hover:bg-white/[0.06] border border-white/10'
              }`}
            >
              {isActive && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Active
                </span>
              )}

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                    🗂️
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {project.startDate ? formatDate(project.startDate) : 'No start'} → {project.endDate ? formatDate(project.endDate) : 'No end'}
                    </p>
                  </div>
                </div>

                {project.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {project.description}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-white/05">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Progress</span>
                  <span className="font-semibold text-white">{pct}%</span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>{projectPhases.length} Phases</span>
                  <span>{projectMilestones.length} Milestones</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-16 bg-white/[0.02] border border-white/05 rounded-2xl">
          <p className="text-4xl mb-3">🔍</p>
          <h3 className="text-base font-medium text-white mb-1">No projects found</h3>
          <p className="text-xs text-slate-500">Try creating a new project or adjusting your search term.</p>
        </div>
      )}
    </div>
  );
}
