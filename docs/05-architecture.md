# Project Architecture - How Everything Fits Together

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   admin-shell (App)                       │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │              TanStack Start (Framework)              │  │  │
│  │  │  ┌─────────────┐  ┌──────────────────────────────┐  │  │  │
│  │  │  │   Router    │  │        QueryClient           │  │  │  │
│  │  │  │  (URL State)│  │      (Server State)          │  │  │  │
│  │  │  └──────┬──────┘  └──────────────┬───────────────┘  │  │  │
│  │  └─────────┼────────────────────────┼──────────────────┘  │  │
│  │            │                        │                      │  │
│  │  ┌─────────▼────────────────────────▼──────────────────┐  │  │
│  │  │                      Routes                          │  │  │
│  │  │   /          /reports       /loyalty/*               │  │  │
│  │  │   (shell)    (shell)        (loyalty-module)         │  │  │
│  │  └──────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────┐  ┌───────────────┐  ┌─────────────────┐  │
│  │   @repo/core     │  │   @repo/ui    │  │ @repo/loyalty-  │  │
│  │  (QueryClient)   │  │  (Components) │  │    module       │  │
│  └──────────────────┘  └───────────────┘  └─────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Package Dependency Graph

```
admin-shell
    ├── @repo/core
    │   └── @tanstack/react-query
    │
    ├── @repo/ui
    │   └── @tanstack/react-router (for Link)
    │
    └── @repo/loyalty-module
            ├── @repo/core
            ├── @repo/ui
            └── @tanstack/react-router

Shared by all:
  - @repo/tailwind-config
  - @repo/typescript-config
```

## Data Flow

### 1. User Interaction Flow

```
User clicks "Active" filter
         │
         ▼
┌─────────────────────┐
│  Button onClick     │
│  navigate({ search: │
│   { status: 'active' }})
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  URL changes to     │
│  /loyalty/tiers?    │
│  status=active      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Route re-renders   │
│  useSearch() returns│
│  { status: 'active' }│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  useTiers('active') │
│  Query key changes  │
│  ['tiers', {status: │
│   'active'}]        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  TanStack Query     │
│  checks cache       │
│  - Hit: use cached  │
│  - Miss: fetch API  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Component renders  │
│  with filtered data │
└─────────────────────┘
```

### 2. Initial Page Load Flow

```
Browser navigates to /loyalty/tiers?status=active
         │
         ▼
┌─────────────────────┐
│  index.html loads   │
│  (SPA entry point)  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  React app boots    │
│  Router initializes │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Router parses URL  │
│  Validates search   │
│  params with Zod    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Route tree matched │
│  __root.tsx         │
│  └── loyalty.tsx    │
│      └── loyalty.   │
│          tiers.tsx  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Components render  │
│  useTiers() fires   │
│  Data fetched       │
└─────────────────────┘
```

## State Management Strategy

### Who Manages What?

| State Type | Manager | Example |
|------------|---------|---------|
| **URL State** | TanStack Router | `?page=2&status=active` |
| **Server State** | TanStack Query | User list, tier data |
| **Local UI State** | React useState | Modal open, form input |
| **Global Client State** | Context (if needed) | Theme, user preferences |

### State Hierarchy

```
┌─────────────────────────────────────────────┐
│           URL (Source of Truth)              │
│         /loyalty/tiers?status=active         │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Route Search Params (Derived)        │
│     { page: 1, status: 'active' }            │
│     Validated by Zod, fully typed            │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Query Key (Derived from Params)      │
│     ['tiers', { status: 'active' }]          │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Server Data (Cached by Query)        │
│     [{ name: 'Gold', status: 'active' }]     │
└─────────────────────────────────────────────┘
```

## File Organization

### App Shell (`apps/admin-shell/`)

```
apps/admin-shell/
├── src/
│   ├── routes/              # File-based routes
│   │   ├── __root.tsx       # App shell, providers
│   │   ├── index.tsx        # Home page
│   │   ├── reports.tsx      # Reports page
│   │   ├── loyalty.tsx      # Loyalty layout
│   │   ├── loyalty.index.tsx
│   │   └── loyalty.tiers.tsx
│   │
│   ├── components/          # Shell-specific components
│   │   └── Sidebar.tsx
│   │
│   ├── router.tsx           # Router configuration
│   ├── routeTree.gen.ts     # Auto-generated routes
│   └── styles.css           # Global styles
│
├── vite.config.ts           # Build config
├── tsconfig.json            # TypeScript config
└── package.json             # Dependencies
```

### Feature Module (`packages/loyalty-module/`)

```
packages/loyalty-module/
├── src/
│   ├── routes/              # Module's routes
│   │   ├── loyalty.tsx      # Layout (exported)
│   │   ├── loyalty.index.tsx
│   │   └── loyalty.tiers.tsx
│   │
│   ├── api/                 # Data fetching
│   │   └── tiers.ts         # useTiers hook
│   │
│   └── schemas/             # Validation
│       └── search-params.ts # Zod schemas
│
└── package.json
```

### Shared Packages

```
packages/
├── core/                    # Shared infrastructure
│   └── src/
│       └── query-client.ts  # Singleton QueryClient
│
├── ui/                      # Shared components
│   └── src/
│       └── components/
│           ├── Button.tsx
│           ├── Card.tsx
│           └── Sidebar.tsx
│
├── tailwind-config/         # Design tokens
│   └── shared-styles.css
│
└── typescript-config/       # TS configs
    ├── base.json
    └── react.json
```

## Request/Response Flow

```
┌─────────┐     ┌─────────────┐     ┌───────────────┐     ┌─────────┐
│ Browser │────▶│  Vite Dev   │────▶│  TanStack     │────▶│   API   │
│         │     │  Server     │     │  Query        │     │ Server  │
└─────────┘     └─────────────┘     └───────────────┘     └─────────┘
     │                                     │
     │         Hot Module Reload           │
     │◀────────────────────────────────────│
     │                                     │
     │                              Cache Response
     │◀────────────────────────────────────│
```

## Build Output

```
dist/
├── client/                  # Static files to deploy
│   ├── assets/
│   │   ├── main-xxx.js      # App bundle (code-split)
│   │   ├── main-xxx.css     # Tailwind CSS
│   │   ├── loyalty-xxx.js   # Lazy-loaded chunk
│   │   └── reports-xxx.js   # Lazy-loaded chunk
│   │
│   └── _shell.html          # SPA entry point
│
└── server/                  # Prerender artifacts (can ignore)
```

## Code Splitting

Each route is automatically code-split:

```
Initial Load:
  main.js (396 KB) - React, Router, Query, shared

Lazy Loaded on Navigation:
  loyalty.js (0.4 KB) - Layout
  loyalty.tiers.js (11.6 KB) - Tiers page + Zod
  reports.js (2.2 KB) - Reports page
```

## Type Safety Chain

```
Zod Schema
    │
    ▼
Route Definition (validateSearch)
    │
    ▼
Route.useSearch() - Fully Typed
    │
    ▼
Query Hook (useTiers) - Receives Typed Params
    │
    ▼
Query Key - Typed
    │
    ▼
Component Props - Typed
    │
    ▼
JSX - Type-Safe
```

## Summary

The architecture provides:
1. **Clear separation** - Each package has a single responsibility
2. **Type safety** - From URL to component, everything is typed
3. **Optimal loading** - Code splitting and lazy loading
4. **Easy scaling** - Add new modules without touching existing code
5. **Testability** - Each piece can be tested in isolation
