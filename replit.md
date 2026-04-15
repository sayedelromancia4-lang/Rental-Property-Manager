# نظام إدارة إيجارات العمارة - Workspace

## Overview

Full-stack rental property management system for a residential apartment building. Built as a pnpm monorepo with TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/rental-management) — Arabic RTL UI
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- Dashboard: apartment stats, revenue summary, upcoming/overdue payments
- Apartments: manage all units (rented/available/maintenance), CRUD
- Tenants: tenant profiles, contact info, history
- Contracts: lease contracts with dates, rent, deposit, payment day
- Payments: payment tracking (paid/pending/overdue), history per contract

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- `apartments` — unit info, floor, rooms, area, status, monthly rent
- `tenants` — name, phone, email, national ID, notes
- `contracts` — apartment + tenant link, dates, rent, deposit, payment day, status
- `payments` — contract link, amount, due date, paid date, status, method

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
