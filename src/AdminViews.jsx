import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Download, Unlock, Filter, Search, TrendingUp, Users, Target, CheckCircle, Clock, ArrowUp, ArrowDown } from 'lucide-react';
import { THRUST_AREAS, QUARTERS, computeScore, getScoreColor, getThrustLabel, getUomLabel, formatTimestamp } from './data.js';
import { Modal, ProgressRing, ApprovalBadge, StatusBadge, EmptyState, showToast } from './components.jsx';

const CHART_COLORS = ['#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899'];

// ═══════════════════════════════════════════════
// ADMIN DASHBOARD TAB
// ═══════════════════════════════════════════════
function DashboardTab({ goals, users }) {
  const allGoals = Object.values(goals);
  const employees = Object.values(users).filter(u => u.role === 'employee');
  const totalGoals = allGoals.length;
  const approvedCount = allGoals.filter(g => g.approvalStatus === 'approved').length;
  const approvalRate = totalGoals > 0 ? Math.round((approvedCount / totalGoals) * 100) : 0;
  const avgProgress = allGoals.length > 0 ? Math.round(allGoals.reduce((s, g) => s + (computeScore(g.uom, g.target, g.achievement) ?? 0), 0) / allGoals.length) : 0;

  const thrustData = THRUST_AREAS.map(t => ({
    name: t.label.split(' ')[0], count: allGoals.filter(g => g.thrustArea === t.value).length, fill: t.color,
  }));

  const statusData = [
    { name: 'Not Started', value: allGoals.filter(g => g.status === 'not_started').length, fill: '#94A3B8' },
    { name: 'On Track', value: allGoals.filter(g => g.status === 'on_track').length, fill: '#0EA5E9' },
    { name: 'Completed', value: allGoals.filter(g => g.status === 'completed').length, fill: '#10B981' },
  ];

  const topPerformers = employees.map(emp => {
    const empGoals = allGoals.filter(g => g.employeeId === emp.id);
    const avg = empGoals.length > 0 ? empGoals.reduce((s, g) => s + (computeScore(g.uom, g.target, g.achievement) ?? 0), 0) / empGoals.length : 0;
    return { ...emp, goalCount: empGoals.length, avgScore: Math.round(avg) };
  }).sort((a, b) => b.avgScore - a.avgScore);

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: 'var(--primary-light)' }}><Users size={20} color="var(--primary)" /></div>
          <div><div className="kpi-value">{employees.length}</div><div className="kpi-label">Total Employees</div></div>
        </div>
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: '#EDE9FE' }}><Target size={20} color="#7C3AED" /></div>
          <div><div className="kpi-value">{totalGoals}</div><div className="kpi-label">Total Goals</div></div>
        </div>
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: 'var(--success-light)' }}><CheckCircle size={20} color="var(--success)" /></div>
          <div><div className="kpi-value">{approvalRate}%</div><div className="kpi-label">Approval Rate</div></div>
        </div>
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: 'var(--warning-light)' }}><TrendingUp size={20} color="var(--warning)" /></div>
          <div><div className="kpi-value">{avgProgress}%</div><div className="kpi-label">Avg Progress</div></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div className="card card-no-hover" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Goals by Thrust Area</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={thrustData}><CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} /><Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {thrustData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card card-no-hover" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Goals by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
              {statusData.map((e, i) => <Cell key={i} fill={e.fill} />)}
            </Pie><Legend fontSize={11} /><Tooltip /></PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card card-no-hover" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Top Performers</h3>
        <table className="data-table"><thead><tr><th>Employee</th><th>Dept</th><th>Goals</th><th>Avg Score</th><th>Trend</th></tr></thead>
          <tbody>{topPerformers.map(p => (
            <tr key={p.id}><td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{p.avatar}</span><span style={{ fontWeight: 600 }}>{p.name}</span></div></td>
              <td>{p.dept}</td><td>{p.goalCount}</td>
              <td><span style={{ fontWeight: 600, color: getScoreColor(p.avgScore) }}>{p.avgScore}%</span></td>
              <td>{p.avgScore >= 70 ? <ArrowUp size={14} color="var(--success)" /> : <ArrowDown size={14} color="var(--danger)" />}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      <div className="card card-no-hover" style={{ padding: 20, marginTop: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Completion Heatmap</h3>
        <table className="data-table"><thead><tr><th>Employee</th>{QUARTERS.map(q => <th key={q}>{q}</th>)}</tr></thead>
          <tbody>{employees.map(emp => {
            const empGoals = allGoals.filter(g => g.employeeId === emp.id && g.approvalStatus === 'approved');
            return (<tr key={emp.id}><td style={{ fontWeight: 600 }}>{emp.name}</td>
              {QUARTERS.map(q => {
                const qKey = `${q.toLowerCase()}Achievement`;
                const completed = empGoals.filter(g => g[qKey] !== null && g[qKey] !== undefined).length;
                const total = empGoals.length;
                const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                const bg = pct === 100 ? 'var(--success-light)' : pct > 0 ? 'var(--warning-light)' : '#F1F5F9';
                const color = pct === 100 ? '#059669' : pct > 0 ? '#D97706' : '#CBD5E1';
                return <td key={q}><div className="heatmap-cell" style={{ background: bg, color }}>{pct}%</div></td>;
              })}
            </tr>);
          })}</tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// ALL GOALS TAB
// ═══════════════════════════════════════════════
function AllGoalsTab({ goals, users, onUnlockGoal }) {
  const [filters, setFilters] = useState({ dept: '', status: '', approval: '', thrust: '', search: '' });
  const [unlockModal, setUnlockModal] = useState(null);
  const [unlockNote, setUnlockNote] = useState('');
  const [selected, setSelected] = useState({});

  const allGoals = useMemo(() => {
    let list = Object.values(goals);
    if (filters.dept) list = list.filter(g => users[g.employeeId]?.dept === filters.dept);
    if (filters.status) list = list.filter(g => g.status === filters.status);
    if (filters.approval) list = list.filter(g => g.approvalStatus === filters.approval);
    if (filters.thrust) list = list.filter(g => g.thrustArea === filters.thrust);
    if (filters.search) list = list.filter(g => g.title.toLowerCase().includes(filters.search.toLowerCase()) || users[g.employeeId]?.name.toLowerCase().includes(filters.search.toLowerCase()));
    return list;
  }, [goals, users, filters]);

  function exportCSV() {
    const headers = ['Employee Name', 'Department', 'Manager', 'Goal Title', 'Thrust Area', 'UoM', 'Target', 'Q1 Actual', 'Q2 Actual', 'Q3 Actual', 'Q4 Actual', 'Final Score', 'Status', 'Approval Status', 'Lock Date'];
    const rows = Object.values(goals).map(g => {
      const emp = users[g.employeeId];
      const mgr = emp?.managerId ? users[emp.managerId] : null;
      const score = computeScore(g.uom, g.target, g.achievement);
      return [emp?.name, emp?.dept, mgr?.name || '—', g.title, getThrustLabel(g.thrustArea), getUomLabel(g.uom), g.target, g.q1Achievement ?? '', g.q2Achievement ?? '', g.q3Achievement ?? '', g.q4Achievement ?? '', score !== null ? Math.round(score) : '', g.status, g.approvalStatus, g.lockedAt || ''].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'goaltrack_export.csv'; a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported successfully', 'success');
  }

  function handleUnlock() {
    if (!unlockNote.trim()) return;
    onUnlockGoal(unlockModal, unlockNote.trim());
    setUnlockModal(null);
    setUnlockNote('');
  }

  const depts = [...new Set(Object.values(users).map(u => u.dept))];

  return (
    <div>
      <div className="filter-bar">
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 9, color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 30, minWidth: 200 }} placeholder="Search goals or employees..."
            value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value }))} />
        </div>
        <select className="form-select" value={filters.dept} onChange={e => setFilters(p => ({ ...p, dept: e.target.value }))}>
          <option value="">All Departments</option>{depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="form-select" value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))}>
          <option value="">All Statuses</option>
          <option value="not_started">Not Started</option><option value="on_track">On Track</option><option value="completed">Completed</option>
        </select>
        <select className="form-select" value={filters.approval} onChange={e => setFilters(p => ({ ...p, approval: e.target.value }))}>
          <option value="">All Approvals</option>
          <option value="draft">Draft</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="returned">Returned</option>
        </select>
        <select className="form-select" value={filters.thrust} onChange={e => setFilters(p => ({ ...p, thrust: e.target.value }))}>
          <option value="">All Thrust Areas</option>{THRUST_AREAS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <button className="btn btn-secondary btn-sm" onClick={exportCSV}><Download size={14} /> Export CSV</button>
      </div>

      <div className="card card-no-hover">
        <table className="data-table">
          <thead><tr><th>Employee</th><th>Goal</th><th>Thrust</th><th>UoM</th><th>Target</th><th>Achievement</th><th>Score</th><th>Status</th><th>Approval</th><th>Actions</th></tr></thead>
          <tbody>
            {allGoals.map(g => {
              const emp = users[g.employeeId];
              const score = computeScore(g.uom, g.target, g.achievement);
              return (
                <tr key={g.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span>{emp?.avatar}</span><span style={{ fontWeight: 500 }}>{emp?.name}</span></div></td>
                  <td style={{ fontWeight: 600, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</td>
                  <td><span className="pill pill-primary" style={{ fontSize: 10 }}>{getThrustLabel(g.thrustArea)}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{getUomLabel(g.uom)}</td>
                  <td>{g.target}</td>
                  <td>{g.achievement ?? '—'}</td>
                  <td><span style={{ fontWeight: 600, color: getScoreColor(score) }}>{score !== null ? `${Math.round(score)}%` : '—'}</span></td>
                  <td><StatusBadge status={g.status} /></td>
                  <td><ApprovalBadge status={g.approvalStatus} /></td>
                  <td>{g.approvalStatus === 'approved' && (
                    <button className="btn btn-ghost btn-sm" onClick={() => setUnlockModal(g.id)} title="Unlock goal"><Unlock size={14} /></button>
                  )}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {allGoals.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No goals match the filters</div>}
      </div>

      <Modal isOpen={!!unlockModal} onClose={() => { setUnlockModal(null); setUnlockNote(''); }} title="Unlock Goal" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setUnlockModal(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleUnlock} disabled={!unlockNote.trim()}><Unlock size={14} /> Unlock</button>
        </>}>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>This will allow the employee to edit an approved goal. Please provide a reason.</p>
        <div className="form-group">
          <label className="form-label">Audit Note *</label>
          <textarea className="form-textarea" value={unlockNote} onChange={e => setUnlockNote(e.target.value)} placeholder="Reason for unlocking..." rows={3} />
        </div>
      </Modal>
    </div>
  );
}

// ═══════════════════════════════════════════════
// CHECK-IN TRACKER TAB
// ═══════════════════════════════════════════════
function CheckinTrackerTab({ goals, users }) {
  const [filterDept, setFilterDept] = useState('');
  const employees = Object.values(users).filter(u => u.role === 'employee' && (!filterDept || u.dept === filterDept));
  const depts = [...new Set(Object.values(users).filter(u => u.role === 'employee').map(u => u.dept))];

  return (
    <div>
      <div className="filter-bar">
        <select className="form-select" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>{depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="card card-no-hover">
        <table className="data-table">
          <thead><tr><th>Employee</th><th>Dept</th>{QUARTERS.map(q => <th key={q} style={{ textAlign: 'center' }}>{q}</th>)}</tr></thead>
          <tbody>
            {employees.map(emp => {
              const empGoals = Object.values(goals).filter(g => g.employeeId === emp.id && g.approvalStatus === 'approved');
              return (
                <tr key={emp.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span>{emp.avatar}</span><span style={{ fontWeight: 600 }}>{emp.name}</span></div></td>
                  <td>{emp.dept}</td>
                  {QUARTERS.map(q => {
                    const qKey = `${q.toLowerCase()}Achievement`;
                    const completed = empGoals.filter(g => g[qKey] !== null && g[qKey] !== undefined).length;
                    const total = empGoals.length;
                    const status = total === 0 ? 'na' : completed === total ? 'complete' : completed > 0 ? 'pending' : 'na';
                    return (
                      <td key={q} style={{ textAlign: 'center' }}>
                        <div className={`matrix-cell ${status}`} style={{ display: 'inline-flex' }}>
                          {status === 'complete' ? '✓' : status === 'pending' ? '⏳' : '—'}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// AUDIT TRAIL TAB
// ═══════════════════════════════════════════════
function AuditTrailTab({ auditLog, users, goals }) {
  const [filterAction, setFilterAction] = useState('');

  const actionColors = {
    goal_created: '#0EA5E9', goal_submitted: '#F59E0B', goal_approved: '#10B981',
    goal_returned: '#EF4444', goal_unlocked: '#8B5CF6', checkin_logged: '#0EA5E9',
    manager_comment: '#6366F1', shared_goal_pushed: '#EC4899',
  };
  const actionLabels = {
    goal_created: 'Created', goal_submitted: 'Submitted', goal_approved: 'Approved',
    goal_returned: 'Returned', goal_unlocked: 'Unlocked', checkin_logged: 'Check-in',
    manager_comment: 'Comment', shared_goal_pushed: 'Shared Goal',
  };

  const filtered = filterAction ? auditLog.filter(e => e.action === filterAction) : auditLog;
  const sorted = [...filtered].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div>
      <div className="filter-bar">
        <select className="form-select" value={filterAction} onChange={e => setFilterAction(e.target.value)}>
          <option value="">All Actions</option>
          {Object.entries(actionLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card card-no-hover" style={{ padding: 20 }}>
        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No audit entries</div>
        ) : (
          sorted.map(entry => (
            <div key={entry.id} className="audit-entry">
              <div className="audit-dot" style={{ background: actionColors[entry.action] || '#94A3B8' }} />
              <div className="audit-content">
                <div className="audit-action">
                  <span className="pill" style={{ background: `${actionColors[entry.action]}15`, color: actionColors[entry.action], marginRight: 8 }}>
                    {actionLabels[entry.action] || entry.action}
                  </span>
                  {users[entry.actorId]?.name || entry.actorId}
                </div>
                <div className="audit-details">{entry.details}</div>
                <div className="audit-time">{formatTimestamp(entry.timestamp)}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// ADMIN VIEW (TABS)
// ═══════════════════════════════════════════════
export function AdminView({ goals, users, auditLog, onUnlockGoal, activeTab, onSetTab }) {
  const tabs = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'goals', label: 'All Goals' },
    { id: 'checkins', label: 'Check-in Tracker' },
    { id: 'audit', label: 'Audit Trail' },
  ];

  return (
    <div className="page-enter">
      <div className="tabs">
        {tabs.map(t => (
          <button key={t.id} className={`tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => onSetTab(t.id)}>{t.label}</button>
        ))}
      </div>
      {activeTab === 'dashboard' && <DashboardTab goals={goals} users={users} />}
      {activeTab === 'goals' && <AllGoalsTab goals={goals} users={users} onUnlockGoal={onUnlockGoal} />}
      {activeTab === 'checkins' && <CheckinTrackerTab goals={goals} users={users} />}
      {activeTab === 'audit' && <AuditTrailTab auditLog={auditLog} users={users} goals={goals} />}
    </div>
  );
}
