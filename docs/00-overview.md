# Admin Dashboard Monorepo - Architecture Overview

## What We Built

A **modular, pure client-side rendered (CSR) Admin Dashboard** using modern tooling that prioritizes:

- **Developer Experience** - Type safety everywhere, fast builds, hot reload
- **Modularity** - Independent feature modules that can be developed by separate teams
- **Performance** - Optimized builds, code splitting, intelligent caching
- **Simplicity** - No SSR complexity for an internal admin tool

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Monorepo** | TurboRepo + pnpm | Build orchestration, workspace management |
| **Framework** | TanStack Start (SPA mode) | Application shell, routing infrastructure |
| **Routing** | TanStack Router | Type-safe routing, URL state management |
| **Data** | TanStack Query | Server state, caching, synchronization |
| **Styling** | Tailwind CSS v4 | Utility-first CSS, design system |
| **Validation** | Zod | Runtime type validation, search params |
| **Build** | Vite | Fast dev server, optimized production builds |

## Project Structure

```
admin-monorepo/
├── apps/
│   └── admin-shell/          # Main application shell
│       ├── src/
│       │   ├── routes/       # File-based routes
│       │   ├── components/   # Shell-specific components
│       │   └── styles.css    # Global styles + Tailwind
│       └── vite.config.ts    # Build configuration
│
├── packages/
│   ├── core/                 # Shared infrastructure
│   │   └── query-client.ts   # Singleton QueryClient
│   │
│   ├── loyalty-module/       # Feature module (independent)
│   │   ├── routes/           # Module's routes
│   │   ├── api/              # Data fetching hooks
│   │   └── schemas/          # Zod validation schemas
│   │
│   ├── ui/                   # Shared UI components
│   │   └── components/       # Button, Card, Sidebar
│   │
│   ├── tailwind-config/      # Shared design tokens
│   └── typescript-config/    # Shared TS configurations
│
├── turbo.json                # Build pipeline configuration
├── pnpm-workspace.yaml       # Workspace definition
└── package.json              # Root scripts
```

## Key Benefits

### 1. **True Modularity**
Each feature module (like `loyalty-module`) is a separate package that can:
- Be developed independently by different teams
- Have its own test suite
- Be versioned separately if needed
- Be lazy-loaded for better performance

### 2. **Type Safety End-to-End**
- Routes are fully typed - no string URLs that can break
- Search params are validated with Zod schemas
- API responses are typed through TanStack Query
- Component props are enforced by TypeScript

### 3. **URL as State**
- Filter states, pagination, sorting all live in the URL
- Users can bookmark and share specific views
- Browser back/forward works perfectly
- No hidden state that gets lost on refresh

### 4. **Optimal for Admin Dashboards**
- Pure CSR means no SSR complexity (we don't need SEO)
- Fast initial loads with code splitting
- Instant navigation with client-side routing
- Works behind authentication without SSR auth complexity

## Documentation Index

1. [TurboRepo Deep Dive](./01-turborepo.md) - Monorepo orchestration
2. [TanStack Start](./02-tanstack-start.md) - Application framework
3. [TanStack Router](./03-tanstack-router.md) - Type-safe routing & URL state
4. [TanStack Query](./04-tanstack-query.md) - Server state management
5. [Project Architecture](./05-architecture.md) - How pieces fit together
6. [Module Pattern](./06-module-pattern.md) - How loyalty-module integrates
7. [Why Not Next.js?](./07-why-not-nextjs.md) - Comparison & pitch points

## Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Output: apps/admin-shell/dist/ (static files)
```

The production build outputs **static files** that can be deployed to any static hosting (S3, Cloudflare Pages, Nginx, etc.) - no Node.js server required.
