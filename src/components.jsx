import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info, Lock } from 'lucide-react';
import { computeScore, getScoreColor } from './data.js';

// ═══════════════════════════════════════════════
// TOAST SYSTEM
// ═══════════════════════════════════════════════
let _toastId = 0;
let _toastSetter = null;

export function registerToastSetter(setter) { _toastSetter = setter; }

export function showToast(message, type = 'info') {
  if (!_toastSetter) return;
  const id = ++_toastId;
  _toastSetter(prev => [...prev.slice(-2), { id, message, type }]);
  setTimeout(() => {
    _toastSetter(prev => prev.map(t => t.id === id ? { ...t, removing: true } : t));
    setTimeout(() => _toastSetter(prev => prev.filter(t => t.id !== id)), 300);
  }, 3000);
}

export function ToastContainer({ toasts }) {
  const icons = { success: CheckCircle, warning: AlertTriangle, error: AlertCircle, info: Info };
  return (
    <div className="toast-container">
      {toasts.map(t => {
        const Icon = icons[t.type] || Info;
        return (
          <div key={t.id} className={`toast toast-${t.type} ${t.removing ? 'removing' : ''}`}>
            <Icon /> <span>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════
// MODAL
// ═══════════════════════════════════════════════
export function Modal({ isOpen, onClose, title, size = 'md', children, footer }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <div className="modal-overlay" ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close modal"><X size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// CONFIRM DIALOG
// ═══════════════════════════════════════════════
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger' }) {
  if (!isOpen) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>{message}</p>
      <div className="confirm-actions">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className={`btn btn-${variant === 'danger' ? 'danger' : 'primary'}`} onClick={() => { onConfirm(); onClose(); }}>{confirmText}</button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════
// PROGRESS RING (SVG)
// ═══════════════════════════════════════════════
export function ProgressRing({ score, size = 56, strokeWidth = 5 }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const pct = score !== null ? Math.max(0, Math.min(100, score)) : 0;
  const offset = circ - (pct / 100) * circ;
  const color = getScoreColor(score);

  return (
    <div className="progress-ring" style={{ width: size, height: size }} title={score !== null ? `Score: ${Math.round(score)}%` : 'No data'}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1F5F9" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <span className="progress-ring-text" style={{ color }}>{score !== null ? `${Math.round(score)}%` : '—'}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════
// WEIGHTAGE BAR
// ═══════════════════════════════════════════════
export function WeightageBar({ goals, totalWeightage }) {
  const colors = ['#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#EF4444', '#6366F1', '#14B8A6'];
  const isValid = totalWeightage === 100;
  return (
    <div>
      <div className={`weightage-bar ${totalWeightage > 100 ? 'error' : isValid ? 'success' : ''}`}>
        {goals.map((g, i) => (
          <div key={g.id} className="weightage-segment" style={{ width: `${g.weightage}%`, background: colors[i % colors.length] }}
            title={`${g.title}: ${g.weightage}%`}>
            {g.weightage >= 12 ? `${g.weightage}%` : ''}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
        <span style={{ color: isValid ? 'var(--success)' : totalWeightage > 100 ? 'var(--danger)' : 'var(--text-muted)' }}>
          Total: {totalWeightage}% {isValid ? '✓' : totalWeightage > 100 ? '(over!)' : ''}
        </span>
        <span style={{ color: 'var(--text-muted)' }}>{100 - totalWeightage}% remaining</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// SPARKLINE
// ═══════════════════════════════════════════════
export function Sparkline({ values }) {
  const max = Math.max(...values.filter(v => v !== null && v !== undefined).map(Number), 1);
  return (
    <div className="sparkline">
      {values.map((v, i) => (
        <div key={i} className="sparkline-bar"
          style={{ height: v !== null && v !== undefined ? `${Math.max(4, (v / max) * 28)}px` : '2px',
            background: v !== null && v !== undefined ? getScoreColor((v / max) * 100) : '#E2E8F0' }}
          title={`Q${i + 1}: ${v ?? '—'}`} />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════
// EMPTY STATE
// ═══════════════════════════════════════════════
export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={64} strokeWidth={1} color="var(--text-muted)" />}
      <h3>{title}</h3>
      <p>{subtitle}</p>
      {action}
    </div>
  );
}

// ═══════════════════════════════════════════════
// INLINE EDIT
// ═══════════════════════════════════════════════
export function InlineEdit({ value, onSave, type = 'number', min, max }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => { if (editing && inputRef.current) inputRef.current.focus(); }, [editing]);

  if (!editing) {
    return <span className="inline-edit" onClick={() => { setVal(value); setEditing(true); }}>{value}</span>;
  }
  return (
    <span className="inline-edit">
      <input ref={inputRef} type={type} value={val} min={min} max={max}
        onChange={e => setVal(e.target.value)}
        onBlur={() => { onSave(Number(val)); setEditing(false); }}
        onKeyDown={e => { if (e.key === 'Enter') { onSave(Number(val)); setEditing(false); } if (e.key === 'Escape') setEditing(false); }}
      />
    </span>
  );
}

// ═══════════════════════════════════════════════
// APPROVAL STATUS BADGE
// ═══════════════════════════════════════════════
export function ApprovalBadge({ status }) {
  const map = {
    draft: { cls: 'pill-gray', label: 'Draft', dot: '#94A3B8' },
    pending: { cls: 'pill-warning', label: 'Pending', dot: '#F59E0B' },
    approved: { cls: 'pill-success', label: 'Approved 🔒', dot: '#10B981' },
    returned: { cls: 'pill-danger', label: 'Returned ↩', dot: '#EF4444' },
  };
  const m = map[status] || map.draft;
  return <span className={`pill ${m.cls}`}><span className="pill-dot" style={{ background: m.dot }} />{m.label}</span>;
}

// ═══════════════════════════════════════════════
// STATUS BADGE
// ═══════════════════════════════════════════════
export function StatusBadge({ status }) {
  const map = {
    not_started: { cls: 'pill-gray', label: 'Not Started', dot: '#94A3B8' },
    on_track: { cls: 'pill-primary', label: 'On Track', dot: '#0EA5E9' },
    completed: { cls: 'pill-success', label: 'Completed', dot: '#10B981' },
  };
  const m = map[status] || map.not_started;
  return <span className={`pill ${m.cls}`}><span className="pill-dot" style={{ background: m.dot }} />{m.label}</span>;
}
