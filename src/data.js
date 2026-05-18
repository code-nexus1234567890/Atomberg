// ═══════════════════════════════════════════════
// INITIAL DATA & CONSTANTS
// ═══════════════════════════════════════════════

export const THRUST_AREAS = [
  { value: 'revenue', label: 'Revenue Growth', color: '#0EA5E9' },
  { value: 'efficiency', label: 'Operational Efficiency', color: '#8B5CF6' },
  { value: 'safety', label: 'Safety & Compliance', color: '#10B981' },
  { value: 'innovation', label: 'Innovation & Learning', color: '#F59E0B' },
  { value: 'customer', label: 'Customer Satisfaction', color: '#EC4899' },
];

export const UOM_TYPES = [
  { value: 'min_numeric', label: 'Min (Numeric/%)', icon: 'TrendingUp', desc: 'Higher is better — score = (Actual ÷ Target) × 100' },
  { value: 'max_numeric', label: 'Max (Numeric)', icon: 'TrendingDown', desc: 'Lower is better — score = (Target ÷ Actual) × 100' },
  { value: 'timeline', label: 'Timeline', icon: 'Calendar', desc: 'On-time completion — 100 if on/before deadline, else 0' },
  { value: 'zero_based', label: 'Zero-Based', icon: 'Target', desc: 'Zero incidents — 100 if achieved 0, else 0' },
];

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

export const SCHEDULE = {
  goalSetting: { label: 'Goal Setting', month: 'May', open: true },
  Q1: { label: 'Q1 Check-in', month: 'July', open: false },
  Q2: { label: 'Q2 Check-in', month: 'October', open: true },
  Q3: { label: 'Q3 Check-in', month: 'January', open: false },
  Q4: { label: 'Q4 / Annual Review', month: 'March/April', open: false },
};

export const INITIAL_USERS = {
  emp1: { id: 'emp1', name: 'Priya Sharma', role: 'employee', managerId: 'mgr1', dept: 'Sales', avatar: '👩‍💼' },
  emp2: { id: 'emp2', name: 'Rahul Gupta', role: 'employee', managerId: 'mgr1', dept: 'Sales', avatar: '👨‍💼' },
  emp3: { id: 'emp3', name: 'Anita Desai', role: 'employee', managerId: 'mgr2', dept: 'Engineering', avatar: '👩‍💻' },
  mgr1: { id: 'mgr1', name: 'Vikram Nair', role: 'manager', managerId: null, dept: 'Sales', avatar: '👨‍💼' },
  mgr2: { id: 'mgr2', name: 'Sunita Patel', role: 'manager', managerId: null, dept: 'Engineering', avatar: '👩‍💼' },
  admin: { id: 'admin', name: 'HR Admin', role: 'admin', managerId: null, dept: 'Human Resources', avatar: '🛡️' },
};

let _goalId = 10;
export const nextGoalId = () => `goal_${++_goalId}`;

let _auditId = 100;
export const nextAuditId = () => `audit_${++_auditId}`;

export const INITIAL_GOALS = {
  goal_1: {
    id: 'goal_1', employeeId: 'emp1', title: 'Increase Sales Revenue',
    description: 'Drive quarterly sales revenue growth by expanding client base and upselling existing accounts. Focus on enterprise segment with deal sizes above ₹10L.',
    thrustArea: 'revenue', uom: 'min_numeric', target: 120, weightage: 40,
    approvalStatus: 'approved', lockedAt: '2025-05-15T10:30:00Z', sharedGoalId: null,
    achievement: 95, status: 'on_track',
    q1Achievement: 85, q2Achievement: 95, q3Achievement: null, q4Achievement: null,
    returnReason: null, checkinComments: [
      { quarter: 'Q1', comment: 'Good start, keep pushing on enterprise deals.', managerId: 'mgr1', date: '2025-07-20' },
      { quarter: 'Q2', comment: 'Solid progress. Close the Acme deal to hit target.', managerId: 'mgr1', date: '2025-10-15' },
    ],
  },
  goal_2: {
    id: 'goal_2', employeeId: 'emp1', title: 'Reduce Client Onboarding TAT',
    description: 'Streamline the client onboarding process to reduce turnaround time from current 14 days average to 7 days maximum.',
    thrustArea: 'efficiency', uom: 'max_numeric', target: 7, weightage: 30,
    approvalStatus: 'approved', lockedAt: '2025-05-15T10:30:00Z', sharedGoalId: null,
    achievement: 9, status: 'on_track',
    q1Achievement: 12, q2Achievement: 9, q3Achievement: null, q4Achievement: null,
    returnReason: null, checkinComments: [
      { quarter: 'Q1', comment: 'TAT still high. Work with ops to automate steps 3-5.', managerId: 'mgr1', date: '2025-07-20' },
    ],
  },
  goal_3: {
    id: 'goal_3', employeeId: 'emp1', title: 'Zero Safety Incidents',
    description: 'Maintain zero safety incidents across all client site visits and warehouse operations throughout the fiscal year.',
    thrustArea: 'safety', uom: 'zero_based', target: 0, weightage: 30,
    approvalStatus: 'approved', lockedAt: '2025-05-15T10:30:00Z', sharedGoalId: null,
    achievement: 0, status: 'completed',
    q1Achievement: 0, q2Achievement: 0, q3Achievement: null, q4Achievement: null,
    returnReason: null, checkinComments: [],
  },
  goal_4: {
    id: 'goal_4', employeeId: 'emp2', title: 'Expand Regional Client Base',
    description: 'Acquire 15 new enterprise clients in the Western region through targeted outreach campaigns and partner channel activation.',
    thrustArea: 'revenue', uom: 'min_numeric', target: 15, weightage: 50,
    approvalStatus: 'pending', lockedAt: null, sharedGoalId: null,
    achievement: null, status: 'not_started',
    q1Achievement: null, q2Achievement: null, q3Achievement: null, q4Achievement: null,
    returnReason: null, checkinComments: [],
  },
  goal_5: {
    id: 'goal_5', employeeId: 'emp2', title: 'Improve CRM Data Quality',
    description: 'Ensure 95% accuracy in CRM data entries by implementing weekly audit checks and conducting team training sessions.',
    thrustArea: 'efficiency', uom: 'min_numeric', target: 95, weightage: 50,
    approvalStatus: 'pending', lockedAt: null, sharedGoalId: null,
    achievement: null, status: 'not_started',
    q1Achievement: null, q2Achievement: null, q3Achievement: null, q4Achievement: null,
    returnReason: null, checkinComments: [],
  },
};

export const INITIAL_AUDIT_LOG = [
  { id: 'audit_1', action: 'goal_created', goalId: 'goal_1', actorId: 'emp1', details: 'Created goal: Increase Sales Revenue', timestamp: '2025-05-01T09:00:00Z' },
  { id: 'audit_2', action: 'goal_submitted', goalId: 'goal_1', actorId: 'emp1', details: 'Submitted for approval', timestamp: '2025-05-01T09:30:00Z' },
  { id: 'audit_3', action: 'goal_approved', goalId: 'goal_1', actorId: 'mgr1', details: 'Approved by Vikram Nair', timestamp: '2025-05-15T10:30:00Z' },
  { id: 'audit_4', action: 'goal_created', goalId: 'goal_2', actorId: 'emp1', details: 'Created goal: Reduce Client Onboarding TAT', timestamp: '2025-05-01T09:05:00Z' },
  { id: 'audit_5', action: 'goal_approved', goalId: 'goal_2', actorId: 'mgr1', details: 'Approved by Vikram Nair', timestamp: '2025-05-15T10:30:00Z' },
  { id: 'audit_6', action: 'goal_created', goalId: 'goal_3', actorId: 'emp1', details: 'Created goal: Zero Safety Incidents', timestamp: '2025-05-01T09:10:00Z' },
  { id: 'audit_7', action: 'goal_approved', goalId: 'goal_3', actorId: 'mgr1', details: 'Approved by Vikram Nair', timestamp: '2025-05-15T10:30:00Z' },
  { id: 'audit_8', action: 'checkin_logged', goalId: 'goal_1', actorId: 'emp1', details: 'Q1 check-in: achievement = 85', timestamp: '2025-07-20T14:00:00Z' },
  { id: 'audit_9', action: 'checkin_logged', goalId: 'goal_2', actorId: 'emp1', details: 'Q1 check-in: achievement = 12', timestamp: '2025-07-20T14:05:00Z' },
  { id: 'audit_10', action: 'goal_submitted', goalId: 'goal_4', actorId: 'emp2', details: 'Submitted for approval', timestamp: '2025-05-10T11:00:00Z' },
  { id: 'audit_11', action: 'goal_submitted', goalId: 'goal_5', actorId: 'emp2', details: 'Submitted for approval', timestamp: '2025-05-10T11:05:00Z' },
  { id: 'audit_12', action: 'checkin_logged', goalId: 'goal_1', actorId: 'emp1', details: 'Q2 check-in: achievement = 95', timestamp: '2025-10-15T14:00:00Z' },
  { id: 'audit_13', action: 'manager_comment', goalId: 'goal_1', actorId: 'mgr1', details: 'Q2 comment added', timestamp: '2025-10-16T10:00:00Z' },
];

export function computeScore(uom, target, achievement) {
  if (achievement === null || achievement === undefined) return null;
  if (uom === 'min_numeric') return Math.min(100, (achievement / target) * 100);
  if (uom === 'max_numeric') return achievement === 0 ? 100 : Math.min(100, (target / achievement) * 100);
  if (uom === 'timeline') return achievement <= target ? 100 : 0;
  if (uom === 'zero_based') return achievement === 0 ? 100 : 0;
  return 0;
}

export function getScoreColor(score) {
  if (score === null) return '#94A3B8';
  if (score >= 80) return '#10B981';
  if (score >= 50) return '#F59E0B';
  return '#EF4444';
}

export function getThrustColor(thrustArea) {
  const t = THRUST_AREAS.find(a => a.value === thrustArea);
  return t ? t.color : '#94A3B8';
}

export function getThrustLabel(thrustArea) {
  const t = THRUST_AREAS.find(a => a.value === thrustArea);
  return t ? t.label : thrustArea;
}

export function getUomLabel(uom) {
  const u = UOM_TYPES.find(t => t.value === uom);
  return u ? u.label : uom;
}

export function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatTimestamp(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}
