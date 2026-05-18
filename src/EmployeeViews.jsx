import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronUp, Target, TrendingUp, TrendingDown, Calendar, Link2, Lock, Send, Save, ClipboardList } from 'lucide-react';
import { THRUST_AREAS, UOM_TYPES, QUARTERS, computeScore, getScoreColor, getThrustColor, getThrustLabel, getUomLabel, nextGoalId, nextAuditId } from './data.js';
import { Modal, ProgressRing, WeightageBar, ApprovalBadge, StatusBadge, Sparkline, EmptyState, showToast } from './components.jsx';

// ═══════════════════════════════════════════════
// ADD/EDIT GOAL MODAL
// ═══════════════════════════════════════════════
function GoalModal({ isOpen, onClose, goal, existingWeightage, onSave, users }) {
  const isEdit = !!goal;
  const isShared = goal?.sharedGoalId;
  const [title, setTitle] = useState(goal?.title || '');
  const [thrustArea, setThrustArea] = useState(goal?.thrustArea || '');
  const [description, setDescription] = useState(goal?.description || '');
  const [uom, setUom] = useState(goal?.uom || '');
  const [target, setTarget] = useState(goal?.target ?? '');
  const [weightage, setWeightage] = useState(goal?.weightage || 10);
  const [errors, setErrors] = useState({});

  const usedWeightage = existingWeightage - (isEdit ? (goal?.weightage || 0) : 0);
  const remaining = 100 - usedWeightage - weightage;
  const uomIcons = { min_numeric: TrendingUp, max_numeric: TrendingDown, timeline: Calendar, zero_based: Target };

  function validate() {
    const e = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!thrustArea) e.thrustArea = 'Select a thrust area';
    if (!uom) e.uom = 'Select unit of measurement';
    if (uom !== 'zero_based' && (target === '' || isNaN(target))) e.target = 'Enter a valid target';
    if (weightage < 10) e.weightage = 'Minimum 10%';
    if (usedWeightage + weightage > 100) e.weightage = 'Exceeds 100% total';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave(asDraft) {
    if (!validate()) return;
    onSave({
      id: goal?.id || nextGoalId(),
      title: title.trim(), thrustArea, description: description.trim(), uom,
      target: uom === 'zero_based' ? 0 : Number(target),
      weightage, approvalStatus: asDraft ? 'draft' : 'pending',
      sharedGoalId: goal?.sharedGoalId || null,
    }, isEdit);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Goal' : 'Add New Goal'} size="lg"
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-secondary" onClick={() => handleSave(true)}><Save size={14} /> Save Draft</button>
        <button className="btn btn-primary" onClick={() => handleSave(false)}><Send size={14} /> Submit</button>
      </>}>
      {isShared && (
        <div className="shared-banner"><Link2 size={16} /> This is a shared goal from your manager. Only weightage can be edited.</div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Goal Details</h3>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className={`form-input ${errors.title ? 'error' : ''}`} value={title} disabled={isShared}
              onChange={e => setTitle(e.target.value)} placeholder="e.g., Increase Sales Revenue" />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Thrust Area *</label>
            <select className={`form-select ${errors.thrustArea ? 'error' : ''}`} value={thrustArea} disabled={isShared}
              onChange={e => setThrustArea(e.target.value)}>
              <option value="">Select...</option>
              {THRUST_AREAS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {errors.thrustArea && <div className="form-error">{errors.thrustArea}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={description} disabled={isShared}
              onChange={e => setDescription(e.target.value)} placeholder="Describe this goal..." rows={3} />
          </div>

          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, marginTop: 24, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Measurement</h3>
          <div className="form-group">
            <label className="form-label">Unit of Measurement *</label>
            <div className="uom-cards">
              {UOM_TYPES.map(u => {
                const Icon = uomIcons[u.value] || Target;
                return (
                  <div key={u.value} className={`uom-card ${uom === u.value ? 'selected' : ''}`}
                    onClick={() => { if (!isShared) { setUom(u.value); if (u.value === 'zero_based') setTarget(0); } }}
                    style={isShared ? { opacity: 0.5, pointerEvents: 'none' } : {}}>
                    <Icon size={20} color={uom === u.value ? 'var(--primary)' : 'var(--text-muted)'} />
                    <div className="uom-card-label">{u.label}</div>
                    <div className="uom-card-desc">{u.desc}</div>
                  </div>
                );
              })}
            </div>
            {errors.uom && <div className="form-error">{errors.uom}</div>}
          </div>
          {uom && uom !== 'zero_based' && (
            <div className="form-group">
              <label className="form-label">Target *</label>
              <input className={`form-input ${errors.target ? 'error' : ''}`}
                type={uom === 'timeline' ? 'date' : 'number'} value={target} disabled={isShared}
                onChange={e => setTarget(e.target.value)} min={0} />
              {errors.target && <div className="form-error">{errors.target}</div>}
              <div className="form-helper">{uom === 'min_numeric' ? 'Higher achievement is better' : uom === 'max_numeric' ? 'Lower achievement is better' : 'Deadline date'}</div>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Weightage ({weightage}%)</label>
            <div className="slider-container">
              <input type="range" className="slider" min={10} max={Math.min(100, 100 - usedWeightage)} value={weightage}
                onChange={e => setWeightage(Number(e.target.value))} />
              <input type="number" className="form-input" style={{ width: 70 }} min={10} max={100 - usedWeightage}
                value={weightage} onChange={e => setWeightage(Math.max(10, Math.min(100 - usedWeightage, Number(e.target.value) || 10)))} />
            </div>
            {errors.weightage && <div className="form-error">{errors.weightage}</div>}
            <div className="form-helper">Used: {usedWeightage}% | This goal: {weightage}% | Remaining: {Math.max(0, remaining)}%</div>
          </div>
        </div>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Preview</h3>
          <div className="card card-no-hover" style={{ borderLeft: `3px solid ${getThrustColor(thrustArea) || '#E2E8F0'}`, padding: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{title || 'Goal Title'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>{description || 'Goal description will appear here...'}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {thrustArea && <span className="pill pill-primary">{getThrustLabel(thrustArea)}</span>}
              {uom && <span className="pill pill-gray">{getUomLabel(uom)}</span>}
              <span className="pill pill-purple">{weightage}%</span>
            </div>
            {uom && target !== '' && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Target: {uom === 'zero_based' ? '0 incidents' : target} {uom === 'min_numeric' ? '(min)' : uom === 'max_numeric' ? '(max)' : ''}
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════
// MY GOALS VIEW
// ═══════════════════════════════════════════════
export function MyGoalsView({ goals, users, activeUser, onAddGoal, onEditGoal, onDeleteGoal, onSubmitAll }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editGoal, setEditGoal] = useState(null);
  const [expanded, setExpanded] = useState({});

  const myGoals = useMemo(() => Object.values(goals).filter(g => g.employeeId === activeUser), [goals, activeUser]);
  const totalWeightage = myGoals.reduce((s, g) => s + g.weightage, 0);
  const approved = myGoals.filter(g => g.approvalStatus === 'approved').length;
  const pending = myGoals.filter(g => g.approvalStatus === 'pending').length;
  const avgScore = myGoals.length > 0
    ? myGoals.reduce((s, g) => s + (computeScore(g.uom, g.target, g.achievement) ?? 0), 0) / myGoals.length
    : 0;
  const canAdd = myGoals.length < 8;
  const canSubmit = totalWeightage === 100 && myGoals.some(g => g.approvalStatus === 'draft');

  function handleSave(goalData, isEdit) {
    if (isEdit) onEditGoal(goalData);
    else onAddGoal(goalData);
  }

  return (
    <div className="page-enter">
      <div className="kpi-grid">
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: 'var(--primary-light)' }}><Target size={20} color="var(--primary)" /></div>
          <div><div className="kpi-value">{myGoals.length}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/8</span></div><div className="kpi-label">Total Goals</div></div>
        </div>
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: 'var(--success-light)' }}><ClipboardList size={20} color="var(--success)" /></div>
          <div><div className="kpi-value">{approved}</div><div className="kpi-label">Approved</div></div>
        </div>
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: 'var(--warning-light)' }}><Send size={20} color="var(--warning)" /></div>
          <div><div className="kpi-value">{pending}</div><div className="kpi-label">Pending</div></div>
        </div>
        <div className="card kpi-card card-no-hover">
          <div className="kpi-icon" style={{ background: '#EDE9FE' }}><TrendingUp size={20} color="#7C3AED" /></div>
          <div><div className="kpi-value">{Math.round(avgScore)}%</div><div className="kpi-label">Overall Score</div></div>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <WeightageBar goals={myGoals} totalWeightage={totalWeightage} />
      </div>

      {myGoals.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet" subtitle="Create your first goal to get started with tracking."
          action={<button className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Add Goal</button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {myGoals.map(g => {
            const score = computeScore(g.uom, g.target, g.achievement);
            const isLocked = g.approvalStatus === 'approved';
            const isShared = !!g.sharedGoalId;
            return (
              <div key={g.id} className="card goal-card" style={{ borderLeftColor: getThrustColor(g.thrustArea) }}>
                {isLocked && <div className="lock-watermark"><Lock /></div>}
                <ProgressRing score={score} />
                <div className="goal-card-body">
                  <div className="goal-card-title">
                    {isShared && <Link2 size={14} style={{ marginRight: 4, color: 'var(--primary)' }} />}
                    {g.title}
                  </div>
                  {isShared && <div style={{ fontSize: 11, color: 'var(--primary)', marginBottom: 4 }}>Shared by {users[g.sharedGoalId]?.name || 'Manager'}</div>}
                  <div className={`goal-card-desc ${expanded[g.id] ? 'expanded' : ''}`}>{g.description}</div>
                  {g.description?.length > 100 && (
                    <button className="btn btn-ghost btn-sm" style={{ padding: '2px 4px', fontSize: 11 }}
                      onClick={() => setExpanded(p => ({ ...p, [g.id]: !p[g.id] }))}>
                      {expanded[g.id] ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> More</>}
                    </button>
                  )}
                  <div className="goal-card-tags">
                    <span className="pill pill-primary">{getThrustLabel(g.thrustArea)}</span>
                    <span className="pill pill-gray">{getUomLabel(g.uom)}</span>
                    <span className="pill pill-purple">{g.weightage}%</span>
                    <ApprovalBadge status={g.approvalStatus} />
                    <StatusBadge status={g.status} />
                  </div>
                  {g.returnReason && (
                    <div className="return-callout">↩ Returned: {g.returnReason}</div>
                  )}
                  <div className="goal-card-actions">
                    {!isLocked && (
                      <>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditGoal(g); setModalOpen(true); }}
                          disabled={isShared && g.approvalStatus !== 'draft' && g.approvalStatus !== 'returned'}>
                          <Edit2 size={14} /> Edit
                        </button>
                        {(g.approvalStatus === 'draft' || g.approvalStatus === 'returned') && (
                          <button className="btn btn-danger btn-sm" onClick={() => onDeleteGoal(g.id)}><Trash2 size={14} /> Delete</button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
        {myGoals.some(g => g.approvalStatus === 'draft' || g.approvalStatus === 'returned') && (
          <button className="btn btn-primary" disabled={totalWeightage !== 100}
            onClick={onSubmitAll} title={totalWeightage !== 100 ? 'Total weightage must equal 100%' : ''}>
            <Send size={16} /> Submit All for Approval
          </button>
        )}
      </div>

      {canAdd && (
        <button className="fab" onClick={() => { setEditGoal(null); setModalOpen(true); }} aria-label="Add new goal" title="Add Goal">
          <Plus size={24} />
        </button>
      )}

      <GoalModal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditGoal(null); }}
        goal={editGoal} existingWeightage={totalWeightage} onSave={handleSave} users={users} />
    </div>
  );
}

// ═══════════════════════════════════════════════
// MY PROGRESS VIEW (CHECK-IN)
// ═══════════════════════════════════════════════
export function MyProgressView({ goals, users, activeUser, activeQuarter, onSetQuarter, onSaveCheckins }) {
  const myGoals = useMemo(() => Object.values(goals).filter(g => g.employeeId === activeUser && g.approvalStatus === 'approved'), [goals, activeUser]);
  const qKey = `${activeQuarter.toLowerCase()}Achievement`;
  const [values, setValues] = useState({});

  React.useEffect(() => {
    const v = {};
    const approved = Object.values(goals).filter(g => g.employeeId === activeUser && g.approvalStatus === 'approved');
    const key = `${activeQuarter.toLowerCase()}Achievement`;
    approved.forEach(g => { v[g.id] = { achievement: g[key] ?? '', status: g.status || 'not_started' }; });
    setValues(v);
  }, [activeQuarter, activeUser, goals]);

  function handleSave() {
    const updates = {};
    Object.entries(values).forEach(([gid, v]) => {
      const achievement = v.achievement === '' ? null : Number(v.achievement);
      updates[gid] = { [qKey]: achievement, achievement, status: v.status };
    });
    onSaveCheckins(updates);
  }

  if (myGoals.length === 0) {
    return <EmptyState icon={ClipboardList} title="No approved goals" subtitle="Your goals must be approved before you can log check-ins." />;
  }

  return (
    <div className="page-enter">
      <div className="quarter-tabs">
        {QUARTERS.map(q => (
          <button key={q} className={`quarter-tab ${activeQuarter === q ? 'active' : ''}`} onClick={() => onSetQuarter(q)}>
            {q} {q === 'Q2' && <span className="active-dot" />}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {myGoals.map(g => {
          const v = values[g.id] || { achievement: '', status: 'not_started' };
          const achiev = v.achievement === '' ? null : Number(v.achievement);
          const score = computeScore(g.uom, g.target, achiev);
          return (
            <div key={g.id} className="card card-no-hover" style={{ padding: 20, borderLeft: `3px solid ${getThrustColor(g.thrustArea)}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{g.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{getThrustLabel(g.thrustArea)} · {getUomLabel(g.uom)}</div>
                </div>
                <ProgressRing score={score} size={48} strokeWidth={4} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 12 }}>
                <div>
                  <label className="form-label">Target</label>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>{g.target}{g.uom === 'min_numeric' ? '%' : ''}</div>
                </div>
                <div>
                  <label className="form-label">Actual ({activeQuarter})</label>
                  {g.uom === 'zero_based' ? (
                    <select className="form-select" value={v.achievement === 0 ? '0' : v.achievement === '' ? '' : '1'}
                      onChange={e => setValues(p => ({ ...p, [g.id]: { ...p[g.id], achievement: e.target.value === '' ? '' : Number(e.target.value) } }))}>
                      <option value="">Select...</option>
                      <option value="0">Achieved 0 ✓</option>
                      <option value="1">Not Achieved</option>
                    </select>
                  ) : g.uom === 'timeline' ? (
                    <input type="date" className="form-input" value={v.achievement || ''}
                      onChange={e => setValues(p => ({ ...p, [g.id]: { ...p[g.id], achievement: e.target.value } }))} />
                  ) : (
                    <input type="number" className="form-input" value={v.achievement} min={0}
                      onChange={e => setValues(p => ({ ...p, [g.id]: { ...p[g.id], achievement: e.target.value } }))} />
                  )}
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select className="form-select" value={v.status}
                    onChange={e => setValues(p => ({ ...p, [g.id]: { ...p[g.id], status: e.target.value } }))}>
                    <option value="not_started">Not Started</option>
                    <option value="on_track">On Track</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Score: <strong style={{ color: getScoreColor(score) }}>{score !== null ? `${Math.round(score)}%` : '—'}</strong></div>
                <Sparkline values={[g.q1Achievement, g.q2Achievement, g.q3Achievement, g.q4Achievement]} />
              </div>
              {g.checkinComments?.filter(c => c.quarter === activeQuarter).length > 0 && (
                <div className="comment-timeline">
                  <label className="form-label" style={{ marginTop: 12 }}>Manager Comments</label>
                  {g.checkinComments.filter(c => c.quarter === activeQuarter).map((c, i) => (
                    <div key={i} className="comment-item">
                      <div className="comment-avatar">💬</div>
                      <div className="comment-body">
                        <div className="comment-meta">{users?.[c.managerId]?.name} · {c.date}</div>
                        <div className="comment-text">{c.comment}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
        <button className="btn btn-primary" onClick={handleSave}><Save size={16} /> Save All Check-ins</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// SCHEDULE VIEW
// ═══════════════════════════════════════════════
export function ScheduleView() {
  const items = [
    { phase: 'Goal Setting', period: 'May', status: 'open', desc: 'Set and submit your goals for manager approval.' },
    { phase: 'Q1 Check-in', period: 'July', status: 'closed', desc: 'Log Q1 achievements and progress updates.' },
    { phase: 'Q2 Check-in', period: 'October', status: 'active', desc: 'Currently active — log your Q2 progress now.' },
    { phase: 'Q3 Check-in', period: 'January', status: 'upcoming', desc: 'Q3 progress review and check-in window.' },
    { phase: 'Q4 / Annual Review', period: 'March–April', status: 'upcoming', desc: 'Final review and annual performance assessment.' },
  ];
  const statusStyles = {
    open: { bg: 'var(--primary-light)', color: 'var(--primary)', label: 'Open' },
    active: { bg: 'var(--success-light)', color: 'var(--success)', label: 'Active Now' },
    closed: { bg: '#F1F5F9', color: 'var(--text-muted)', label: 'Closed' },
    upcoming: { bg: 'var(--warning-light)', color: 'var(--warning)', label: 'Upcoming' },
  };
  return (
    <div className="page-enter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((it, i) => {
          const s = statusStyles[it.status];
          return (
            <div key={i} className="card card-no-hover" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 20,
              borderLeft: `3px solid ${s.color}`, opacity: it.status === 'closed' ? 0.6 : 1 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calendar size={20} color={s.color} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{it.phase}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{it.desc}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{it.period}</div>
                <span className="pill" style={{ background: s.bg, color: s.color, marginTop: 4 }}>{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
