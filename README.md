# Event Ticket Booking System

[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)

TicketBox is a full-stack Event Ticket Booking System built with strict Test-Driven Development (Red-Green-Refactor) and a layered SOLID backend architecture. Users can register, authenticate with JWTs, search upcoming events, reserve seats atomically without overselling, view digital ticket passes, and cancel eligible bookings, while administrators manage event listings and seat inventory.

## Features

### User Features
- Register (`USER` role enforced) and log in with JWT Bearer authentication.
- Browse upcoming events sorted chronologically, with quick search (`Cmd/Ctrl+K`) and multi-criteria filtering (event name, venue, category, date range, and price range in rupees).
- Reserve tickets through a bounded seat stepper modal showing real-time total price calculation and disabled states for sold-out or started events.
- View booking history on a ticket-pass dashboard with summary stats, status tabs (`All Bookings`, `Upcoming`, `Past`, `Cancelled`), a digital QR pass preview modal, and self-service cancellation (with confirmation dialog) for confirmed upcoming events.

### Admin Features
- Role-protected `Admin Events` dashboard with summary KPI cards (`Total Events`, `Seats available`, `Upcoming`) and instant filtering by name, code, or venue.
- Create and edit events (with future start-date enforcement, unique event codes, and rupee-to-paise conversion).
- Add positive integer seat inventory to existing events.
- Delete events (blocked with `409 CONFLICT` when confirmed bookings exist).

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Backend | Node.js 22, TypeScript (CommonJS), Express 4, Zod, `bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `cors` |
| Database & ORM | SQLite, Prisma ORM 6 |
| Frontend | React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router v7 |
| Testing | Backend: Jest, `ts-jest`, Supertest; Frontend: Vitest, React Testing Library, `jsdom` |
| CI | GitHub Actions (`ubuntu-latest`, Node 22, npm lockfile caching, Prisma migrate + build + coverage artifact) |

## Architecture

The backend separates HTTP transport, business rules, and persistence across strict layers (`routes -> controllers -> services -> repositories`), using constructor dependency injection so services can be unit-tested with mocked repositories.

```text
.
├── .github/workflows/ci.yml      # Parallel backend & frontend CI pipeline
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma         # User, Event, Booking models + indexes
│   │   ├── migrations/           # Initial SQLite migration
│   │   └── seed.ts               # Idempotent admin + 5 sample events seeder
│   ├── src/
│   │   ├── app.ts                # Express app factory (helmet, cors, JSON limit, routes, errors)
│   │   ├── server.ts             # HTTP entrypoint calling app.listen
│   │   ├── config/               # Pure loadConfig(env) validator & Prisma singleton
│   │   ├── routes/               # Health, auth, events, and bookings routers
│   │   ├── controllers/          # Zod input/query parsing & HTTP status mapping
│   │   ├── services/             # Auth, event, and booking domain logic (DI)
│   │   ├── repositories/         # Prisma data access & atomic transactions
│   │   ├── middleware/           # authenticate, requireRole, errorHandler
│   │   ├── errors/               # AppError hierarchy (400, 401, 403, 404, 409)
│   │   └── types/                # Domain constants (roles, categories, booking statuses)
│   └── tests/
│       ├── unit/                 # AuthService, BookingService, loadConfig
│       ├── integration/          # Health, auth, middleware, events, bookings, rate limit, security
│       └── helpers/              # Isolated .env.test setup, DB reset, and factories
├── frontend/
│   └── src/
│       ├── api/                  # Fetch client + ApiError + auth/events/bookings modules
│       ├── components/           # Navbar, EventCard, BookModal, TicketPassCard, EventForm, etc.
│       ├── context/              # AuthContext persisted in localStorage
│       ├── hooks/                # useAuth hook
│       ├── pages/                # LoginPage, RegisterPage, EventsPage, MyBookingsPage, AdminEventsPage
│       ├── types/                # Shared TypeScript interfaces and domain constants
│       └── utils/                # formatPrice (paise -> INR), formatDate
└── prompts/                      # Unedited AI prompt/chat history folder
```

### Key Architectural Decisions
- **Integer minor units for money:** `ticketPrice` and `totalPrice` are stored as integer paise in SQLite and converted to rupees (`₹` with 2 decimals) via `formatPrice` in the UI, eliminating floating-point rounding errors. Booking `totalPrice` is snapshotted at booking time (`ticketPrice * tickets`) so later price edits do not alter past bookings.
- **Atomic seat decrement without overselling:** `BookingRepository.createAtomicBooking` runs inside `prisma.$transaction`, executing a conditional `updateMany` with `where: { id, seatsAvailable: { gte: tickets }, startsAt: { gt: now } }` before inserting the booking. If `count === 0`, the service throws `ConflictError` (`INSUFFICIENT_SEATS`). Transient SQLite write-lock conflicts (`P2034` / `SQLITE_BUSY`) are retried up to 5 times via `withSqliteRetry`. Cancellations use the same atomic pattern (`updateMany` where `status = CONFIRMED`, then increment `seatsAvailable`).
- **No user enumeration on login:** Unknown emails and incorrect passwords return the exact same `401 UNAUTHORIZED` message (`Invalid email or password`).
- **Event lifecycle rules:** Creating or updating an event with `startsAt <= now` is rejected (`400 VALIDATION_ERROR`). Events with `CONFIRMED` bookings cannot be deleted (`409 CONFLICT`), while events whose bookings are all `CANCELLED` may be deleted.
- **Role enforcement:** `POST /api/auth/register` always assigns role `USER` and ignores any `role` field in the request body; `ADMIN` accounts are provisioned via `backend/prisma/seed.ts`.

## API Reference

All `/api/events` and `/api/bookings` endpoints require `Authorization: Bearer <token>`. Note that `/api/events/search` is registered before `/:id` parameterized routes.

| Method | Path | Auth | Role | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Any | Service health check (`200 { "status": "ok" }`) |
| `POST` | `/api/auth/register` | Public | Any | Register a `USER` account (rate-limited) |
| `POST` | `/api/auth/login` | Public | Any | Authenticate and issue JWT `{ sub, role }` (rate-limited) |
| `GET` | `/api/events` | Bearer JWT | Any | List upcoming events (`startsAt > now`), sorted ascending |
| `GET` | `/api/events/search` | Bearer JWT | Any | Search events by `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Bearer JWT | `ADMIN` | Create a new event |
| `PUT` | `/api/events/:id` | Bearer JWT | `ADMIN` | Update an existing event (may keep its own `code`) |
| `DELETE` | `/api/events/:id` | Bearer JWT | `ADMIN` | Delete an event (`204`, or `409` if confirmed bookings exist) |
| `POST` | `/api/events/:id/add-seats` | Bearer JWT | `ADMIN` | Increment `seatsAvailable` by a positive integer |
| `POST` | `/api/events/:id/book` | Bearer JWT | Any | Atomically book `tickets` seats for an upcoming event |
| `GET` | `/api/bookings/me` | Bearer JWT | Any | List caller's bookings ordered newest first |
| `POST` | `/api/bookings/:id/cancel` | Bearer JWT | Owner | Cancel caller's confirmed booking before event start and restore seats |

### Error Response Shape & Business Rules

All API errors return a uniform JSON envelope:

```json
{
  "error": {
    "code": "MACHINE_READABLE_CODE",
    "message": "Human-readable description"
  }
}
```

- `400 VALIDATION_ERROR`: Zod schema or input validation failures (invalid email, password < 8 chars, non-positive/non-integer `tickets` or `seats`, past `startsAt`, negative price/seats).
- `400 INVALID_JSON`: Malformed JSON body caught in `errorHandler`.
- `401 UNAUTHORIZED`: Missing/malformed/expired Bearer token or invalid login credentials.
- `403 FORBIDDEN`: Non-admin accessing admin endpoints or cancelling another user's booking.
- `404 NOT_FOUND`: Unknown event or booking ID.
- `409 CONFLICT` / `INSUFFICIENT_SEATS` / `EVENT_ALREADY_STARTED`: Duplicate email or event code, insufficient seats, booking/cancelling after event start, already-cancelled booking, or deleting an event with confirmed bookings.
- `413 PAYLOAD_TOO_LARGE`: JSON body exceeding `JSON_BODY_LIMIT` (`10kb` default).
- `429 RATE_LIMITED`: Auth endpoint rate limit exceeded.

## Setup

### Prerequisites
- Node.js 22 LTS and npm

### 1. Clone the repository

```bash
git clone <TODO: add repository URL>
cd Ticket-booking-system
```

### 2. Backend (`http://localhost:4000`)

```bash
cd backend
cp .env.example .env
npm ci
npx prisma migrate dev
npm run seed
npm run dev
```

- Default backend port: `4000` (configured via `PORT` in `backend/.env`).
- Seeded admin account: `admin@example.com` with password read from `SEED_ADMIN_PASSWORD` in `backend/.env` (defaults to `AdminPassword123!` in `backend/prisma/seed.ts` when unset). The seed script also upserts 5 upcoming sample events across categories.

### 3. Frontend (`http://localhost:5173`)

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

- Default frontend port: `5173` (Vite dev server), configured to call `VITE_API_URL=http://localhost:4000/api`.

## Running Tests

### Backend

```bash
cd backend
npm test
npm run test:coverage
npm run test:watch
```

### Frontend

```bash
cd frontend
npm test
npm run test:watch
```

## Test Report

Last verified locally on **2026-12-13**:

### Backend (`cd backend && npm run test:coverage`)
- **Result:** 11 test suites passed, 80 tests passed (0 failed, 0 skipped).

```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   93.22 |    73.42 |   96.77 |   93.36 |
 src               |     100 |      100 |     100 |     100 |
 src/config        |   83.33 |    71.42 |     100 |   82.05 |
 src/controllers   |   93.68 |        0 |     100 |   93.68 |
 src/errors        |     100 |    16.66 |     100 |     100 |
 src/middleware    |   91.66 |    80.76 |     100 |   91.66 |
 src/repositories  |   81.81 |    57.69 |    87.5 |   83.07 |
 src/routes        |     100 |      100 |     100 |     100 |
 src/services      |   96.73 |     87.5 |     100 |   96.73 |
 src/types         |     100 |      100 |     100 |     100 |
-------------------|---------|----------|---------|---------|-------------------
```

### Frontend (`cd frontend && npm test`)
- **Result:** 8 test files passed, 13 tests passed (0 failed, 0 skipped):
  - `src/components/EventCard.test.tsx` (4 tests)
  - `src/components/EventForm.test.tsx` (2 tests)
  - `src/pages/LoginPage.test.tsx` (2 tests)
  - `src/components/BookModal.test.tsx` (1 test)
  - `src/components/SearchFilters.test.tsx` (1 test)
  - `src/pages/MyBookingsPage.test.tsx` (1 test)
  - `src/pages/AdminEventsPage.test.tsx` (1 test)
  - `src/App.test.tsx` (1 test)

## TDD Workflow

The backend was developed following Red-Green-Refactor:
- **Events & bookings:** Failing integration and unit tests committed first (`48cf20e`), followed by minimal implementation (`244a380`).
- **Past-event validation:** Failing test committed first (`a1a350c`), followed by validation fix (`60fa249`).
- **Security hardening:** Failing tests for production `JWT_SECRET` checks, rate limiting, Helmet headers, and body size/JSON errors committed first (`7927b50`), followed by the implementation (`2d20916`).
- **Authentication:** The auth Red tests and Green implementation (`37e3e8e`, `80a0292`) were committed close together after recovering a lost auth implementation from a stash during git troubleshooting.
- **Frontend coverage note:** The frontend has lighter component-level coverage (8 test files / 13 tests) focused on key UI states (`EventCard`, `BookModal`, `EventForm`, `SearchFilters`, `LoginPage`, `MyBookingsPage`, `AdminEventsPage`, and `App` routing) rather than full end-to-end browser coverage.

## Screenshots

<!-- TODO: Capture application screenshots, save them under docs/screenshots/, and embed them here. -->
`TODO:` Add UI screenshots under `docs/screenshots/` (directory does not exist yet) and embed them here, for example:
- Events Dashboard (`docs/screenshots/events.png`)
- My Bookings Ticket Passes (`docs/screenshots/bookings.png`)
- Admin Manage Events (`docs/screenshots/admin-events.png`)
- Login / Register (`docs/screenshots/login.png`)

## Security

### Implemented
- **Password hashing:** `bcryptjs` (salt rounds: 10) for user registration and seed scripts; `passwordHash` is never returned in API responses.
- **JWT authentication & RBAC:** Bearer JWTs signed with `HS256` (`{ sub, role }`) verified by `authenticate`, with `requireRole("ADMIN")` guarding admin routes.
- **Production `JWT_SECRET` enforcement:** `loadConfig(env)` refuses to start in `production` if `JWT_SECRET` is missing, equals a development default, or is shorter than 32 characters.
- **HTTP security headers:** `helmet()` enabled with defaults, removing `X-Powered-By` and setting standard headers such as `X-Content-Type-Options: nosniff`.
- **Rate limiting & proxy trust:** `express-rate-limit` on `POST /api/auth/login` (default 10 requests / 15 min) and `POST /api/auth/register` (default 5 requests / 1 hour) returning `429 RATE_LIMITED`, with configurable `TRUST_PROXY`. Disabled by default when `NODE_ENV=test`.
- **Request body limits & error normalization:** `express.json({ limit })` (default `10kb`) with `errorHandler` mapping oversized payloads to `413 PAYLOAD_TOO_LARGE` and malformed JSON to `400 INVALID_JSON`.
- **CORS & validation:** CORS restricted to `FRONTEND_ORIGIN`; all inputs and query parameters validated with Zod.

### Not Yet Done
- Refresh tokens, token revocation/blocklisting, and HTTP-only cookie storage (tokens currently live in `localStorage`).
- Distributed rate limiting backed by Redis (current rate limiter uses in-memory storage per process).
- Account lockout, email verification, or multi-factor authentication.
- Hardening `backend/prisma/seed.ts` for production (it currently falls back to `AdminPassword123!` and resets `admin@example.com` on upsert if `SEED_ADMIN_PASSWORD` is unset).

## Deployment

- **Live Frontend:** https://ticket-booking-system-neon.vercel.app
- **Live Backend:** https://ticket-booking-system-g8m6.onrender.com
- **Demo login (admin):** `admin@example.com` (password is the `SEED_ADMIN_PASSWORD` set on the server; shared on request)
- **Note:** The backend runs on Render's free tier, so the first request after inactivity can take about 50 seconds. It uses SQLite on an ephemeral disk, so users and bookings reset on restart; the seed script recreates the admin and sample events. A production deployment would use PostgreSQL.
- **Database note:** Local development, CI and the current Render deployment all use SQLite (`file:./dev.db` and `file:./test.db`). On Render's free tier the disk is ephemeral, so users and bookings reset on restart; the seed script recreates the admin and sample events. A production deployment should switch the Prisma datasource to PostgreSQL (`DATABASE_URL`), regenerate the migrations for Postgres, and run `npx prisma migrate deploy` with a strong `JWT_SECRET`, explicit `FRONTEND_ORIGIN`, and `TRUST_PROXY=1`.
- **Cold start:** The first request after inactivity can take about 50 seconds on the free tier.

## My AI Usage

### Tools Used
- **Antigravity (Gemini):** Monorepo scaffolding, backend tests and layered implementation, frontend components, and test suites.
- **Nano Banana (Gemini web app):** Visual UI mockup generation used as design reference for the Events, My Bookings, Admin Events, and Auth views.
- **Claude (Anthropic):** Planning, prompt design, output review, and debugging git issues.

### Workflow
I drove development in a strict Red-Green-Refactor loop: writing prompts with explicit constraints and error shapes, letting the agent write failing tests first, verifying the Red output, implementing minimal code to pass, and reviewing diffs and running tests myself before committing manually.

### Corrections I Made
- **Recovered lost auth work:** Caught that the initial auth commit was missing implementation files due to a git stash issue, and recovered the implementation before moving forward.
- **Blocked past-event creation:** During manual testing, I created an event with a start time in the past and noticed it did not appear on the Upcoming Events page (only in search). I had a failing test added and enforced future `startsAt` validation on both backend (`EventService`) and frontend (`EventForm`).
- **Removed misleading admin UI stats:** Reviewed the upgraded Admin Events UI and spotted a `"Total Seats"` label representing remaining seats plus a per-event percentage bar based on catalog max rather than real original capacity. I had the label renamed to `"Seats available"` and the synthetic progress bar removed.

### Reflection
AI significantly accelerated boilerplate, Zod schemas, Prisma queries, and comprehensive integration test suites (including concurrency tests). However, it required constant supervision around git state, keeping strictly within Red vs. Green phase boundaries, and catching subtle UX/data inaccuracies such as synthetic progress percentages and past-event edge cases.

- **Prompt & Chat Histories:** See the [prompts/](./prompts/) directory (`TODO:` add exported unedited chat histories there; currently contains `.gitkeep`).

## Future Improvements

- Real-time seat availability updates via Server-Sent Events (SSE) or WebSockets.
- Migration from SQLite to PostgreSQL for production concurrency and scalability.
- Redis-backed rate limiting for multi-instance deployments.
- Refresh tokens, HTTP-only cookie auth, and session revocation.
- Payment gateway integration for ticket checkout and refunds on cancellation.
- Pagination for event listings, search results, and booking history.
- Expanded frontend unit, integration, and end-to-end (Playwright/Cypress) test coverage.
