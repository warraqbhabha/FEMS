# FEMS — Farm Employee Management System

Web app for managing field workers across two agricultural sites (Dera Haqbahu, Khuh Khan Muhammad). Three roles — **Owner**, **Manager**, **Employee** — each with their own dashboard, tasks, attendance tracking, performance metrics, and announcements feed.

**Stack**
- Backend: Node.js + Express + Mongoose, hexagonal architecture
- Frontend: React + Vite + Tailwind CSS v4 + Recharts
- Database: MongoDB

---

## Prerequisites

Install these once on the machine:

| Tool | Minimum version | Notes |
| --- | --- | --- |
| Node.js | 20.x or newer | `node --version` to check |
| MongoDB Community | 6.x or newer | running on default port `27017` |
| Git | any | only needed if cloning from a remote |

### macOS (recommended path — Homebrew)

```bash
# Node.js
brew install node

# MongoDB Community
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

Verify:
```bash
node --version           # v20+ expected
mongosh --eval "db.adminCommand('ping')"   # { ok: 1 }
```

### Linux (Debian/Ubuntu)

```bash
# Node.js (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# MongoDB — follow the official guide for your distro:
# https://www.mongodb.com/docs/manual/administration/install-on-linux/
sudo systemctl start mongod
```

### Windows

1. Install Node.js LTS from <https://nodejs.org/>.
2. Install MongoDB Community from <https://www.mongodb.com/try/download/community> — choose "Run service as Network Service user" so it auto-starts.
3. Use **PowerShell** or **Git Bash** for the commands below.

---

## Setup

From the project root (the directory containing `server.js`):

```bash
# 1. Backend dependencies
npm install

# 2. Frontend dependencies
cd frontend
npm install
cd ..
```

That's it — no `.env` file is required for local dev. The backend defaults to `mongodb://127.0.0.1:27017/fems` and a built-in JWT secret.

---

## Running

Open **two terminals** (or two tabs).

**Terminal 1 — backend** (port `3000`):
```bash
node server.js
```

**Terminal 2 — frontend dev server** (port `5555`):
```bash
cd frontend
npm run dev
```

Now open <http://127.0.0.1:5555/> in a browser.

### What happens on the very first boot

If the database is empty (first time you run on a new machine), the backend automatically:
1. Creates 5 default users (Owner, 2 Managers, 2 Employees).
2. Runs the rich historical seed — 24 more employees, 4 assistant managers, 90 days of attendance (~2,340 records), ~4,000 tasks, 18 announcements.

This takes ~5–10 seconds. Logs you'll see:

```
Connected to MongoDB at mongodb://127.0.0.1:27017/fems
Database empty, seeding default users...
Seeded Users: 111 (Owner), 222 (Dera Manager), 333 (Khuh Manager), 444, 555 (Employees)
Auto-seeding historical data...
Inserting 2340 attendance records...
Inserting ~4100 task records...
Seeding 18 announcements...
Historical data ready.
Backend server running on http://localhost:3000
```

Subsequent boots see the existing users and skip both seeds (`Found N existing users. Skipping seed.`).

---

## Login credentials

Password for **every** account is `password123`. Phone numbers are the login IDs.

### Owner (Boss Man)
| Phone | Role | Site |
| --- | --- | --- |
| `111` | Owner | All |

### Managers
| Phone | Name | Site |
| --- | --- | --- |
| `222` | Dera Manager | Dera Haqbahu |
| `922` | Adeel Bhatti | Dera Haqbahu |
| `333` | Khuh Manager | Khuh Khan Muhammad |
| `933` | Sara Iqbal | Khuh Khan Muhammad |

### Employees — Dera Haqbahu
`444` Worker John, `9001` Aamir Hussain, `9002` Bilal Ahmed, `9003` Faisal Mahmood, `9004` Hamza Iqbal, `9005` Imran Saeed, `9006` Junaid Khan, `9007` Kashif Riaz, `9008` Muhammad Asif, `9009` Naveed Akhtar, `9010` Ayesha Bibi, `9011` Fatima Noor, `9012` Hina Sultan

### Employees — Khuh Khan Muhammad
`555` Worker Jane, `9013` Omar Tariq, `9014` Qasim Raza, `9015` Rehan Aslam, `9016` Sajid Hussain, `9017` Tariq Mahmood, `9018` Usman Ghani, `9019` Waqas Ali, `9020` Yousaf Khan, `9021` Zahid Iqbal, `9022` Sana Mubeen, `9023` Zainab Akbar, `9024` Mahnoor Sheikh

---

## Project structure

```
.
├── server.js                   # Backend entry — connects, auto-seeds if empty, starts Express
├── scripts/
│   └── seedHistoricalData.js   # Rich seed (also exported as a library for server.js)
├── src/                        # Hexagonal backend
│   ├── domain/                 #   Pure domain entities (User, Task, AttendanceRecord, Announcement)
│   ├── application/use-cases/  #   Business logic — one file per use case
│   ├── ports/                  #   Repository interfaces
│   └── adapters/
│       ├── driven/db/          #     Mongoose schemas + repositories
│       ├── driven/security/    #     Bcrypt + JWT adapters
│       └── driving/http/       #     Express controllers + route definitions
├── frontend/
│   ├── vite.config.js          # Dev server on 5555, proxies /api → :3000
│   ├── src/
│   │   ├── pages/              #   LoginPage, OwnerDashboard, ManagerDashboard, EmployeeDashboard, etc.
│   │   ├── components/ui/      #   Design system (Card, Button, Modal, StatTile, ChartCard, …)
│   │   ├── components/layout/  #   AppShell (sidebar) + MobileShell (responsive top/bottom nav)
│   │   ├── api/                #   Axios services per resource
│   │   ├── lib/                #   Shared constants, helpers, format utilities
│   │   ├── context/            #   AuthContext (login/logout)
│   │   └── routes/             #   ProtectedRoutes (role-based gating)
│   └── ...
└── README.md
```

---

## Useful commands

```bash
# Re-run the rich seed manually (wipes Tasks / Attendance / Announcements; preserves the 5 default users)
node scripts/seedHistoricalData.js

# Reset everything to a clean state (drops the entire DB; next boot re-seeds from scratch)
mongosh fems --eval "db.dropDatabase()"

# Inspect data
mongosh fems --eval "db.users.countDocuments()"
mongosh fems --eval "db.tasks.find().limit(2)"

# Build the frontend for production (output goes to frontend/dist/)
cd frontend && npm run build
```

---

## Troubleshooting

**`Error: connect ECONNREFUSED 127.0.0.1:27017`** — MongoDB isn't running.
- macOS: `brew services start mongodb-community`
- Linux: `sudo systemctl start mongod`
- Windows: open `services.msc`, find `MongoDB`, click Start

**Port 3000 or 5555 already in use** — kill the existing process or pick a new port.
- macOS/Linux: `lsof -ti :3000 | xargs kill` (or `:5555`)
- Windows: `netstat -ano | findstr :3000` then `taskkill /PID <pid> /F`

**Frontend shows "Network error" on every API call** — backend isn't running. Start it in the other terminal (`node server.js`).

**Login returns "Invalid token" after restart** — the JWT secret changed (defaults to `default_secret`; not persisted). Just log out and back in.

**Vite native binding error after `npm install`** — `cd frontend && rm -rf node_modules package-lock.json && npm install`. This re-fetches the architecture-specific Rolldown binding for your OS.

**Seed wiped my UI edits** — the rich seed (`scripts/seedHistoricalData.js`) clears Tasks / Attendance / Announcements every time it runs. Don't run it manually if you have data you want to keep.

---

## What's NOT set up yet

This README covers **local-only** development. The project is not yet wired for cloud deployment. To go online you'd need:
- A cloud DB (MongoDB Atlas free M0 works) and a `MONGODB_URI` env var to point at it.
- A real `JWT_SECRET` env var (currently falls back to `default_secret` if unset).
- A hosting target — Vercel for the static frontend, plus either Vercel serverless functions or a long-running host (Render, Fly.io, Railway) for the Express backend.
- A `.env` loader (`dotenv` is already in `package.json` but not yet `require()`'d anywhere).
