# Event Ticket Booking System

[![CI](https://github.com/yoohooshantanu/Ticket-booking-system/actions/workflows/ci.yml/badge.svg)](https://github.com/yoohooshantanu/Ticket-booking-system/actions/workflows/ci.yml)

## Overview

A full-stack event ticket booking application with a React frontend and a REST API built with Express and TypeScript. Users can browse events, create and manage bookings, and view their booking history. Administrators can manage events and ticket availability.

The backend uses Prisma ORM for database access, while the frontend communicates with the API through a configurable API base URL.

## Tech Stack

- **Backend:** Node.js, TypeScript (CommonJS), Express, Prisma ORM, SQLite, Jest, ts-jest, Supertest
- **Frontend:** Vite, React, TypeScript, Tailwind CSS, React Router, Vitest, React Testing Library
- **CI:** GitHub Actions

## Setup

### Prerequisites

- Node.js (v22 LTS recommended) and npm

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API URL using `VITE_API_URL` and the backend's allowed frontend origin using `FRONTEND_ORIGIN`. Refer to the respective `.env.example` files for the required environment variables.

## Running Tests

### Backend

```bash
cd backend
npm test
npm run test:coverage
```

### Frontend

```bash
cd frontend
npm test
```

## Test Report

The project was developed using a test-first (Red-Green) workflow: tests were written to expose the expected behaviour, then implementation was added to make them pass. Refactoring was carried out inline as the implementation evolved.

## Screenshots

### Events

![Events listing](docs/screenshot/events.png)

### Event booking

![Event booking flow](docs/screenshot/events-booking.png)

### My bookings

![Bookings page](docs/screenshot/bookings.png)

### Admin event management

![Admin events page](docs/screenshot/admin-events.png)

## Deployment

The application is deployed, with the frontend hosted on Vercel and the backend hosted on Render.

The current Prisma migration history was created for SQLite. If the database is moved to PostgreSQL, the Prisma migrations must be regenerated for the PostgreSQL provider; the existing SQLite migration SQL cannot be applied directly to PostgreSQL. Configure production environment variables and the database connection string in the respective hosting services rather than committing secrets.

## My AI Usage

AI tools were used as development assistance for planning, implementation support, and debugging. Generated suggestions were reviewed and tested against the project rather than accepted without verification. Production seed configuration was hardened so that a production seed run fails when `SEED_ADMIN_PASSWORD` is not configured, instead of falling back to a default password.

## Prompt & Chat Histories

Relevant prompts and AI-assisted development notes are maintained in [`docs/prompts/`](docs/prompts/). They provide context for the tasks, constraints, and verification performed during development.

## Future Improvements

- Consider migrating the production database from SQLite to PostgreSQL, regenerating Prisma migrations for the PostgreSQL provider as part of that migration.
- Expand automated test coverage and continue improving production monitoring and operational safeguards.
