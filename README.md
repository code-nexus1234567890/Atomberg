# 🎯 GoalTrack Portal
> **AtomQuest Hackathon 1.0** — A Production-Grade, Full-Featured In-House Goal Setting & Tracking Portal for a mid-sized organization.
GoalTrack Portal is an interactive, premium enterprise SaaS platform built with **React, Vite, Recharts, Lucide Icons, and Vanilla CSS**. It bridges the gap between employees, managers, and HR administrators by providing a seamless, automated workflow for establishing goals, managing weights, updating check-ins, approving team plans, and auditing organizational progress.
Designed with a sleek, dark-navy sidebar and high-contrast electric teal accent color, the user interface takes inspiration from modern products like **Linear.app**, **Notion**, and **Figma**, boasting micro-interactions, responsive flex-grid layouts, animated progress rings, live weightage budget bars, and full auditability.
---
## 📖 Table of Contents
1. [🌟 Core Features & Workflows](#-core-features--workflows)
   - [👤 Employee Portal](#-employee-portal)
   - [👥 Manager Dashboard](#-manager-dashboard)
   - [🛡️ Admin / HR Hub](#-admin--hr-hub)
2. [📐 Scoring Engine Formulas](#-scoring-engine-formulas)
   - [Formula Definitions](#formula-definitions)
   - [Score Boundaries & Visual Map](#score-boundaries--visual-map)
3. [🎨 Design System & Micro-Interactions](#-design-system--micro-interactions)
4. [📂 Codebase Directory & File Index](#-codebase-directory--file-index)
5. [🔄 Goal Lifecycle & Governance](#-goal-lifecycle--governance)
6. [🚀 Quick Start & Installation](#-quick-start--installation)
---
## 🌟 Core Features & Workflows
### 👤 Employee Portal
* **My Goals Sheet**: View a comprehensive list of goals with a high-level summary panel displaying Total Goals (capped at 8), Approved Goals, Pending Goals, and Overall weighted Score.
* **Weightage Budget Bar**: An interactive, dynamic horizontal bar showing how the 100% weightage budget is distributed among goals. Real-time validation visually signals via red warnings and shake animations if weights are under or over 100%.
* **Goal Details Panel**: Expandable card view showing thrust area, description, weightage, and unit of measurement (UoM).
* **Interactive Goal Modals**: Full-featured forms featuring a multi-step design, dynamic inputs (e.g., date-pickers for Timeline goals, number fields for Numeric), live previews, and weightage sliders (min 10% per goal).
* **My Progress Dashboard**: Log check-ins per quarter (Q1, Q2, Q3, Q4) with specialized inputs depending on the UoM type (e.g., toggle for Zero-based target, date-picker for Timeline, numeric inputs).
* **Return Callouts**: If a manager sends a goal back, a red banner callout highlights the returned state and provides the manager's rework notes.
### 👥 Manager Dashboard
* **Team Goals Overview**: Expandable employee cards showing names, avatars, departments, pending goal notifications, and calculated overall completion metrics.
* **Direct Goal Review & Inline Editing**: Managers can inspect targets, descriptions, and weightage, and modify targets or weights inline directly prior to approval.
* **Rework Workflows**: Managers can return goals with custom feedback notes, reopening them for employee modification.
* **Shared Goal Pushing**: Push organizational or department-wide goals directly to select team members' spreadsheets. Recipients can only edit the weightage, preserving target details.
* **Manager Check-ins Module**: A matrix comparison dashboard enabling managers to inspect historic quarter performance side-by-side and record checkpoint comments.
### 🛡️ Admin / HR Hub
* **Dashboard Overview**: Rich analytics displaying corporate performance, goal distributions per Thrust Area (Recharts BarChart), status breakdown (Donut Chart), completion heatmaps, and manager completion warnings.
* **All Goals Filterable Ledger**: A tabular view of all goals across the firm, filterable by Employee, Department, Status, Thrust Area, and Approval state.
* **System Controls & Unlock Auditing**: Allows admins to bulk-approve selected goals or unlock approved/locked goals using a required audit-note prompt.
* **Check-in Tracker**: High-level matrix showing every employee's quarterly compliance (Completed, Pending, Not Started). Click cells to inspect actual entries and manager comments.
* **System Audit Trail**: A complete chronological record tracking goal creation, submissions, approvals, rejections, check-ins, unlock commands, and shared goals.
---
## 📐 Scoring Engine Formulas
### Formula Definitions
GoalTrack Portal automatically computes percentage-based scores for check-ins based on the specified **Unit of Measurement (UoM)**:
1. **Min (Numeric / %)** — *📈 Higher is better*
   $$\text{Score} = \min\left(100, \frac{\text{Achievement}}{\text{Target}} \times 100\right)$$
2. **Max (Numeric / %)** — *📉 Lower is better*
   $$\text{Score} = \min\left(100, \frac{\text{Target}}{\text{Achievement}} \times 100\right)$$
3. **Timeline** — *📅 Complete on or before target date*
   $$\text{Score} = \begin{cases} 100, & \text{if } \text{Achievement Date} \le \text{Target Date} \\ 0, & \text{otherwise} \end{cases}$$
4. **Zero-Based** — *🎯 Perfect compliance target (e.g., Zero Safety Incidents)*
   $$\text{Score} = \begin{cases} 100, & \text{if } \text{Achievement} = 0 \\ 0, & \text{otherwise} \end{cases}$$
### Score Boundaries & Visual Map
Computed values drive an animated **SVG Progress Ring** and color theme mapping:
* **Green** (`#10B981`) $\rightarrow$ Score $\ge 80\%$
* **Amber** (`#F59E0B`) $\rightarrow$ $50\% \le \text{Score} < 80\%$
* **Red** (`#EF4444`) $\rightarrow$ Score $< 50\%$
* **Muted Gray** (`#94A3B8`) $\rightarrow$ No logged check-in data available
---
## 🎨 Design System & Micro-Interactions
Built entirely upon native CSS variables and components, the Portal features:
* **Theming Palette**:
  - Primary Teal Accent: `#0EA5E9` (sky/teal blend) / `#0284C7` (hover)
  - Deep Navy Sidebar: `#0F172A`
  - High Contrast Neutrals: Slate backgrounds (`#F8FAFC`) with soft borders (`#E2E8F0`)
* **Dynamic Animations**:
  - **Cards**: Soft lift action (`translateY(-2px)`) and shadow deepening (`transition: all 200ms ease`) on hover.
  - **Toasts**: Auto-dismissing banners sliding smoothly from the bottom right.
  - **Modals**: Smooth backdrop blur (`backdrop-filter: blur(4px)`) coupled with scale-down entrance animations.
  - **Weightage**: Dynamic live width segments that resize smoothly with an added shake indicator if validation fails.
---
## 📂 Codebase Directory & File Index
The application is structured logically to separate application state, UI components, role-specific views, and shared utilities:
```
📁 Atomberg/
├── 📄 index.html                      # Entry HTML, Fonts CDN, Scrollbar Styles
├── 📄 vite.config.js                  # Vite React compiler setup
├── 📄 package.json                    # Project metadata, scripts, and dependencies
├── 📄 architecture_diagram.md         # Full system architecture documentation
└── 📁 src/
    ├── 📄 main.jsx                    # React entrypoint mounting standard DOM
    ├── 📄 App.jsx                     # Centralized state provider & role-based router
    ├── 📄 data.js                     # Core mock DB seeds, constants, & math utilities
    ├── 📄 components.jsx              # Shared UI: Toasts, Modals, SVG Rings, Custom Bars
    ├── 📄 EmployeeViews.jsx           # User Views: MyGoals, MyProgress, Checkin-Forms
    ├── 📄 ManagerViews.jsx            # Management Views: Review sheet, Shared Goal pushers
    ├── 📄 AdminViews.jsx              # HR Dashboard, AllGoals filter, and Audit Log
    └── 📄 styles.css                  # Global utility classes and animation variables
```
### Direct Reference Links
You can access each source code file directly to review or modify details:
* **Configuration Files**:
  - [index.html](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/index.html)
  - [vite.config.js](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/vite.config.js)
  - [package.json](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/package.json)
* **Application Architecture Documents**:
  - [architecture_diagram.md](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/architecture_diagram.md)
* **State, Router & Database Seed**:
  - [App.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/App.jsx)
  - [data.js](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/data.js)
* **Shared Views & Component Styling**:
  - [components.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/components.jsx)
  - [styles.css](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/styles.css)
* **Role-Specific Modules**:
  - [EmployeeViews.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/EmployeeViews.jsx)
  - [ManagerViews.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/ManagerViews.jsx)
  - [AdminViews.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/AdminViews.jsx)
---
## 🔄 Goal Lifecycle & Governance
```
 [Employee Draft] ──────> [Manager Review (Pending)] ──────> [Approved & Locked 🔒]
        ▲                         │                                 │
        │                         ▼                                 ▼
   Re-edited <───────── [Returned for Rework ↩]              [Admin Unlocks 🔓]
```
### Event-Driven Audit Logging
Every business action automatically formats and logs an event entry:
1. **Goal Created** (Draft initiated by employee or pushed by manager)
2. **Goal Submitted** (Submitted for review)
3. **Goal Approved** (Approved by manager with locked state date-stamp)
4. **Goal Returned** (Sent back for review with an attached rework explanation)
5. **Goal Unlocked** (Re-opened by an HR Administrator with recorded audit explanation)
6. **Check-in Logged** (Quarterly targets submitted by employee)
7. **Manager Comment Added** (Coaching feedback logged by supervisor)
8. **Shared Goal Pushed** (Company goals distributed by manager)
---
## 🚀 Quick Start & Installation
Ensure you have [Node.js](https://nodejs.org) (v18 or higher) installed, then execute the following in your terminal:
1. **Clone or enter the project directory**:
   ```bash
   cd c:/Users/ayush/OneDrive/Desktop/Atomberg
   ```
2. **Install all dependencies**:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Open in browser**:
   Click the local address printed by Vite (typically `http://localhost:5173`) to experience the portal.
---
*GoalTrack Portal has been developed under **AtomQuest Hackathon 1.0** standards to enforce structural elegance, security constraints, and enterprise accessibility.*
