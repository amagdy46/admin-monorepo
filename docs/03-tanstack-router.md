# TanStack Router - Type-Safe Routing & URL State

## What is TanStack Router?

TanStack Router is a **fully type-safe routing library** for React. Unlike React Router where routes are strings that can break silently, TanStack Router makes routes **first-class TypeScript citizens**.

## The Core Philosophy: URL is State

Traditional approach:
```tsx
// State lives in React
const [page, setPage] = useState(1)
const [filter, setFilter] = useState('active')

// URL is an afterthought, often out of sync
```

TanStack Router approach:
```tsx
// State lives in the URL
// /users?page=2&filter=active

const { page, filter } = Route.useSearch()  // Fully typed!
```

### Why URL as State?

| Benefit | Example |
|---------|---------|
| **Shareable** | Send a colleague a link to page 5 with "active" filter |
| **Bookmarkable** | Save a filtered view for quick access |
| **Back/Forward** | Browser navigation works perfectly |
| **Refresh-safe** | No lost state on page reload |
| **Debuggable** | State is visible in the address bar |

## Type-Safe Route Definitions

### Basic Route

```typescript
// src/routes/users.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/users')({
  component: UsersPage,
})

function UsersPage() {
  return <div>Users</div>
}
```

### Route with Search Params (URL State)

```typescript
// src/routes/reports.tsx
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { zodValidator } from '@tanstack/zod-adapter'

// Define the shape of URL search params
const searchSchema = z.object({
  page: z.number().min(1).catch(1),
  sortBy: z.enum(['date', 'amount', 'customer']).catch('date'),
  filter: z.string().optional(),
})

export const Route = createFileRoute('/reports')({
  // Zod validates and transforms search params
  validateSearch: zodValidator(searchSchema),
  component: ReportsPage,
})

function ReportsPage() {
  // search is fully typed: { page: number, sortBy: 'date' | 'amount' | 'customer', filter?: string }
  const search = Route.useSearch()

  return (
    <div>
      <p>Page: {search.page}</p>
      <p>Sort: {search.sortBy}</p>
    </div>
  )
}
```

## Search Param Validation with Zod

### Why Zod?

URLs are user input - they can be:
- Malformed: `?page=abc`
- Missing: `?sortBy=date` (no page)
- Invalid: `?page=-5`

Zod handles all of this:

```typescript
const searchSchema = z.object({
  // If page is missing or invalid, default to 1
  page: z.number().min(1).catch(1),

  // If status is invalid, default to 'all'
  status: z.enum(['active', 'inactive', 'all']).catch('all'),

  // Optional field
  search: z.string().optional(),
})
```

### The `.catch()` Method

```typescript
z.number().catch(1)
```

This means: "If parsing fails, use 1 instead of throwing an error."

| URL | Parsed Value |
|-----|--------------|
| `?page=5` | `{ page: 5 }` |
| `?page=abc` | `{ page: 1 }` (catch default) |
| (no param) | `{ page: 1 }` (catch default) |
| `?page=-3` | `{ page: 1 }` (min(1) fails, catch) |

## Navigation

### Link Component

```tsx
import { Link } from '@tanstack/react-router'

// Type-safe! TypeScript errors if route doesn't exist
<Link to="/reports" search={{ page: 1, sortBy: 'date' }}>
  Reports
</Link>
```

### Programmatic Navigation

```tsx
import { useNavigate } from '@tanstack/react-router'

function Pagination() {
  const navigate = useNavigate()
  const { page } = Route.useSearch()

  const goToPage = (newPage: number) => {
    navigate({
      to: '/reports',
      search: (prev) => ({ ...prev, page: newPage }),
    })
  }

  return (
    <button onClick={() => goToPage(page + 1)}>
      Next Page
    </button>
  )
}
```

### Search Param Updates

```tsx
// Replace current search params entirely
navigate({ search: { page: 1, sortBy: 'date' } })

// Merge with existing params
navigate({ search: (prev) => ({ ...prev, page: 2 }) })
```

## Route Context

Routes can share data through context:

```typescript
// __root.tsx - Define what context is available
export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootComponent,
})

// Any child route can access it
function ChildRoute() {
  const { queryClient } = Route.useRouteContext()
}
```

This is how TanStack Query's QueryClient is shared across all routes.

## Layout Routes

Layout routes wrap their children without adding a URL segment:

```
src/routes/
├── loyalty.tsx        # Layout for /loyalty/*
├── loyalty.index.tsx  # /loyalty
└── loyalty.tiers.tsx  # /loyalty/tiers
```

```typescript
// loyalty.tsx - Layout route
export const Route = createFileRoute('/loyalty')({
  component: LoyaltyLayout,
})

function LoyaltyLayout() {
  return (
    <div>
      <h1>Loyalty Program</h1>
      <nav>{/* Tab navigation */}</nav>
      <Outlet />  {/* Child routes render here */}
    </div>
  )
}
```

## Real Example: Tiers Page

```typescript
// loyalty.tiers.tsx
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { zodValidator } from '@tanstack/zod-adapter'

const tiersSearchSchema = z.object({
  page: z.number().min(1).catch(1),
  status: z.enum(['active', 'inactive', 'all']).catch('all'),
})

export const Route = createFileRoute('/loyalty/tiers')({
  validateSearch: zodValidator(tiersSearchSchema),
  component: TiersPage,
})

function TiersPage() {
  const { page, status } = Route.useSearch()
  const navigate = useNavigate()

  const handleStatusChange = (newStatus: typeof status) => {
    navigate({
      to: '/loyalty/tiers',
      search: { status: newStatus, page: 1 },  // Reset to page 1
    })
  }

  return (
    <div>
      {/* Filter buttons */}
      <button onClick={() => handleStatusChange('all')}>All</button>
      <button onClick={() => handleStatusChange('active')}>Active</button>
      <button onClick={() => handleStatusChange('inactive')}>Inactive</button>

      {/* Current state display */}
      <p>Page: {page} | Status: {status}</p>
    </div>
  )
}
```

**URL Examples:**
- `/loyalty/tiers` → `{ page: 1, status: 'all' }`
- `/loyalty/tiers?status=active` → `{ page: 1, status: 'active' }`
- `/loyalty/tiers?page=3&status=inactive` → `{ page: 3, status: 'inactive' }`

## Comparison with React Router

| Feature | React Router | TanStack Router |
|---------|--------------|-----------------|
| Type Safety | Strings, no types | Full TypeScript |
| Search Params | Manual parsing | Built-in validation |
| Route Existence | Runtime error | Compile-time error |
| URL State | DIY | First-class citizen |
| Data Loading | Separate (loaders) | Integrated |

### React Router Example
```tsx
// Can silently break if route changes
<Link to="/reporrts">Reports</Link>  // Typo, no error!

// Manual search param handling
const [searchParams] = useSearchParams()
const page = Number(searchParams.get('page')) || 1  // Repetitive
```

### TanStack Router Example
```tsx
// TypeScript error: '/reporrts' doesn't exist
<Link to="/reporrts">Reports</Link>

// Automatic validation and typing
const { page } = Route.useSearch()  // page is number, guaranteed
```

## DevTools

TanStack Router includes devtools for debugging:

```tsx
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

function App() {
  return (
    <>
      <Outlet />
      <TanStackRouterDevtools />
    </>
  )
}
```

Shows:
- Current route state
- Search params
- Route matches
- Navigation history

## Summary

TanStack Router provides:
- **Full type safety** - Routes, params, and search are typed
- **URL as state** - Search params are validated and typed
- **Zod integration** - Runtime validation with great DX
- **File-based routing** - Convention over configuration
- **DevTools** - Easy debugging

It's the core of our navigation system, ensuring that URL state is always valid and type-safe.
