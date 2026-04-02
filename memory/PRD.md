# ORI - AI Operating System for Modern Organizations

## Problem Statement
Build a premium UI-first SaaS app for ORI — an AI operating system for modern organizations. Think Linear x Notion x Stripe Dashboard x Vercel x Slack, but branded as ORI and more futuristic.

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn UI (dark theme)
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **AI**: OpenAI GPT-5.2 via Emergent LLM key (emergentintegrations library)
- **Auth**: JWT (httpOnly cookies) + bcrypt password hashing

## User Personas
- Enterprise buyers / executives
- Church operations teams
- Modern digital organizations
- Investors evaluating the product

## Core Requirements
- Premium, world-class UI design
- Deep navy (#0B101E) + electric cyan (#00E5FF) color scheme
- Outfit heading font + Inter body font
- Split-screen auth, executive dashboard, AI copilot

## What's Been Implemented (Phase 1 - April 2, 2026)
1. **Landing Page** — Hero, features grid, metrics, AI copilot showcase, testimonials, CTA, footer
2. **Authentication** — Login, Register, Forgot Password (split-screen design, JWT cookies)
3. **Main Dashboard** — Metrics cards, AI daily brief, quick actions, projects, tasks, activity feed, calendar preview
4. **AI Copilot** — Chat interface with GPT-5.2, quick prompts, markdown rendering, session management
5. **Navigation** — Collapsible sidebar, top bar with search/notifications/profile dropdown
6. **Backend APIs** — Full auth system, dashboard data, AI chat, admin seeding, brute force protection

## Prioritized Backlog
### P0 (Phase 2)
- Projects page with cards/list view, progress bars, filters, create modal
- Tasks page with Kanban board, table view, detail drawer
- Messages/Discussions workspace (Slack-like)

### P1 (Phase 3)
- Calendar page with monthly/weekly views
- Reports/Analytics with charts and KPIs
- Settings page with profile, workspace, notifications

### P2 (Future)
- Files/Knowledge management with object storage
- AI Copilot enhancements (document summaries, auto-reports)
- Integrations hub
- Team management and roles
- Real-time notifications
- Command palette (Cmd+K)

## Next Tasks
1. Build Projects page with CRUD and premium card layout
2. Build Tasks page with Kanban board
3. Build Messages/Chat workspace
4. Add real-time features
5. Implement object storage for file uploads
