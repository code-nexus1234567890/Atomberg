# GoalTrack Portal — Architecture Diagram

> **AtomQuest Hackathon 1.0** · In-House Goal Setting & Tracking Portal

---

## Visual Architecture Overview

![GoalTrack Portal Architecture](C:\Users\ayush\.gemini\antigravity\brain\dfafd3c1-7761-4502-982d-387a3571f9d2\architecture_diagram_1778948117214.png)

---

## System Architecture (Layered View)

```mermaid
graph TB
    subgraph BROWSER["🌐 Browser Runtime"]
        direction TB

        subgraph ENTRY["Entry Point"]
            HTML["index.html<br/>Google Fonts CDN · Scrollbar Styles"]
            MAIN["main.jsx<br/>ReactDOM.createRoot · StrictMode"]
        end

        subgraph APP_ROOT["App.jsx — Application Root"]
            STATE["📦 Centralized State<br/>───────────────<br/>• users (6 pre-loaded)<br/>• goals (5 pre-loaded)<br/>• auditLog (13 entries)<br/>• activeUser / activeQuarter<br/>• activePage / toasts"]
            HANDLERS["⚡ Action Handlers<br/>───────────────<br/>• handleAddGoal<br/>• handleEditGoal / Delete<br/>• handleApproveGoal / ReturnGoal<br/>• handleApproveAll<br/>• handleSaveCheckins<br/>• handlePushSharedGoal<br/>• handleUnlockGoal<br/>• handleAddComment"]
            ROUTER["🔀 Role-Based Router<br/>───────────────<br/>renderPage() switch"]
            SIDEBAR["📌 Sidebar Component<br/>───────────────<br/>Logo · User Info · Nav<br/>Quarter Indicator<br/>Role Switcher"]
        end

        subgraph VIEWS["Role-Specific View Layer"]
            EMP["👤 Employee Views<br/>(EmployeeViews.jsx)"]
            MGR["👥 Manager Views<br/>(ManagerViews.jsx)"]
            ADM["🛡️ Admin Views<br/>(AdminViews.jsx)"]
        end

        subgraph SHARED["Shared UI Components (components.jsx)"]
            UI1["Toast System"]
            UI2["Modal"]
            UI3["ConfirmDialog"]
            UI4["ProgressRing"]
            UI5["WeightageBar"]
            UI6["Sparkline"]
            UI7["InlineEdit"]
            UI8["Badges"]
            UI9["EmptyState"]
        end

        subgraph DATA["Data & Utilities Layer (data.js)"]
            CONST["Constants<br/>THRUST_AREAS · UOM_TYPES<br/>QUARTERS · SCHEDULE"]
            SEED["Seed Data<br/>INITIAL_USERS · INITIAL_GOALS<br/>INITIAL_AUDIT_LOG"]
            UTILS["Utilities<br/>computeScore() · getScoreColor()<br/>formatDate() · nextGoalId()"]
        end

        subgraph STYLES["Design System (styles.css)"]
            CSS["CSS Variables · Component Styles<br/>Animations · Responsive Breakpoints"]
        end
    end

    HTML --> MAIN --> APP_ROOT
    STATE --> HANDLERS
    HANDLERS --> ROUTER
    ROUTER -->|"role=employee"| EMP
    ROUTER -->|"role=manager"| MGR
    ROUTER -->|"role=admin"| ADM
    EMP & MGR & ADM --> SHARED
    SHARED & EMP & MGR & ADM --> DATA
    STYLES -.->|"imported by"| APP_ROOT

    style BROWSER fill:#F8FAFC,stroke:#E2E8F0,stroke-width:2px
    style APP_ROOT fill:#E0F2FE,stroke:#0EA5E9,stroke-width:2px
    style VIEWS fill:#EDE9FE,stroke:#8B5CF6,stroke-width:2px
    style SHARED fill:#D1FAE5,stroke:#10B981,stroke-width:2px
    style DATA fill:#FEF3C7,stroke:#F59E0B,stroke-width:2px
    style STYLES fill:#FEE2E2,stroke:#EF4444,stroke-width:1px
    style ENTRY fill:#F1F5F9,stroke:#94A3B8,stroke-width:1px
```

---

## File Structure

```mermaid
graph LR
    subgraph PROJECT["📁 Atomberg/"]
        INDEX["index.html"]
        VITE["vite.config.js"]
        PKG["package.json"]
        subgraph SRC["📁 src/"]
            M["main.jsx"]
            A["App.jsx"]
            D["data.js"]
            C["components.jsx"]
            E["EmployeeViews.jsx"]
            MV["ManagerViews.jsx"]
            AV["AdminViews.jsx"]
            S["styles.css"]
        end
    end

    M -->|"renders"| A
    A -->|"imports"| E & MV & AV & C & D & S
    E -->|"imports"| C & D
    MV -->|"imports"| C & D
    AV -->|"imports"| C & D

    style PROJECT fill:#F8FAFC,stroke:#0F172A,stroke-width:2px
    style SRC fill:#E0F2FE,stroke:#0EA5E9,stroke-width:2px
```

| File | Size | Purpose |
|------|------|---------|
| [index.html](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/index.html) | Entry | HTML shell, Google Fonts CDN, global resets |
| [main.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/main.jsx) | Entry | React root mount with StrictMode |
| [App.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/App.jsx) | Core | State management, routing, sidebar, all handlers |
| [data.js](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/data.js) | Data | Constants, seed data, score formulas, utilities |
| [components.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/components.jsx) | UI | Reusable components: Toast, Modal, ProgressRing, etc. |
| [EmployeeViews.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/EmployeeViews.jsx) | Views | MyGoals, MyProgress, Schedule, GoalModal |
| [ManagerViews.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/ManagerViews.jsx) | Views | TeamGoals (approval), ManagerCheckins, SharedGoals |
| [AdminViews.jsx](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/AdminViews.jsx) | Views | Dashboard, AllGoals, CheckinTracker, AuditTrail |
| [styles.css](file:///c:/Users/ayush/OneDrive/Desktop/Atomberg/src/styles.css) | Style | Full CSS design system with variables & animations |

---

## Data Flow Architecture

```mermaid
flowchart TB
    subgraph STATE["🗄️ App.jsx Centralized State"]
        USERS["users{} — 6 users"]
        GOALS["goals{} — Goal objects"]
        AUDIT["auditLog[] — Event entries"]
        ACTIVE["activeUser · activeQuarter · activePage"]
    end

    subgraph ACTIONS["⚡ Action Handlers (useCallback)"]
        A1["addGoal / editGoal / deleteGoal"]
        A2["approveGoal / returnGoal / approveAll"]
        A3["saveCheckins / addComment"]
        A4["pushSharedGoal"]
        A5["unlockGoal"]
        A6["submitAll"]
    end

    subgraph VIEWS["🖥️ View Components"]
        V1["Employee: MyGoals / MyProgress"]
        V2["Manager: TeamGoals / Checkins"]
        V3["Admin: Dashboard / AllGoals / Audit"]
    end

    STATE -- "props ↓" --> VIEWS
    VIEWS -- "callbacks ↑" --> ACTIONS
    ACTIONS -- "setState" --> STATE
    ACTIONS -- "addAudit()" --> AUDIT

    style STATE fill:#E0F2FE,stroke:#0EA5E9,stroke-width:2px
    style ACTIONS fill:#FEF3C7,stroke:#F59E0B,stroke-width:2px
    style VIEWS fill:#EDE9FE,stroke:#8B5CF6,stroke-width:2px
```

---

## Role-Based Navigation & Access

```mermaid
flowchart LR
    SWITCH["🔄 Role Switcher<br/>(sidebar dropdown)"]

    subgraph EMP["👤 Employee"]
        E1["🎯 My Goals"]
        E2["📊 My Progress"]
        E3["📅 Schedule"]
    end

    subgraph MGR["👥 Manager"]
        M1["👥 Team Goals"]
        M2["📋 Check-ins"]
        M3["📤 Shared Goals"]
    end

    subgraph ADM["🛡️ Admin"]
        A1["🏠 Dashboard"]
        A2["📋 All Goals"]
        A3["✅ Check-in Tracker"]
        A4["📜 Audit Trail"]
    end

    SWITCH -->|"employee"| EMP
    SWITCH -->|"manager"| MGR
    SWITCH -->|"admin"| ADM

    style EMP fill:#E0F2FE,stroke:#0EA5E9,stroke-width:2px
    style MGR fill:#EDE9FE,stroke:#8B5CF6,stroke-width:2px
    style ADM fill:#D1FAE5,stroke:#10B981,stroke-width:2px
```

---

## Goal Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft: Employee creates goal
    Draft --> Pending: Employee submits
    Pending --> Approved: Manager approves
    Pending --> Returned: Manager returns
    Returned --> Draft: Employee revises
    Approved --> Locked: Auto-lock 🔒
    Locked --> Draft: Admin unlocks
    
    note right of Draft: Editable by employee
    note right of Approved: Locked — no edits
    note right of Returned: Shows return reason
```

---

## Score Computation Engine

```mermaid
flowchart TD
    INPUT["Goal: UoM + Target + Achievement"] --> SWITCH{UoM Type?}
    
    SWITCH -->|"Min (Numeric/%)"| MIN["score = min(100, Achievement ÷ Target × 100)<br/>📈 Higher is better"]
    SWITCH -->|"Max (Numeric)"| MAX["score = min(100, Target ÷ Achievement × 100)<br/>📉 Lower is better"]
    SWITCH -->|"Timeline"| TIME["score = Achievement ≤ Target ? 100 : 0<br/>📅 On-time or miss"]
    SWITCH -->|"Zero-Based"| ZERO["score = Achievement = 0 ? 100 : 0<br/>🎯 Zero incidents"]
    
    MIN & MAX & TIME & ZERO --> COLOR{Score Value}
    COLOR -->|"≥ 80%"| GREEN["🟢 #10B981"]
    COLOR -->|"≥ 50%"| AMBER["🟡 #F59E0B"]
    COLOR -->|"< 50%"| RED["🔴 #EF4444"]
    COLOR -->|"null"| GRAY["⚪ #94A3B8"]

    style INPUT fill:#E0F2FE,stroke:#0EA5E9
    style GREEN fill:#D1FAE5,stroke:#10B981
    style AMBER fill:#FEF3C7,stroke:#F59E0B
    style RED fill:#FEE2E2,stroke:#EF4444
```

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | React | 19.2.6 |
| Bundler | Vite | 8.0.13 |
| Icons | Lucide React | 1.16.0 |
| Charts | Recharts | 3.8.1 |
| Styling | Vanilla CSS | CSS Variables + Animations |
| Fonts | DM Sans | Google Fonts CDN |

---

## Check-in Schedule

| Phase | Period | Status |
|-------|--------|--------|
| Goal Setting | May | 🟢 Open |
| Q1 Check-in | July | ⚪ Closed |
| **Q2 Check-in** | **October** | **🟢 Active** |
| Q3 Check-in | January | 🟡 Upcoming |
| Q4 / Annual | March–April | 🟡 Upcoming |

---

## Pre-loaded Users

| ID | Name | Role | Department | Reports To |
|----|------|------|------------|------------|
| emp1 | Priya Sharma | Employee | Sales | Vikram Nair |
| emp2 | Rahul Gupta | Employee | Sales | Vikram Nair |
| emp3 | Anita Desai | Employee | Engineering | Sunita Patel |
| mgr1 | Vikram Nair | Manager | Sales | — |
| mgr2 | Sunita Patel | Manager | Engineering | — |
| admin | HR Admin | Admin | Human Resources | — |
