import { v4 as uuidv4 } from 'uuid';
import { today } from '../utils/dateUtils';
import { format, addDays, addMonths, parseISO } from 'date-fns';

function d(offset) {
  return format(addDays(new Date(), offset), 'yyyy-MM-dd');
}

export function createSampleProject() {
  const projectId = uuidv4();

  const phases = [
    {
      id: uuidv4(),
      projectId,
      name: 'Planning & Requirements',
      startDate: d(-60),
      targetEndDate: d(-42),
      actualEndDate: d(-44),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      name: 'UI/UX Design',
      startDate: d(-44),
      targetEndDate: d(-21),
      actualEndDate: d(-18),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      name: 'Development',
      startDate: d(-20),
      targetEndDate: d(14),
      actualEndDate: null,
      status: 'in_progress',
    },
    {
      id: uuidv4(),
      projectId,
      name: 'Testing & QA',
      startDate: d(12),
      targetEndDate: d(35),
      actualEndDate: null,
      status: 'not_started',
    },
    {
      id: uuidv4(),
      projectId,
      name: 'Deployment & Launch',
      startDate: d(33),
      targetEndDate: d(50),
      actualEndDate: null,
      status: 'not_started',
    },
  ];

  const [p1, p2, p3, p4, p5] = phases;

  const milestones = [
    {
      id: uuidv4(),
      projectId,
      phaseId: p1.id,
      title: 'PRD Finalized',
      description: 'Product requirements document reviewed and approved by all stakeholders.',
      targetDate: d(-50),
      actualDate: d(-51),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p1.id,
      title: 'Tech Stack Decided',
      description: 'Engineering team selects frontend framework, backend, and database.',
      targetDate: d(-45),
      actualDate: d(-44),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p2.id,
      title: 'Wireframes Approved',
      description: 'Low-fidelity wireframes presented and signed off by product owner.',
      targetDate: d(-35),
      actualDate: d(-33),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p2.id,
      title: 'Design System Ready',
      description: 'Component library, color palette, and typography guidelines published.',
      targetDate: d(-22),
      actualDate: d(-20),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p3.id,
      title: 'API Contracts Defined',
      description: 'OpenAPI spec written for all major endpoints.',
      targetDate: d(-14),
      actualDate: d(-13),
      status: 'completed',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p3.id,
      title: 'Core Features Complete',
      description: 'CRUD operations, authentication, and main data flows implemented.',
      targetDate: d(5),
      actualDate: null,
      status: 'on_track',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p3.id,
      title: 'Integration Tests Passing',
      description: 'All integration tests green on CI/CD pipeline.',
      targetDate: d(10),
      actualDate: null,
      status: 'at_risk',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p4.id,
      title: 'Beta Build Released',
      description: 'Internal beta available for QA team and selected users.',
      targetDate: d(18),
      actualDate: null,
      status: 'upcoming',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p4.id,
      title: 'Bug Bash Complete',
      description: 'All P0/P1 bugs resolved, P2 bugs triaged.',
      targetDate: d(30),
      actualDate: null,
      status: 'upcoming',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p5.id,
      title: 'Staging Deployment',
      description: 'Production-ready build deployed to staging environment.',
      targetDate: d(38),
      actualDate: null,
      status: 'upcoming',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p5.id,
      title: '🚀 Public Launch',
      description: 'Product goes live for all users. Marketing campaign begins.',
      targetDate: d(48),
      actualDate: null,
      status: 'upcoming',
    },
    {
      id: uuidv4(),
      projectId,
      phaseId: p3.id,
      title: 'Performance Audit',
      description: 'Lighthouse scores ≥90, load time < 2s. Identified bottlenecks fixed.',
      targetDate: d(8),
      actualDate: null,
      status: 'delayed',
    },
  ];

  return {
    project: {
      id: projectId,
      name: 'Project Aurora — Web Platform Launch',
      startDate: d(-60),
      endDate: d(50),
      description: 'Full-stack web platform for internal team collaboration and client reporting.',
    },
    phases,
    milestones,
  };
}
