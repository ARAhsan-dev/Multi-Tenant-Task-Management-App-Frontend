# Multi-Tenant Task Management App — Frontend

A production-ready task management dashboard with full multi-tenant 
data isolation. Built with React 18, Vite, Tailwind CSS, and 
React Query — connecting to a FastAPI + PostgreSQL backend.

## Features

- 🏢 Multi-tenant architecture — complete data isolation per organization
- 🗂️ Kanban board with drag and drop task management
- 📋 List view with infinite scroll pagination
- 🔍 Real-time search with term highlighting
- 🎯 Advanced filtering by status, priority, assignee, and due date
- ✅ Bulk create and update tasks
- 🗑️ Soft delete with trash recovery
- 🔐 JWT authentication with auto token refresh
- 👥 Multi-user support with assignee management
- 📱 Fully responsive with mobile-friendly design
- ⚡ Optimistic UI updates for instant feedback
- 🌙 Dark themed UI with glassmorphism effects

## Tech Stack

- **React 18** — UI framework
- **Vite** — build tool
- **Tailwind CSS** — styling
- **React Router v6** — routing
- **TanStack React Query** — data fetching and caching
- **@hello-pangea/dnd** — drag and drop
- **Axios** — HTTP client with JWT interceptors
- **date-fns** — date formatting
