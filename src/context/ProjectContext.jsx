import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { createSampleProject } from '../data/sampleProject';

const STORAGE_KEY = 'milestone_visualizer_v1';

// ─── Initial State ───────────────────────────────────────────────────────────
function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.projects && parsed.projects.length > 0) {
        return parsed;
      }
    }
  } catch {}
  const sample = createSampleProject();
  return {
    projects: [sample.project],
    activeProjectId: sample.project.id,
    phases: sample.phases,
    milestones: sample.milestones,
  };
}

// ─── Reducer ─────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    // ── Projects ──
    case 'ADD_PROJECT': {
      const project = {
        id: uuidv4(),
        name: action.payload.name || 'New Project',
        startDate: action.payload.startDate || '',
        endDate: action.payload.endDate || '',
        description: action.payload.description || '',
      };
      return {
        ...state,
        projects: [...state.projects, project],
        activeProjectId: project.id,
      };
    }

    case 'EDIT_PROJECT': {
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
      };
    }

    case 'DELETE_PROJECT': {
      const remaining = state.projects.filter(p => p.id !== action.payload);
      return {
        ...state,
        projects: remaining,
        activeProjectId: remaining.length > 0 ? remaining[0].id : null,
      };
    }

    case 'SELECT_PROJECT': {
      return { ...state, activeProjectId: action.payload };
    }

    case 'LOAD_SAMPLE': {
      const sample = createSampleProject();
      const existingIdx = state.projects.findIndex(p => p.name === sample.project.name);
      let projects = state.projects;
      let projectId = sample.project.id;

      if (existingIdx >= 0) {
        // Replace the existing sample
        projects = [
          ...projects.slice(0, existingIdx),
          sample.project,
          ...projects.slice(existingIdx + 1),
        ];
        projectId = sample.project.id;
      } else {
        projects = [...projects, sample.project];
      }

      // Remove phases/milestones that belong to the replaced project
      const filteredPhases = state.phases.filter(p => p.projectId !== sample.project.id);
      const filteredMilestones = state.milestones.filter(m => m.projectId !== sample.project.id);

      return {
        ...state,
        projects,
        phases: [...filteredPhases, ...sample.phases],
        milestones: [...filteredMilestones, ...sample.milestones],
        activeProjectId: projectId,
      };
    }

    // ── Phases ──
    case 'ADD_PHASE': {
      const phase = {
        id: uuidv4(),
        projectId: state.activeProjectId,
        name: action.payload.name || 'New Phase',
        startDate: action.payload.startDate || '',
        targetEndDate: action.payload.targetEndDate || '',
        actualEndDate: action.payload.actualEndDate || null,
        status: action.payload.status || 'not_started',
        order: (state.phases.filter(p => p.projectId === state.activeProjectId).length),
      };
      return { ...state, phases: [...state.phases, phase] };
    }

    case 'EDIT_PHASE': {
      return {
        ...state,
        phases: state.phases.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
      };
    }

    case 'DELETE_PHASE': {
      return {
        ...state,
        phases: state.phases.filter(p => p.id !== action.payload),
        milestones: state.milestones.map(m =>
          m.phaseId === action.payload ? { ...m, phaseId: null } : m
        ),
      };
    }

    case 'REORDER_PHASES': {
      return { ...state, phases: action.payload };
    }

    // ── Milestones ──
    case 'ADD_MILESTONE': {
      const milestone = {
        id: uuidv4(),
        projectId: state.activeProjectId,
        phaseId: action.payload.phaseId || null,
        title: action.payload.title || 'New Milestone',
        description: action.payload.description || '',
        targetDate: action.payload.targetDate || '',
        actualDate: action.payload.actualDate || null,
        status: action.payload.status || 'upcoming',
      };
      return { ...state, milestones: [...state.milestones, milestone] };
    }

    case 'EDIT_MILESTONE': {
      return {
        ...state,
        milestones: state.milestones.map(m =>
          m.id === action.payload.id ? { ...m, ...action.payload } : m
        ),
      };
    }

    case 'DELETE_MILESTONE': {
      return {
        ...state,
        milestones: state.milestones.filter(m => m.id !== action.payload),
      };
    }

    case 'REORDER_MILESTONES': {
      return { ...state, milestones: action.payload };
    }

    case 'IMPORT': {
      return {
        ...state,
        ...action.payload,
      };
    }

    default:
      return state;
  }
}

// Ensure phases/milestones arrays exist (backwards compat)
function normalizeState(state) {
  return {
    ...state,
    phases: state.phases || [],
    milestones: state.milestones || [],
    projects: state.projects || [],
  };
}

// ─── Context ─────────────────────────────────────────────────────────────────
const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    () => normalizeState(getInitialState())
  );

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  // Derived selectors
  const activeProject = state.projects.find(p => p.id === state.activeProjectId) || null;
  const activePhases = state.phases
    .filter(p => p.projectId === state.activeProjectId)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const activeMilestones = state.milestones.filter(m => m.projectId === state.activeProjectId);

  const stats = (() => {
    const total = activeMilestones.length;
    const completed = activeMilestones.filter(m => m.status === 'completed').length;
    const atRisk = activeMilestones.filter(m => m.status === 'at_risk').length;
    const delayed = activeMilestones.filter(m => m.status === 'delayed').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, atRisk, delayed, pct };
  })();

  return (
    <ProjectContext.Provider value={{ state, dispatch, activeProject, activePhases, activeMilestones, stats }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used inside ProjectProvider');
  return ctx;
}
