import {
  format,
  parseISO,
  differenceInDays,
  addDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  eachWeekOfInterval,
  eachMonthOfInterval,
} from 'date-fns';

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy');
  } catch {
    return dateStr;
  }
}

export function formatShort(dateStr) {
  if (!dateStr) return '';
  try {
    return format(parseISO(dateStr), 'MMM d');
  } catch {
    return dateStr;
  }
}

export function toISO(date) {
  return format(date, 'yyyy-MM-dd');
}

export function today() {
  return toISO(new Date());
}

export function daysBetween(start, end) {
  try {
    return Math.max(0, differenceInDays(parseISO(end), parseISO(start)));
  } catch {
    return 0;
  }
}

export function dateToX(dateStr, startDate, totalDays, width) {
  if (!dateStr) return 0;
  const days = differenceInDays(parseISO(dateStr), parseISO(startDate));
  return (days / Math.max(totalDays, 1)) * width;
}

export function getTimelineRange(phases, milestones, project) {
  const dates = [];
  if (project?.startDate) dates.push(project.startDate);
  if (project?.endDate) dates.push(project.endDate);
  phases.forEach(p => {
    if (p.startDate) dates.push(p.startDate);
    if (p.targetEndDate) dates.push(p.targetEndDate);
    if (p.actualEndDate) dates.push(p.actualEndDate);
  });
  milestones.forEach(m => {
    if (m.targetDate) dates.push(m.targetDate);
    if (m.actualDate) dates.push(m.actualDate);
  });

  if (dates.length === 0) {
    const t = today();
    return { start: t, end: toISO(addDays(new Date(), 90)) };
  }

  const sorted = dates.filter(Boolean).sort();
  // Pad by ~10 days on start and ~14 days on end
  const startPadded = toISO(addDays(parseISO(sorted[0]), -10));
  const endPadded = toISO(addDays(parseISO(sorted[sorted.length - 1]), 18));
  return { start: startPadded, end: endPadded };
}

export function getDualRulerData(startDate, endDate) {
  try {
    const start = parseISO(startDate);
    const end = parseISO(endDate);

    const months = eachMonthOfInterval({ start, end });
    return months.map(m => {
      const mStart = startOfMonth(m);
      const mEnd = endOfMonth(m);
      const weeks = eachWeekOfInterval(
        { start: mStart, end: mEnd },
        { weekStartsOn: 1 }
      ).map((w, idx) => ({
        date: toISO(w),
        label: `W${idx + 1}`,
      }));

      return {
        monthDate: toISO(mStart),
        monthEnd: toISO(mEnd),
        monthLabel: format(m, 'MMMM yyyy'),
        shortMonth: format(m, 'MMM yyyy'),
        weeks,
      };
    });
  } catch {
    return [];
  }
}

export function getRulerTicks(startDate, endDate, zoom) {
  try {
    const start = parseISO(startDate);
    const end = parseISO(endDate);

    if (zoom === 'week') {
      return eachWeekOfInterval({ start, end }, { weekStartsOn: 1 }).map(d => ({
        date: toISO(d),
        label: format(d, 'MMM d'),
      }));
    } else if (zoom === 'month') {
      return eachMonthOfInterval({ start, end }).map(d => ({
        date: toISO(d),
        label: format(d, 'MMMM yyyy'),
      }));
    } else {
      const ticks = [];
      let cur = startOfQuarter(start);
      while (cur <= end) {
        ticks.push({
          date: toISO(cur),
          label: `Q${Math.ceil((cur.getMonth() + 1) / 3)} ${cur.getFullYear()}`,
        });
        cur = startOfQuarter(addDays(endOfQuarter(cur), 1));
      }
      return ticks;
    }
  } catch {
    return [];
  }
}

export { parseISO, format };
