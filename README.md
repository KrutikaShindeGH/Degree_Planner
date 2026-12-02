<div align="center">

<img src="https://img.shields.io/badge/UTD-JSOM-154360?style=for-the-badge&labelColor=C75B12" alt="UTD JSOM"/>
<img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
<img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node"/>
<img src="https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
<img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>

<br/><br/>

# 🎓 JSOM Degree Planner

### *Your intelligent academic co-pilot at UT Dallas*

**Plan smarter. Graduate on time. Never miss a requirement.**

A full-stack web application built for graduate students and administrators at the **Naveen Jindal School of Management, UT Dallas** — covering all 39 graduate programs, 331 courses, and every degree constraint from the 2025 catalog.

[Features](#-features) · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [API Reference](#-api-reference) · [Contributing](#-contributing)

https://drive.google.com/file/d/1pmJ6e-W4NTbK_H1xbob7cAmHTc_8-RpQ/view?usp=sharing 
---

</div>

## 🌟 Why This Exists

Graduate students at JSOM manage complex degree requirements — core courses, OR-grouped electives, concentration choices, prerequisites, and credit hour thresholds — all tracked manually through PDFs and spreadsheets. One wrong course choice can delay graduation by a semester.

**JSOM Degree Planner solves this** by encoding every degree constraint from the 2025 Graduate Catalog into a live, interactive knowledge graph — giving students a real-time view of exactly where they stand, what they can take next, and what stands between them and graduation.

---

## ✨ Features

### 👩‍🎓 For Students

| Feature | Description |
|---------|-------------|
| **Smart Dashboard** | Real-time credits completed, core requirements, electives remaining, and GPA — updated the moment you log a course |
| **OR Group Awareness** | Understands "BUAN 6324 **or** BUAN 6356 **or** BUAN 6383" — once you take one, the others are locked |
| **Prerequisite Enforcement** | Full recursive prerequisite chain checking — can't add BUAN 6337 without BUAN 6312 |
| **Program-Filtered Catalog** | Course Catalog shows only the courses your specific program allows — no noise from other departments |
| **Concentration Tracking** | Track which concentration electives you've completed and what remains |
| **Schedule Builder** | Plan courses by semester with conflict detection |
| **Galaxy Deep Links** | One click to open the UTD enrollment system with your course pre-filled |

### 🛡️ For Administrators

| Feature | Description |
|---------|-------------|
| **Live Degree Constraints** | Edit core courses, OR groups, electives, and credit requirements — changes reflect instantly for all students |
| **Knowledge Graph** | Visual course dependency graph — see which courses are most cross-listed and identify isolated courses |
| **Student Records** | Browse all students with inline progress bars, GPA, enrollment status, and expandable degree stats |
| **Program Management** | Full CRUD for all 39 programs, concentrations, and course assignments |
| **Audit Log** | Every admin action is logged — who changed what and when |
| **User Management** | Activate/deactivate accounts, filter by role and program |

---

## 📊 Data Coverage

> All data sourced directly from the **JSOM 2025 Graduate Catalog**

```
39 Programs          →  13 MS · 1 MBA · 1 Exec MS · 2 Double Degrees · 22 Certificates
331 Courses          →  ACCT · BUAN · BPS · FIN · FTEC · HMGT · IMS · MECO · MIS · MKT · OB · OPRE · SYSM · ENTP · ENGY
188 Prereq Edges     →  Real catalog prerequisites, not inferred
72 Concentrations    →  Every concentration with complete elective lists
24 OR Groups         →  Properly encoded "pick one of" core requirements across 12 programs
```

---

## 🚀 Quick Start

### Prerequisites

- **Docker Desktop** → [Download](https://www.docker.com/products/docker-desktop)

```bash
docker --version        # Docker 24.x+
docker compose version  # Compose v2.x+
```

### 1. Clone

```bash
git clone https://github.com/KrutikaShindeGH/Degree_Planner.git
cd Degree_Planner
```

### 2. Start

```bash
docker compose up --build
```

> ⏱️ First build takes 3–5 minutes. Subsequent starts: `docker compose up -d` (under 15 seconds).

### 3. Open

```
http://localhost:3000
```

### Stop

```bash
docker compose down       # stops containers, keeps database
docker compose down -v    # stops + wipes database (fresh start)
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Port 3000)                       │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              React 18 + Vite Frontend                    │    │
│  │                                                           │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │    │
│  │  │  Student     │  │  Admin       │  │  Auth        │  │    │
│  │  │  Dashboard   │  │  Panel       │  │  Login /     │  │    │
│  │  │  My Courses  │  │  Programs    │  │  Register    │  │    │
│  │  │  Catalog     │  │  Students    │  │              │  │    │
│  │  │  Schedule    │  │  Graph       │  │              │  │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │    │
│  └────────────────────────┬────────────────────────────────┘    │
│                            │ /api/*                               │
│  ┌─────────────────────────▼──────────────────────────────┐     │
│  │                   Nginx (Reverse Proxy)                  │     │
│  └─────────────────────────┬──────────────────────────────┘     │
└────────────────────────────┼────────────────────────────────────┘
                             │
              ┌──────────────▼──────────────┐
              │   Node.js / Express API      │
              │         (Port 5000)          │
              │                              │
              │  JWT Auth · Rate Limiting    │
              │  Role-Based Access Control   │
              │                              │
              │  /auth  /students            │
              │  /programs  /courses         │
              │  /admin  /nebula             │
              └──────────────┬──────────────┘
                             │
              ┌──────────────▼──────────────┐
              │     PostgreSQL 15            │
              │         (Port 5432)          │
              │                              │
              │  Knowledge Graph View        │
              │  Recursive CTE Prereqs       │
              │  OR Group Encoding           │
              └──────────────────────────────┘
```

### Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | React 18 + Vite | Fast HMR, component model fits dashboard UI |
| **Routing** | React Router v6 | Nested routes for student/admin portals |
| **Charts** | Recharts | Enrollment distribution charts |
| **Backend** | Node.js + Express | Lightweight, fast JSON API |
| **Auth** | JWT + bcrypt | Stateless auth, role-based access control |
| **Database** | PostgreSQL 15 | Recursive CTEs for prereq graph traversal |
| **Proxy** | Nginx | Serves static files + proxies `/api/*` to Express |
| **Containers** | Docker Compose | One-command setup for all 3 services |

### Key Database Concepts

```sql
-- OR group encoding — the core innovation
-- or_group_id = 0 means REQUIRED
-- or_group_id > 0 means "pick any ONE from this group"
program_core_courses (
  program_id, course_id,
  or_group_id,   -- 0=required, 1+=OR group number
  sort_order
)

-- Example: MS Business Analytics and AI
-- BUAN 6312  or_group_id=0  (required)
-- BUAN 6320  or_group_id=0  (required)
-- BUAN 6324  or_group_id=1  \
-- BUAN 6356  or_group_id=1   > pick ONE
-- BUAN 6383  or_group_id=1  /
-- BUAN 6337  or_group_id=0  (required)

-- Recursive prerequisite chain traversal
WITH RECURSIVE prereq_chain AS (
  SELECT course_id, requires_course_id, 1 as depth
  FROM course_prerequisites WHERE course_id = $1
  UNION ALL
  SELECT cp.course_id, cp.requires_course_id, pc.depth + 1
  FROM course_prerequisites cp
  JOIN prereq_chain pc ON pc.requires_course_id = cp.course_id
  WHERE pc.depth < 5
)
SELECT * FROM prereq_chain;
```

---

## 📁 Project Structure

```
Degree_Planner/
│
├── 🐳 docker-compose.yml
├── 📋 README.md
│
├── 🖥️  backend/
│   ├── Dockerfile
│   └── src/
│       ├── server.js              # Express entry point
│       ├── db/index.js            # PostgreSQL pool
│       ├── middleware/
│       │   ├── auth.js            # JWT + role guards
│       │   └── errorHandler.js
│       └── routes/
│           ├── auth.js            # Login, register, /me
│           ├── students.js        # Dashboard, courses, prereq checks
│           ├── programs.js        # Programs + core_slots
│           ├── courses.js         # Catalog + graph traversal
│           ├── admin.js           # Stats, audit, graph refresh
│           └── nebula.js          # UTD Nebula API proxy
│
├── 🎨 frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── App.jsx                # Routes + auth guards
│       ├── context/               # Auth + Toast providers
│       ├── utils/api.js           # All API calls
│       ├── components/shared/
│       │   └── AppLayout.jsx      # Sidebar + topbar
│       └── pages/
│           ├── auth/              # Login, Register
│           ├── student/           # Dashboard, Courses, Catalog, Schedule
│           └── admin/             # Overview, Programs, Courses, Students, Graph
│
├── 🗄️  database/
│   ├── schema.sql                 # Full schema + indexes + materialized view
│   ├── seed.sql                   # 39 programs + 331 courses + demo users
│   └── migrations/                # Post-seed fixes
│       ├── kg_or_fix.sql          # OR group encoding (all 37 programs)
│       ├── real_prereqs_v2.sql    # 188 verified prerequisites
│       └── fix_all_empty.sql      # SYSM, HMGT, FTEC courses
│
└── 🐍 scripts/
    └── seed_database.py           # Full catalog seeder from XLSX
```

---

## 🔌 API Reference

### Authentication
```http
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
```

### Student
```http
GET    /api/students/dashboard
GET    /api/students/courses
POST   /api/students/courses                      # prereq + OR group check
PATCH  /api/students/courses/:id
DELETE /api/students/courses/:id
GET    /api/students/check-prerequisites/:id      # prereq + OR conflict
GET    /api/students/eligible-courses
```

### Programs
```http
GET    /api/programs
GET    /api/programs/:id                          # includes core_slots with OR groups
PUT    /api/programs/:id
POST   /api/programs/:id/core-courses
DELETE /api/programs/:id/core-courses/:courseId
POST   /api/programs/:id/concentrations
POST   /api/programs/:programId/concentrations/:concId/courses
```

### Courses
```http
GET    /api/courses                               # filter by program_id for student view
GET    /api/courses/subjects
GET    /api/courses/:id
GET    /api/courses/:id/prereq-chain              # recursive dependency tree
POST   /api/courses/:id/prerequisites
DELETE /api/courses/:id/prerequisites/:reqId
```

### Admin
```http
GET    /api/admin/stats
GET    /api/admin/students
GET    /api/admin/audit-log
GET    /api/admin/graph/stats
POST   /api/admin/graph/refresh
```

---

## 🔧 Development

### Hot Reload

```bash
# Terminal 1 — Database
docker compose up postgres

# Terminal 2 — Backend (volume mounted, restarts pick up changes)
cd backend && npm install
DATABASE_URL=postgresql://postgres:password@localhost:5432/jsom_planner \
JWT_SECRET=dev-secret \
FRONTEND_URL=http://localhost:3000 \
node src/server.js

# Terminal 3 — Frontend (Vite HMR at http://localhost:5173)
cd frontend && npm install --legacy-peer-deps && npm run dev
```

### Rebuild Rules

| Changed | Command needed |
|---------|---------------|
| `backend/src/**` | `docker compose restart backend` |
| `frontend/src/**` | `docker compose down && docker rmi *frontend* && docker compose build --no-cache frontend && docker compose up -d` |
| `docker-compose.yml` | `docker compose down && docker compose up -d` |
| `database/*.sql` | `docker compose down -v && docker compose up -d` |

### Database Access

```bash
# Interactive psql
docker exec -it jsom2_postgres psql -U postgres -d jsom2_planner

# Run a migration file
docker exec -i jsom2_postgres psql -U postgres -d jsom2_planner < database/migrations/kg_or_fix.sql

# Quick query
docker exec -it jsom2_postgres psql -U postgres -d jsom2_planner -c "SELECT COUNT(*) FROM courses;"
```

---

## 🌱 Optional: Nebula API

[UTD Nebula API](https://api.utdnebula.com/swagger/index.html) provides live section data and grade distributions.

1. Join **UTD Nebula Labs Discord** → `#api-access` → request key
2. Add to `.env`: `NEBULA_API_KEY=your_key_here`
3. `docker compose restart backend`

Enables live section times, professor data, seat availability, and grade distributions in the Schedule Builder.

---

## 🐛 Troubleshooting

| Symptom | Fix |
|---------|-----|
| Rollup build error | `docker compose down -v && docker rmi $(docker images grep jsom-planner-fixed-frontend -q) && docker compose build --no-cache && docker compose up -d` |
| 502 Bad Gateway | Rebuild frontend image (cached old nginx) |
| `database does not exist` | Ensure `POSTGRES_DB` matches database name in `DATABASE_URL` |
| Containers not running | `docker compose up -d` |
| Course catalog shows all 331 courses | Race condition fixed — ensure latest `CourseCatalogPage.jsx` is built |
| Login returns 401 | Reset password hash: `UPDATE users SET password_hash='$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' WHERE email='admin@utdallas.edu';` then login with `password` |

---

## 📈 Roadmap

- [ ] **Coursebook Integration** — Live section times from `coursebook.utdallas.edu`
- [ ] **Schedule Conflict Detection** — Flag time overlaps when building a semester plan
- [ ] **Galaxy Enrollment** — Deep-link directly into UTD enrollment with course pre-filled
- [ ] **Degree Audit PDF** — Export full degree plan as printable PDF
- [ ] **Transfer Credit** — Mark courses as waived or substituted
- [ ] **Double Degree Tracking** — Support students enrolled in 2 programs simultaneously
- [ ] **Email Notifications** — Alert students when degree requirements change

---

## 🤝 Contributing

```bash
git clone https://github.com/KrutikaShindeGH/Degree_Planner.git
git checkout -b feature/your-feature
git commit -m "feat: describe your change"
git push origin feature/your-feature
# Open a Pull Request on GitHub
```

---

<div align="center">

Built with ❤️ for UTD JSOM graduate students

**[⬆ Back to top](#-jsom-degree-planner)**

</div>
