import React, { useState, useCallback, useMemo } from 'react';
import { Target, BarChart2, Calendar, Users, ClipboardList, Send, Shield, FileText, ChevronDown, X, Bell } from 'lucide-react';
import { INITIAL_USERS, INITIAL_GOALS, INITIAL_AUDIT_LOG, nextGoalId, nextAuditId } from './data.js';
import { ToastContainer, registerToastSetter, showToast, ConfirmDialog } from './components.jsx';
import { MyGoalsView, MyProgressView, ScheduleView } from './EmployeeViews.jsx';
import { TeamGoalsView, ManagerCheckinsView } from './ManagerViews.jsx';
import { AdminView } from './AdminViews.jsx';
import './styles.css';

const NAV_CONFIG = {
  employee: [
    { id: 'mygoals', label: 'My Goals', icon: Target },
    { id: 'myprogress', label: 'My Progress', icon: BarChart2 },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
  ],
  manager: [
    { id: 'teamgoals', label: 'Team Goals', icon: Users },
    { id: 'checkins', label: 'Check-ins', icon: ClipboardList },
    { id: 'sharedgoals', label: 'Shared Goals', icon: Send },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'allgoals', label: 'All Goals', icon: FileText },
    { id: 'checkintracker', label: 'Check-in Tracker', icon: ClipboardList },
    { id: 'audit', label: 'Audit Trail', icon: FileText },
  ],
};

const PAGE_TITLES = {
  mygoals: { title: 'My Goals', subtitle: 'Manage and track your performance goals' },
  myprogress: { title: 'My Progress', subtitle: 'Log your quarterly check-in achievements' },
  schedule: { title: 'Check-in Schedule', subtitle: 'View upcoming check-in windows and deadlines' },
  teamgoals: { title: 'Team Goals', subtitle: 'Review and approve your team\'s goals' },
  checkins: { title: 'Team Check-ins', subtitle: 'Monitor team progress and add comments' },
  sharedgoals: { title: 'Shared Goals', subtitle: 'Push shared goals to your team members' },
  dashboard: { title: 'Admin Dashboard', subtitle: 'Organization-wide goal tracking overview' },
  allgoals: { title: 'All Goals', subtitle: 'View, filter, and manage all goals across the organization' },
  checkintracker: { title: 'Check-in Tracker', subtitle: 'Track check-in completion across employees and quarters' },
  audit: { title: 'Audit Trail', subtitle: 'View all goal-related actions and changes' },
};

export default function App() {
  const [users] = useState(INITIAL_USERS);
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG);
  const [activeUser, setActiveUser] = useState('emp1');
  const [activeQuarter, setActiveQuarter] = useState('Q2');
  const [activePage, setActivePage] = useState('mygoals');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [toasts, setToasts] = useState([]);
  const [showBanner, setShowBanner] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState(null);

  React.useEffect(() => { registerToastSetter(setToasts); }, []);

  const currentUser = users[activeUser];
  const role = currentUser?.role || 'employee';
  const navItems = NAV_CONFIG[role] || [];

  // Set default page when role changes
  React.useEffect(() => {
    const pages = NAV_CONFIG[role]?.map(n => n.id) || [];
    if (!pages.includes(activePage)) setActivePage(pages[0] || 'mygoals');
  }, [role]);

  const addAudit = useCallback((action, goalId, details) => {
    setAuditLog(prev => [...prev, { id: nextAuditId(), action, goalId, actorId: activeUser, details, timestamp: new Date().toISOString() }]);
  }, [activeUser]);

  // ═══════════════════════════════════════════════
  // GOAL ACTIONS
  // ═══════════════════════════════════════════════
  const handleAddGoal = useCallback((goalData) => {
    const newGoal = {
      ...goalData, employeeId: activeUser, achievement: null, status: 'not_started',
      lockedAt: null, q1Achievement: null, q2Achievement: null, q3Achievement: null, q4Achievement: null,
      returnReason: null, checkinComments: [],
    };
    setGoals(prev => ({ ...prev, [newGoal.id]: newGoal }));
    addAudit('goal_created', newGoal.id, `Created goal: ${newGoal.title}`);
    if (goalData.approvalStatus === 'pending') addAudit('goal_submitted', newGoal.id, 'Submitted for approval');
    showToast(`Goal "${goalData.title}" created successfully`, 'success');
  }, [activeUser, addAudit]);

  const handleEditGoal = useCallback((goalData) => {
    setGoals(prev => ({ ...prev, [goalData.id]: { ...prev[goalData.id], ...goalData } }));
    if (goalData.approvalStatus === 'pending') addAudit('goal_submitted', goalData.id, 'Resubmitted for approval');
    showToast(`Goal "${goalData.title}" updated`, 'success');
  }, [addAudit]);

  const handleDeleteGoal = useCallback((goalId) => {
    setConfirmDialog({
      title: 'Delete Goal', message: 'Are you sure you want to delete this goal? This action cannot be undone.',
      confirmText: 'Delete', variant: 'danger',
      onConfirm: () => {
        const title = goals[goalId]?.title;
        setGoals(prev => { const n = { ...prev }; delete n[goalId]; return n; });
        showToast(`Goal "${title}" deleted`, 'warning');
      }
    });
  }, [goals]);

  const handleSubmitAll = useCallback(() => {
    const myGoals = Object.values(goals).filter(g => g.employeeId === activeUser && (g.approvalStatus === 'draft' || g.approvalStatus === 'returned'));
    const updates = {};
    myGoals.forEach(g => {
      updates[g.id] = { ...g, approvalStatus: 'pending' };
      addAudit('goal_submitted', g.id, 'Submitted for approval');
    });
    setGoals(prev => ({ ...prev, ...updates }));
    showToast(`${myGoals.length} goals submitted for approval`, 'success');
  }, [goals, activeUser, addAudit]);

  const handleApproveGoal = useCallback((goalId) => {
    setGoals(prev => ({
      ...prev, [goalId]: { ...prev[goalId], approvalStatus: 'approved', lockedAt: new Date().toISOString() }
    }));
    addAudit('goal_approved', goalId, `Approved by ${currentUser.name}`);
    showToast('Goal approved and locked', 'success');
  }, [currentUser, addAudit]);

  const handleReturnGoal = useCallback((goalId, reason) => {
    setGoals(prev => ({
      ...prev, [goalId]: { ...prev[goalId], approvalStatus: 'returned', returnReason: reason }
    }));
    addAudit('goal_returned', goalId, `Returned by ${currentUser.name}: ${reason}`);
    showToast('Goal returned for rework', 'warning');
  }, [currentUser, addAudit]);

  const handleApproveAll = useCallback((empId) => {
    const empGoals = Object.values(goals).filter(g => g.employeeId === empId && g.approvalStatus === 'pending');
    const updates = {};
    empGoals.forEach(g => {
      updates[g.id] = { ...g, approvalStatus: 'approved', lockedAt: new Date().toISOString() };
      addAudit('goal_approved', g.id, `Approved by ${currentUser.name}`);
    });
    setGoals(prev => ({ ...prev, ...updates }));
    showToast(`${empGoals.length} goals approved`, 'success');
  }, [goals, currentUser, addAudit]);

  const handleEditGoalField = useCallback((goalId, field, value) => {
    setGoals(prev => ({ ...prev, [goalId]: { ...prev[goalId], [field]: value } }));
  }, []);

  const handlePushSharedGoal = useCallback((data) => {
    data.selectedEmps.forEach(empId => {
      const id = nextGoalId();
      const newGoal = {
        id, employeeId: empId, title: data.title, description: data.description,
        thrustArea: data.thrustArea, uom: data.uom, target: Number(data.target) || 0,
        weightage: 10, approvalStatus: 'draft', lockedAt: null, sharedGoalId: activeUser,
        achievement: null, status: 'not_started',
        q1Achievement: null, q2Achievement: null, q3Achievement: null, q4Achievement: null,
        returnReason: null, checkinComments: [],
      };
      setGoals(prev => ({ ...prev, [id]: newGoal }));
      addAudit('shared_goal_pushed', id, `Shared goal "${data.title}" pushed to ${users[empId]?.name}`);
    });
    showToast(`Shared goal pushed to ${data.selectedEmps.length} team members`, 'success');
  }, [activeUser, users, addAudit]);

  const handleSaveCheckins = useCallback((updates) => {
    setGoals(prev => {
      const next = { ...prev };
      Object.entries(updates).forEach(([gid, data]) => {
        next[gid] = { ...next[gid], ...data };
        addAudit('checkin_logged', gid, `${activeQuarter} check-in: achievement = ${data[`${activeQuarter.toLowerCase()}Achievement`]}`);
      });
      return next;
    });
    showToast(`${activeQuarter} check-ins saved successfully`, 'success');
  }, [activeQuarter, addAudit]);

  const handleAddComment = useCallback((goalId, quarter, comment) => {
    setGoals(prev => ({
      ...prev, [goalId]: {
        ...prev[goalId], checkinComments: [...(prev[goalId].checkinComments || []),
          { quarter, comment, managerId: activeUser, date: new Date().toISOString().split('T')[0] }]
      }
    }));
    addAudit('manager_comment', goalId, `${quarter} comment added`);
    showToast('Comment added', 'success');
  }, [activeUser, addAudit]);

  const handleMarkComplete = useCallback((empId, quarter) => {
    showToast(`${users[empId]?.name}'s ${quarter} check-in marked complete`, 'success');
  }, [users]);

  const handleUnlockGoal = useCallback((goalId, reason) => {
    setGoals(prev => ({
      ...prev, [goalId]: { ...prev[goalId], approvalStatus: 'draft', lockedAt: null }
    }));
    addAudit('goal_unlocked', goalId, `Unlocked by admin: ${reason}`);
    showToast('Goal unlocked for editing', 'info');
  }, [addAudit]);

  const handleSwitchUser = useCallback((userId) => {
    setActiveUser(userId);
    showToast(`Switched to ${users[userId]?.name}`, 'info');
  }, [users]);

  // ═══════════════════════════════════════════════
  // RENDER ACTIVE PAGE
  // ═══════════════════════════════════════════════
  function renderPage() {
    switch (activePage) {
      case 'mygoals': return <MyGoalsView goals={goals} users={users} activeUser={activeUser} onAddGoal={handleAddGoal} onEditGoal={handleEditGoal} onDeleteGoal={handleDeleteGoal} onSubmitAll={handleSubmitAll} />;
      case 'myprogress': return <MyProgressView goals={goals} users={users} activeUser={activeUser} activeQuarter={activeQuarter} onSetQuarter={setActiveQuarter} onSaveCheckins={handleSaveCheckins} />;
      case 'schedule': return <ScheduleView />;
      case 'teamgoals': case 'sharedgoals': return <TeamGoalsView goals={goals} users={users} activeUser={activeUser} onApproveGoal={handleApproveGoal} onReturnGoal={handleReturnGoal} onApproveAll={handleApproveAll} onEditGoalField={handleEditGoalField} onPushSharedGoal={handlePushSharedGoal} />;
      case 'checkins': return <ManagerCheckinsView goals={goals} users={users} activeUser={activeUser} activeQuarter={activeQuarter} onSetQuarter={setActiveQuarter} onAddComment={handleAddComment} onMarkComplete={handleMarkComplete} />;
      case 'dashboard': case 'allgoals': case 'checkintracker': case 'audit':
        const tabMap = { dashboard: 'dashboard', allgoals: 'goals', checkintracker: 'checkins', audit: 'audit' };
        return <AdminView goals={goals} users={users} auditLog={auditLog} onUnlockGoal={handleUnlockGoal} activeTab={tabMap[activePage] || adminTab} onSetTab={(t) => {
          const pageMap = { dashboard: 'dashboard', goals: 'allgoals', checkins: 'checkintracker', audit: 'audit' };
          setActivePage(pageMap[t] || 'dashboard');
          setAdminTab(t);
        }} />;
      default: return <div>Page not found</div>;
    }
  }

  const pageInfo = PAGE_TITLES[activePage] || { title: 'GoalTrack', subtitle: '' };

  return (
    <>
      {/* SIDEBAR */}
      <div className="sidebar">
        <div className="sidebar-logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
          </svg>
          <span>GoalTrack</span>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{currentUser?.avatar}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{currentUser?.name}</div>
            <span className={`role-badge ${role}`}>{role}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-label">Navigation</div>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.id} className={`sidebar-nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => setActivePage(item.id)} role="button" tabIndex={0} aria-label={item.label}
                onKeyDown={e => { if (e.key === 'Enter') setActivePage(item.id); }}>
                <Icon size={18} /> {item.label}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-quarter">
          <div className="quarter-indicator">
            <div className="quarter-dot" />
            <span>Q2 Check-in Open</span>
          </div>
        </div>

        <div className="sidebar-switcher">
          <label>Switch User</label>
          <select value={activeUser} onChange={e => handleSwitchUser(e.target.value)}>
            <optgroup label="Employees">
              {Object.values(users).filter(u => u.role === 'employee').map(u => (
                <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>
              ))}
            </optgroup>
            <optgroup label="Managers">
              {Object.values(users).filter(u => u.role === 'manager').map(u => (
                <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>
              ))}
            </optgroup>
            <optgroup label="Admin">
              {Object.values(users).filter(u => u.role === 'admin').map(u => (
                <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-content">
        {showBanner && (
          <div className="checkin-banner">
            <div className="checkin-banner-text">
              <Bell size={16} /> 📋 Q2 Check-in window is open until October 31. Log your progress now.
            </div>
            <button className="banner-close" onClick={() => setShowBanner(false)} aria-label="Dismiss banner"><X size={16} /></button>
          </div>
        )}

        <div className="content-header">
          <div className="content-header-left">
            <h1>{pageInfo.title}</h1>
            <p>{pageInfo.subtitle}</p>
          </div>
        </div>

        <div className="content-body">
          {renderPage()}
        </div>
      </div>

      {/* TOASTS */}
      <ToastContainer toasts={toasts} />

      {/* CONFIRM DIALOG */}
      <ConfirmDialog isOpen={!!confirmDialog} onClose={() => setConfirmDialog(null)}
        title={confirmDialog?.title} message={confirmDialog?.message}
        confirmText={confirmDialog?.confirmText} variant={confirmDialog?.variant}
        onConfirm={confirmDialog?.onConfirm || (() => {})} />
    </>
  );
}
