import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, CheckCircle, RotateCcw, Users, Send, Link2, Lock, MessageSquare, Save } from 'lucide-react';
import { THRUST_AREAS, QUARTERS, computeScore, getScoreColor, getThrustColor, getThrustLabel, getUomLabel, nextGoalId, nextAuditId } from './data.js';
import { Modal, ProgressRing, ApprovalBadge, StatusBadge, InlineEdit, EmptyState, showToast } from './components.jsx';

// ═══════════════════════════════════════════════
// TEAM GOALS VIEW (APPROVAL)
// ═══════════════════════════════════════════════
export function TeamGoalsView({ goals, users, activeUser, onApproveGoal, onReturnGoal, onApproveAll, onEditGoalField, onPushSharedGoal }) {
  const [expandedEmp, setExpandedEmp] = useState({});
  const [returnModal, setReturnModal] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [sharedModal, setSharedModal] = useState(false);
  const [sharedGoal, setSharedGoal] = useState({ title: '', thrustArea: '', description: '', uom: 'min_numeric', target: '', selectedEmps: [] });

  const teamMembers = useMemo(() =>
    Object.values(users).filter(u => u.managerId === activeUser), [users, activeUser]);

  const getEmpGoals = (empId) => Object.values(goals).filter(g => g.employeeId === empId);

  function handleReturn() {
    if (!returnReason.trim()) return;
    onReturnGoal(returnModal, returnReason.trim());
    setReturnModal(null);
    setReturnReason('');
  }

  function handlePushShared() {
    if (!sharedGoal.title.trim() || !sharedGoal.thrustArea || !sharedGoal.uom || sharedGoal.selectedEmps.length === 0) {
      showToast('Please fill all fields and select at least one team member', 'error');
      return;
    }
    onPushSharedGoal(sharedGoal);
    setSharedModal(false);
    setSharedGoal({ title: '', thrustArea: '', description: '', uom: 'min_numeric', target: '', selectedEmps: [] });
  }

  if (teamMembers.length === 0) {
    return <EmptyState icon={Users} title="No team members" subtitle="No employees report to you currently." />;
  }

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => setSharedModal(true)}><Link2 size={16} /> Push Shared Goal</button>
      </div>

      {teamMembers.map(emp => {
        const empGoals = getEmpGoals(emp.id);
        const isOpen = expandedEmp[emp.id];
        const pendingCount = empGoals.filter(g => g.approvalStatus === 'pending').length;
        const totalW = empGoals.reduce((s, g) => s + g.weightage, 0);
        const avgScore = empGoals.length > 0 ? empGoals.reduce((s, g) => s + (computeScore(g.uom, g.target, g.achievement) ?? 0), 0) / empGoals.length : 0;

        return (
          <div key={emp.id} className="accordion-item">
            <div className="accordion-header" onClick={() => setExpandedEmp(p => ({ ...p, [emp.id]: !p[emp.id] }))}>
              {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              <span style={{ fontSize: 22 }}>{emp.avatar}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{emp.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.dept} · {empGoals.length} goals</div>
              </div>
              {pendingCount > 0 && <span className="pill pill-warning">{pendingCount} pending</span>}
              <span style={{ fontSize: 13, fontWeight: 600, color: getScoreColor(avgScore) }}>{Math.round(avgScore)}%</span>
            </div>
            {isOpen && (
              <div className="accordion-body">
                {empGoals.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No goals submitted yet</div>
                ) : (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, color: totalW === 100 ? 'var(--success)' : 'var(--danger)', fontWeight: 600, marginBottom: 4 }}>
                        Total Weightage: {totalW}% {totalW !== 100 && '(must be 100% to approve)'}
                      </div>
                    </div>
                    <table className="data-table">
                      <thead><tr>
                        <th>Goal</th><th>Thrust Area</th><th>UoM</th><th>Target</th><th>Weightage</th><th>Score</th><th>Status</th><th>Actions</th>
                      </tr></thead>
                      <tbody>
                        {empGoals.map(g => {
                          const score = computeScore(g.uom, g.target, g.achievement);
                          const isPending = g.approvalStatus === 'pending';
                          return (
                            <tr key={g.id}>
                              <td>
                                <div style={{ fontWeight: 600, fontSize: 13 }}>{g.title}</div>
                                {g.sharedGoalId && <span style={{ fontSize: 11, color: 'var(--primary)' }}><Link2 size={10} /> Shared</span>}
                              </td>
                              <td><span className="pill pill-primary" style={{ fontSize: 10 }}>{getThrustLabel(g.thrustArea)}</span></td>
                              <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{getUomLabel(g.uom)}</td>
                              <td>{isPending ? <InlineEdit value={g.target} onSave={v => onEditGoalField(g.id, 'target', v)} /> : g.target}</td>
                              <td>{isPending ? <InlineEdit value={g.weightage} onSave={v => onEditGoalField(g.id, 'weightage', v)} min={10} max={100} /> : `${g.weightage}%`}</td>
                              <td><span style={{ fontWeight: 600, color: getScoreColor(score) }}>{score !== null ? `${Math.round(score)}%` : '—'}</span></td>
                              <td><ApprovalBadge status={g.approvalStatus} /></td>
                              <td>
                                {isPending && (
                                  <div style={{ display: 'flex', gap: 4 }}>
                                    <button className="btn btn-success btn-sm" onClick={() => onApproveGoal(g.id)}
                                      disabled={totalW !== 100} title={totalW !== 100 ? 'Total weightage must be 100%' : 'Approve goal'}>
                                      <CheckCircle size={14} />
                                    </button>
                                    <button className="btn btn-danger btn-sm" onClick={() => setReturnModal(g.id)}>
                                      <RotateCcw size={14} />
                                    </button>
                                  </div>
                                )}
                                {g.approvalStatus === 'approved' && <Lock size={14} color="var(--text-muted)" />}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {empGoals.some(g => g.approvalStatus === 'pending') && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                        <button className="btn btn-success btn-sm" disabled={totalW !== 100}
                          onClick={() => onApproveAll(emp.id)}><CheckCircle size={14} /> Approve All</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Return Modal */}
      <Modal isOpen={!!returnModal} onClose={() => { setReturnModal(null); setReturnReason(''); }} title="Return Goal for Rework" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => { setReturnModal(null); setReturnReason(''); }}>Cancel</button>
          <button className="btn btn-danger" onClick={handleReturn} disabled={!returnReason.trim()}><RotateCcw size={14} /> Return</button>
        </>}>
        <div className="form-group">
          <label className="form-label">Reason for return *</label>
          <textarea className="form-textarea" value={returnReason} onChange={e => setReturnReason(e.target.value)}
            placeholder="Explain what needs to be revised..." rows={3} />
        </div>
      </Modal>

      {/* Push Shared Goal Modal */}
      <Modal isOpen={sharedModal} onClose={() => setSharedModal(false)} title="Push Shared Goal" size="md"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setSharedModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handlePushShared}><Send size={14} /> Push Goal</button>
        </>}>
        <div className="form-group">
          <label className="form-label">Goal Title *</label>
          <input className="form-input" value={sharedGoal.title} onChange={e => setSharedGoal(p => ({ ...p, title: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Thrust Area *</label>
          <select className="form-select" value={sharedGoal.thrustArea} onChange={e => setSharedGoal(p => ({ ...p, thrustArea: e.target.value }))}>
            <option value="">Select...</option>
            {THRUST_AREAS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={sharedGoal.description} rows={2}
            onChange={e => setSharedGoal(p => ({ ...p, description: e.target.value }))} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">UoM</label>
            <select className="form-select" value={sharedGoal.uom} onChange={e => setSharedGoal(p => ({ ...p, uom: e.target.value }))}>
              {['min_numeric', 'max_numeric', 'timeline', 'zero_based'].map(u => <option key={u} value={u}>{getUomLabel(u)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Target</label>
            <input type="number" className="form-input" value={sharedGoal.target} onChange={e => setSharedGoal(p => ({ ...p, target: e.target.value }))} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Assign to Team Members *</label>
          {teamMembers.map(m => (
            <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', cursor: 'pointer', fontSize: 13 }}>
              <input type="checkbox" checked={sharedGoal.selectedEmps.includes(m.id)}
                onChange={e => {
                  setSharedGoal(p => ({
                    ...p,
                    selectedEmps: e.target.checked ? [...p.selectedEmps, m.id] : p.selectedEmps.filter(id => id !== m.id)
                  }));
                }} />
              <span>{m.avatar}</span> {m.name}
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}

// ═══════════════════════════════════════════════
// MANAGER CHECK-INS VIEW
// ═══════════════════════════════════════════════
export function ManagerCheckinsView({ goals, users, activeUser, activeQuarter, onSetQuarter, onAddComment, onMarkComplete }) {
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [commentText, setCommentText] = useState({});

  const teamMembers = useMemo(() => Object.values(users).filter(u => u.managerId === activeUser), [users, activeUser]);

  const getEmpGoals = (empId) => Object.values(goals).filter(g => g.employeeId === empId && g.approvalStatus === 'approved');

  return (
    <div className="page-enter">
      <div className="quarter-tabs">
        {QUARTERS.map(q => (
          <button key={q} className={`quarter-tab ${activeQuarter === q ? 'active' : ''}`} onClick={() => onSetQuarter(q)}>
            {q} {q === 'Q2' && <span className="active-dot" />}
          </button>
        ))}
      </div>

      {!selectedEmp ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {teamMembers.map(emp => {
            const empGoals = getEmpGoals(emp.id);
            const qKey = `${activeQuarter.toLowerCase()}Achievement`;
            const completed = empGoals.filter(g => g[qKey] !== null && g[qKey] !== undefined).length;
            const total = empGoals.length;
            const pct = total > 0 ? (completed / total) * 100 : 0;
            return (
              <div key={emp.id} className="card" style={{ padding: 20, cursor: 'pointer' }} onClick={() => setSelectedEmp(emp.id)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                  <span style={{ fontSize: 28 }}>{emp.avatar}</span>
                  <div><div style={{ fontWeight: 600, fontSize: 14 }}>{emp.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.dept}</div></div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ProgressRing score={pct} size={44} strokeWidth={4} />
                  <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{completed}/{total} goals logged</div>
                    <span className={`pill ${pct === 100 ? 'pill-success' : pct > 0 ? 'pill-warning' : 'pill-gray'}`}>
                      {pct === 100 ? 'Complete' : pct > 0 ? 'In Progress' : 'Not Started'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedEmp(null)} style={{ marginBottom: 16 }}>
            ← Back to Team
          </button>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{users[selectedEmp]?.name} — {activeQuarter} Check-in</h3>
          <table className="data-table">
            <thead><tr><th>Goal</th><th>Target</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Score</th><th>Comment</th></tr></thead>
            <tbody>
              {getEmpGoals(selectedEmp).map(g => {
                const score = computeScore(g.uom, g.target, g[`${activeQuarter.toLowerCase()}Achievement`]);
                return (
                  <tr key={g.id}>
                    <td><div style={{ fontWeight: 600, fontSize: 13 }}>{g.title}</div></td>
                    <td>{g.target}</td>
                    <td>{g.q1Achievement ?? '—'}</td>
                    <td>{g.q2Achievement ?? '—'}</td>
                    <td>{g.q3Achievement ?? '—'}</td>
                    <td><span style={{ fontWeight: 600, color: getScoreColor(score) }}>{score !== null ? `${Math.round(score)}%` : '—'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        <input className="form-input" style={{ minWidth: 140, fontSize: 12 }}
                          placeholder="Add comment..."
                          value={commentText[g.id] || ''}
                          onChange={e => setCommentText(p => ({ ...p, [g.id]: e.target.value }))} />
                        <button className="btn btn-primary btn-sm btn-icon"
                          onClick={() => {
                            if (commentText[g.id]?.trim()) {
                              onAddComment(g.id, activeQuarter, commentText[g.id].trim());
                              setCommentText(p => ({ ...p, [g.id]: '' }));
                            }
                          }}>
                          <MessageSquare size={14} />
                        </button>
                      </div>
                      {g.checkinComments?.filter(c => c.quarter === activeQuarter).map((c, i) => (
                        <div key={i} style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          "{c.comment}" — {c.date}
                        </div>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn-success" onClick={() => onMarkComplete(selectedEmp, activeQuarter)}>
              <CheckCircle size={16} /> Mark Check-in Complete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
