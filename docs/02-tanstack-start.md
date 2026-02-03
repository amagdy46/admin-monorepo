# TanStack Start - Modern React Framework

## What is TanStack Start?

TanStack Start is a **full-stack React framework** built on top of TanStack Router. Think of it as the spiritual successor to frameworks like Create React App, but with modern capabilities.

Key characteristics:
- **Built on Vite** - Lightning-fast dev server and optimized builds
- **File-based routing** - Routes are files, no manual configuration
- **SSR-optional** - Can be pure SPA, SSR, or hybrid
- **Type-safe by default** - Full TypeScript integration

## SPA Mode: Why We Use It

TanStack Start supports multiple rendering modes:

| Mode | Use Case | We Chose |
|------|----------|----------|
| **SSR** | Public sites needing SEO | No |
| **SSG** | Static sites with build-time data | No |
| **SPA** | Internal apps, dashboards | **Yes** |

### Why SPA for an Admin Dashboard?

1. **No SEO needed** - It's behind authentication
2. **Simpler deployment** - Static files, no Node.js server
3. **Simpler auth** - No SSR/client auth state sync
4. **Faster development** - No hydration mismatches to debug

### Configuration

```typescript
// apps/admin-shell/vite.config.ts
import { tanstackStart } from '@tanstack/react-start/plugin/vite'

export default defineConfig({
  plugins: [
    tanstackStart({
      spa: {
        enabled: true,  // Pure client-side rendering
        prerender: {
          failOnError: false,
        },
      },
    }),
  ],
})
```

## File-Based Routing

Routes are **automatically generated from the file system**:

```
src/routes/
├── __root.tsx        →  Root layout (wraps everything)
├── index.tsx         →  /
├── reports.tsx       →  /reports
├── loyalty.tsx       →  /loyalty (layout)
├── loyalty.index.tsx →  /loyalty
└── loyalty.tiers.tsx →  /loyalty/tiers
```

### Naming Conventions

| Pattern | Result |
|---------|--------|
| `index.tsx` | Index route (`/`) |
| `about.tsx` | Static route (`/about`) |
| `blog.$postId.tsx` | Dynamic route (`/blog/:postId`) |
| `blog_.tsx` | Layout route (wraps children) |
| `__root.tsx` | Root layout (app shell) |

### Route File Structure

```typescript
// src/routes/reports.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/reports')({
  // Validate and transform search params
  validateSearch: (search) => ({
    page: Number(search.page) || 1,
    sortBy: search.sortBy || 'date',
  }),

  // The component to render
  component: ReportsPage,
})

function ReportsPage() {
  const { page, sortBy } = Route.useSearch()  // Fully typed!
  return <div>Page {page}, sorted by {sortBy}</div>
}
```

## The Root Route

The `__root.tsx` is the **application shell** that wraps all other routes:

```typescript
// src/routes/__root.tsx
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootComponent,
})

function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex">
        <Sidebar />
        <main>
          <Outlet />  {/* Child routes render here */}
        </main>
      </div>
    </QueryClientProvider>
  )
}
```

### Key Points:
- `createRootRouteWithContext` - Defines what context is available to all routes
- `<Outlet />` - Where child routes are rendered
- This is where you set up global providers (QueryClient, themes, etc.)

## Route Code Generation

TanStack Start **generates route types automatically**:

```bash
# When you run dev or build, this file is generated:
src/routeTree.gen.ts
```

This file contains all route definitions with full type information. You never edit it manually - it's regenerated when routes change.

## Head Management

Each route can define its own `<head>` content:

```typescript
export const Route = createFileRoute('/reports')({
  head: () => ({
    meta: [
      { title: 'Sales Reports - Admin Dashboard' },
      { name: 'description', content: 'View sales reports' },
    ],
  }),
  component: ReportsPage,
})
```

## Build Output

In SPA mode, the build produces **static files**:

```
dist/
├── client/
│   ├── assets/
│   │   ├── main-xxx.js      # Application bundle
│   │   └── main-xxx.css     # Styles
│   └── _shell.html          # SPA entry point
└── server/                  # Prerender artifacts (can ignore)
```

Deploy the `dist/client/` folder to any static hosting.

## Comparison with Create React App

| Feature | Create React App | TanStack Start |
|---------|------------------|----------------|
| Bundler | Webpack | Vite |
| Routing | Manual (react-router) | Built-in, file-based |
| Type Safety | Manual | Automatic |
| Code Splitting | Manual | Automatic per route |
| Dev Server | Slow | Fast (Vite) |
| Maintained | Deprecated | Active |

## Comparison with Next.js

| Feature | Next.js | TanStack Start |
|---------|---------|----------------|
| Primary Focus | SSR/SSG | Flexible (SSR/SPA) |
| Routing | File-based | File-based |
| Type Safety | Basic | Full TypeScript |
| Data Fetching | getServerSideProps | TanStack Query |
| SPA Mode | Hacky | First-class |
| Bundle Size | Larger | Smaller |

## When to Use TanStack Start

**Good fit:**
- Admin dashboards
- Internal tools
- Apps where SEO doesn't matter
- Teams that want full control
- Projects using TanStack Query already

**Consider alternatives if:**
- You need SSR for SEO (Next.js, Remix)
- You want opinionated conventions (Next.js)
- Team is already proficient in Next.js

## Summary

TanStack Start gives us:
- **Fast Vite-powered development**
- **Automatic file-based routing**
- **Full type safety for routes**
- **Pure SPA mode** without SSR complexity
- **Modern React patterns** (no class components, hooks everywhere)

It's the foundation of our admin dashboard, providing the routing infrastructure that TanStack Router builds upon.
