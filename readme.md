# AssetFlow

**Enterprise Asset & Resource Management System** — a centralized platform for tracking, allocating, and maintaining physical assets and shared resources across any organization (offices, schools, hospitals, factories, agencies).

Built for the Odoo hackathon. Replaces spreadsheet/paper-based asset tracking with structured lifecycles, centralized resource booking, and real-time visibility into who holds what, where it is, and its condition.

---

## Key Features

- **Full asset lifecycle** — Available, Allocated, Reserved, Under Maintenance, Lost, Retired, Disposed, with auto-generated asset tags (`AF-0001`, `AF-0002`, ...).
- **Double-allocation block, enforced at the database level** — an asset can only ever have one active allocation (`UniqueConstraint`, not just a UI check). Trying to allocate an already-held asset shows who currently holds it and offers a Transfer Request instead of a dead end.
- **Conflict-safe resource booking** — overlapping time-slot bookings for the same resource are rejected inside a locked transaction, so this holds even under concurrent requests, not just well-behaved single-user demos.
- **Maintenance as a real state machine** — `Pending → Approved/Rejected → Technician Assigned → In Progress → Resolved`, enforced identically on both frontend (only valid next actions are ever shown) and backend (invalid transitions are rejected).
- **Structured audit cycles** — scheduling a cycle auto-generates a checklist item for every asset in scope; flagging items as Missing/Damaged auto-produces a discrepancy view; closing a cycle locks it and flips confirmed-missing assets to `Lost` automatically.
- **Realistic role-based security** — signup only ever creates an Employee account. Every other role (Asset Manager, Department Head, Admin) is assigned exclusively by an Admin from the Employee Directory — no self-elevation anywhere, backed by a custom permission class (not Django's `is_staff`, which doesn't understand app-level roles).
- **Notifications & activity log** — allocation, transfer, booking, maintenance, and audit events are all tracked in one place per user.

## Tech Stack

| Layer | Stack |
|---|---|
| Backend | Django 5.2 + Django REST Framework, SimpleJWT auth, SQLite (dev) |
| Frontend | React 19 + Vite, plain JS (no TypeScript) |
| Auth | Email/password login, JWT access + refresh tokens |

### Demo accounts (after running `seed`)

| Email | Password | Role |
|---|---|---|
| admin@assetflow.com | admin123 | Admin |
| manager@assetflow.com | pass123 | Asset Manager |
| head.eng@assetflow.com | pass123 | Department Head — Engineering |
| head.hr@assetflow.com | pass123 | Department Head — HR |
| alice@assetflow.com | pass123 | Employee — Engineering |
| bob@assetflow.com | pass123 | Employee — HR |

(Additional employee accounts across Finance, Design, and Operations are also seeded — see `accounts/management/commands/seed.py`.)

## User Roles

| Role | Can do |
|---|---|
| Admin | Everything — org setup, all reports, all workflows |
| Asset Manager | Register/allocate assets, approve transfers & maintenance, resolve audit discrepancies |
| Department Head | View/manage their department's assets, approve allocation & transfer requests, book resources |
| Employee | View assets allocated to them, book resources, raise maintenance/transfer requests |

## Notes

- SQLite is used for local development; the double-allocation and one-active-allocation rules are enforced via a `UniqueConstraint`, and booking overlap checks use `select_for_update()` inside a transaction rather than a Postgres exclusion constraint.
- `DEBUG=True` and a locally-generated `SECRET_KEY` are for local development only — not configured for production deployment.
