import React, { useRef, useState, useEffect } from 'react';
import { useProject } from '../../context/ProjectContext';
import {
  getTimelineRange,
  dateToX,
  daysBetween,
  today,
  getDualRulerData,
  formatShort,
  formatDate,
} from '../../utils/dateUtils';
import { getMilestoneStatus, getPhaseStatus } from '../../utils/statusConfig';
import { DetailPanel } from '../Panels/DetailPanel';
import { StatusBadge } from '../UI/StatusBadge';

// Layout dimensions
const ROW_HEIGHT = 86;
const RULER_HEIGHT = 58;
const LABEL_WIDTH = 220;
const MIN_CANVAS_WIDTH = 950;
const ZOOM_PX = { week: 140, month: 65, quarter: 32 };

const PHASE_AVATARS = {
  'planning & requirements': { icon: '📋', gradient: 'linear-gradient(135deg, #6366f1, #a855f7)' },
  'ui/ux design': { icon: '🎨', gradient: 'linear-gradient(135deg, #10b981, #06b6d4)' },
  'development': { icon: '⚡', gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
  'testing & qa': { icon: '🧪', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
  'deployment & launch': { icon: '🚀', gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)' },
  'deployment': { icon: '🚀', gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)' },
};

function getPhaseAvatar(name = '') {
  const key = name.toLowerCase().trim();
  for (const [k, val] of Object.entries(PHASE_AVATARS)) {
    if (key.includes(k) || k.includes(key)) return val;
  }
  return { icon: '🗂️', gradient: 'linear-gradient(135deg, #475569, #334155)' };
}

export function TimelineView({ onAddPhase, onAddMilestone }) {
  const { activeProject, activePhases, activeMilestones } = useProject();
  const containerRef = useRef(null);
  const [zoom, setZoom] = useState('month'); // week | month | quarter
  const [selected, setSelected] = useState(null); // { item, type }
  const [tooltip, setTooltip] = useState(null); // { x, y, text }
  const [containerWidth, setContainerWidth] = useState(1000);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  if (!activeProject) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="text-6xl mb-4 opacity-30">📅</div>
        <h2 className="text-2xl font-bold text-white mb-2">No Project Selected</h2>
        <p className="text-slate-400 text-sm">Create or select a project to view its timeline.</p>
      </div>
    );
  }

  if (activePhases.length === 0 && activeMilestones.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 fade-in">
        <div className="text-6xl mb-4 opacity-40">🗓️</div>
        <h2 className="text-xl font-bold text-white mb-2">Timeline is empty</h2>
        <p className="text-slate-400 text-sm mb-6">Add phases and milestones to see them on the timeline.</p>
        <div className="flex gap-3">
          <button
            id="timeline-add-phase-btn"
            onClick={onAddPhase}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            + Add Phase
          </button>
          <button
            id="timeline-add-milestone-btn"
            onClick={onAddMilestone}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
          >
            + Add Milestone
          </button>
        </div>
      </div>
    );
  }

  const range = getTimelineRange(activePhases, activeMilestones, activeProject);
  const totalDays = Math.max(daysBetween(range.start, range.end), 1);
  const pxPerDay = ZOOM_PX[zoom];
  const timelineWidth = Math.max(MIN_CANVAS_WIDTH, totalDays * pxPerDay);
  const todayX = dateToX(today(), range.start, totalDays, timelineWidth);
  const rulerData = getDualRulerData(range.start, range.end);

  const standaloneMilestones = activeMilestones.filter(m => !m.phaseId);
  const totalRows = activePhases.length + (standaloneMilestones.length > 0 ? 1 : 0);
  const svgHeight = RULER_HEIGHT + totalRows * ROW_HEIGHT + 30;

  const getX = (dateStr) => dateToX(dateStr, range.start, totalDays, timelineWidth);

  return (
    <div className="flex flex-col h-full p-6 space-y-4 max-w-[1600px] mx-auto w-full fade-in">
      {/* Top Toolbar (Segmented Zoom + Status Legend) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Zoom Selector */}
        <div className="flex items-center bg-white/[0.04] p-1 rounded-xl border border-white/10">
          {(['week', 'month', 'quarter']).map((z) => (
            <button
              key={z}
              id={`zoom-${z}-btn`}
              onClick={() => setZoom(z)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                zoom === z
                  ? 'bg-slate-800 text-white shadow-md border border-white/15'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        {/* Status Legend Pill */}
        <div className="flex flex-wrap items-center gap-3.5 bg-white/[0.04] px-4 py-2 rounded-xl border border-white/10 text-xs">
          {[
            { label: 'Completed', hex: '#10b981' },
            { label: 'On Track', hex: '#3b82f6' },
            { label: 'At Risk', hex: '#f59e0b' },
            { label: 'Delayed', hex: '#ef4444' },
            { label: 'Upcoming', hex: '#64748b' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: item.hex, boxShadow: `0 0 6px ${item.hex}` }}
              />
              <span className="text-slate-300 font-medium text-[11px]">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Gantt Timeline Card */}
      <div className="flex-1 min-h-[480px] rounded-2xl overflow-hidden flex border border-white/10 timeline-card shadow-2xl">
        {/* Left Fixed Column: PHASES List */}
        <div
          className="flex-shrink-0 flex flex-col z-10"
          style={{
            width: LABEL_WIDTH,
            background: '#121424',
            borderRight: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center px-5 font-bold text-[11px] uppercase tracking-wider text-slate-400"
            style={{
              height: RULER_HEIGHT,
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            PHASES
          </div>

          {/* Phase Rows */}
          <div className="flex-1 overflow-y-hidden">
            {activePhases.map((phase) => {
              const avatar = getPhaseAvatar(phase.name);
              const isSelected = selected?.item?.id === phase.id;

              return (
                <div
                  key={phase.id}
                  onClick={() => setSelected({ item: phase, type: 'phase' })}
                  className={`flex items-center gap-3 px-4 cursor-pointer transition-all ${
                    isSelected ? 'bg-white/10' : 'hover:bg-white/[0.04]'
                  }`}
                  style={{
                    height: ROW_HEIGHT,
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-sm shadow-md flex-shrink-0"
                    style={{ background: avatar.gradient }}
                  >
                    {avatar.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-white truncate leading-tight">
                      {phase.name}
                    </h4>
                    <div className="mt-1">
                      <StatusBadge status={phase.status} type="phase" showPrefix={true} />
                    </div>
                  </div>
                </div>
              );
            })}

            {standaloneMilestones.length > 0 && (
              <div
                className="flex items-center px-5"
                style={{
                  height: ROW_HEIGHT,
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-xs text-slate-400 mr-2.5">
                  📌
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300">Milestones</h4>
                  <p className="text-[10px] text-slate-500">Standalone</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Scrollable Timeline Canvas */}
        <div
          ref={containerRef}
          className="flex-1 overflow-x-auto overflow-y-auto relative"
          style={{ background: '#0e101f' }}
        >
          <svg
            width={timelineWidth}
            height={svgHeight}
            style={{ display: 'block', minWidth: timelineWidth }}
          >
            <defs>
              {/* Status Gradients */}
              <linearGradient id="grad-completed" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
              <linearGradient id="grad-in_progress" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
              <linearGradient id="grad-at_risk" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="grad-delayed" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
              <linearGradient id="grad-not_started" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            {/* Background Row Striping */}
            {activePhases.map((phase, i) => (
              <g key={`row-grid-${phase.id}`}>
                <rect
                  x={0}
                  y={RULER_HEIGHT + i * ROW_HEIGHT}
                  width={timelineWidth}
                  height={ROW_HEIGHT}
                  fill={i % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'transparent'}
                />
                <line
                  x1={0}
                  y1={RULER_HEIGHT + (i + 1) * ROW_HEIGHT}
                  x2={timelineWidth}
                  y2={RULER_HEIGHT + (i + 1) * ROW_HEIGHT}
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth={1}
                />
              </g>
            ))}

            {/* Dual Ruler Header */}
            {/* Top Month Row */}
            <rect
              x={0}
              y={0}
              width={timelineWidth}
              height={RULER_HEIGHT}
              fill="#121424"
            />
            <line
              x1={0}
              y1={RULER_HEIGHT / 2}
              x2={timelineWidth}
              y2={RULER_HEIGHT / 2}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1}
            />
            <line
              x1={0}
              y1={RULER_HEIGHT}
              x2={timelineWidth}
              y2={RULER_HEIGHT}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={1}
            />

            {/* Month & Week headers */}
            {rulerData.map((m) => {
              const startX = getX(m.monthDate);
              const endX = getX(m.monthEnd);
              const monthWidth = Math.max(endX - startX, 40);

              return (
                <g key={`month-${m.monthDate}`}>
                  {/* Month Label */}
                  <text
                    x={startX + monthWidth / 2}
                    y={19}
                    fill="#e2e8f0"
                    fontSize={11}
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                    textAnchor="middle"
                  >
                    {m.monthLabel}
                  </text>
                  {/* Month Divider line */}
                  <line
                    x1={startX}
                    y1={0}
                    x2={startX}
                    y2={svgHeight}
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth={1}
                  />

                  {/* Week sub-ticks */}
                  {m.weeks.map((w) => {
                    const wX = getX(w.date);
                    return (
                      <g key={`week-${w.date}`}>
                        <text
                          x={wX + 14}
                          y={46}
                          fill="#64748b"
                          fontSize={10}
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                        >
                          {w.label}
                        </text>
                        {/* Vertical gridline down the entire canvas */}
                        <line
                          x1={wX}
                          y1={RULER_HEIGHT / 2}
                          x2={wX}
                          y2={svgHeight}
                          stroke="rgba(255,255,255,0.03)"
                          strokeWidth={1}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Phase Duration Bars */}
            {activePhases.map((phase, i) => {
              const rowY = RULER_HEIGHT + i * ROW_HEIGHT;
              const barY = rowY + 28;
              const startX = phase.startDate ? getX(phase.startDate) : 0;
              const endX = phase.targetEndDate ? getX(phase.targetEndDate) : startX + 90;
              const barW = Math.max(endX - startX, 24);
              const cfg = getPhaseStatus(phase.status);
              const gradId = `grad-${phase.status}`;
              const isSelected = selected?.item?.id === phase.id;

              // Phase milestones
              const phaseMilestones = activeMilestones.filter(
                (m) => m.phaseId === phase.id && m.targetDate
              );

              return (
                <g key={phase.id}>
                  {/* Date range above bar */}
                  <text
                    x={startX + 2}
                    y={barY - 8}
                    fill="#94a3b8"
                    fontSize={10}
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {phase.startDate ? formatShort(phase.startDate) : ''}
                    {phase.startDate && phase.targetEndDate ? ' - ' : ''}
                    {phase.targetEndDate ? formatShort(phase.targetEndDate) : ''}
                  </text>

                  {/* Main Rounded Capsule Bar */}
                  <rect
                    x={startX}
                    y={barY}
                    width={barW}
                    height={16}
                    rx={8}
                    fill={`url(#${gradId})`}
                    fillOpacity={isSelected ? 1 : 0.9}
                    stroke={cfg.hex}
                    strokeWidth={isSelected ? 2 : 0}
                    style={{
                      cursor: 'pointer',
                      filter: isSelected ? `drop-shadow(0 0 10px ${cfg.hex})` : 'none',
                    }}
                    onClick={() => setSelected({ item: phase, type: 'phase' })}
                    onMouseEnter={(e) =>
                      setTooltip({
                        x: e.clientX,
                        y: e.clientY,
                        text: `${phase.name} (${cfg.label})`,
                      })
                    }
                    onMouseLeave={() => setTooltip(null)}
                  />

                  {/* Milestone Chips attached under the bar */}
                  {phaseMilestones.map((m, idx) => {
                    const mX = getX(m.targetDate);
                    const mCfg = getMilestoneStatus(m.status);
                    const chipOffset = idx * 95;
                    const chipX = Math.max(startX + chipOffset, mX - 35);
                    const isMSelected = selected?.item?.id === m.id;

                    return (
                      <foreignObject
                        key={m.id}
                        x={chipX}
                        y={barY + 22}
                        width={90}
                        height={26}
                      >
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected({ item: m, type: 'milestone' });
                          }}
                          onMouseEnter={(e) =>
                            setTooltip({
                              x: e.clientX,
                              y: e.clientY,
                              text: `Milestone: ${m.title} (${mCfg.label} - ${formatDate(m.targetDate)})`,
                            })
                          }
                          onMouseLeave={() => setTooltip(null)}
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white cursor-pointer transition-all border ${
                            isMSelected
                              ? 'bg-blue-600 border-blue-400 shadow-lg shadow-blue-500/40'
                              : 'bg-black/60 hover:bg-black/80 border-white/20'
                          }`}
                          style={{ backdropFilter: 'blur(8px)' }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: mCfg.hex }}
                          />
                          <span className="truncate">{m.title}</span>
                        </div>
                      </foreignObject>
                    );
                  })}
                </g>
              );
            })}

            {/* Standalone Milestones Row */}
            {standaloneMilestones.length > 0 && (
              <g>
                {standaloneMilestones.map((m, idx) => {
                  const mX = getX(m.targetDate);
                  const mCfg = getMilestoneStatus(m.status);
                  const rowY = RULER_HEIGHT + activePhases.length * ROW_HEIGHT;
                  const isMSelected = selected?.item?.id === m.id;

                  return (
                    <foreignObject
                      key={m.id}
                      x={mX - 40}
                      y={rowY + 28}
                      width={100}
                      height={28}
                    >
                      <div
                        onClick={() => setSelected({ item: m, type: 'milestone' })}
                        onMouseEnter={(e) =>
                          setTooltip({
                            x: e.clientX,
                            y: e.clientY,
                            text: `Milestone: ${m.title} (${mCfg.label} - ${formatDate(m.targetDate)})`,
                          })
                        }
                        onMouseLeave={() => setTooltip(null)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold text-white cursor-pointer transition-all border ${
                          isMSelected
                            ? 'bg-violet-600 border-violet-400 shadow-lg shadow-violet-500/40'
                            : 'bg-slate-900/90 hover:bg-slate-800 border-white/20'
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ background: mCfg.hex }}
                        />
                        <span className="truncate">{m.title}</span>
                      </div>
                    </foreignObject>
                  );
                })}
              </g>
            )}

            {/* Glowing Red "Today" Line Marker */}
            {todayX >= 0 && todayX <= timelineWidth && (
              <g>
                {/* Vertical Red Line */}
                <line
                  x1={todayX}
                  y1={RULER_HEIGHT / 2}
                  x2={todayX}
                  y2={svgHeight}
                  stroke="#ef4444"
                  strokeWidth={2}
                  className="glow-red-line"
                />
                {/* Top Glowing Beacon Pin Dot */}
                <circle
                  cx={todayX}
                  cy={RULER_HEIGHT / 2}
                  r={5}
                  fill="#ef4444"
                  className="glow-beacon"
                />
                <circle
                  cx={todayX}
                  cy={RULER_HEIGHT / 2}
                  r={9}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth={1.5}
                  opacity={0.4}
                  className="pulse-dot"
                />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Floating Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 px-3 py-1.5 rounded-xl text-xs text-white pointer-events-none shadow-2xl"
          style={{
            left: tooltip.x + 14,
            top: tooltip.y - 32,
            background: 'rgba(15, 17, 30, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            maxWidth: 260,
            backdropFilter: 'blur(12px)',
          }}
        >
          {tooltip.text}
        </div>
      )}

      {/* Detail Slideout Panel */}
      {selected && (
        <DetailPanel
          item={selected.item}
          type={selected.type}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
