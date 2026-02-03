# Why Not Next.js? - Comparison & Pitch Points

## TL;DR

| Aspect | Next.js | Our Approach |
|--------|---------|--------------|
| **Best for** | Public sites, SEO, marketing | Internal apps, dashboards |
| **Complexity** | Higher (SSR, hydration, caching) | Lower (pure CSR) |
| **Deployment** | Node.js server OR static | Static files only |
| **Type Safety** | Good | Excellent (routes, search params) |
| **URL State** | DIY | First-class support |
| **Bundle Size** | Larger | Smaller |

## The Core Question

> "Why not just use Next.js? Everyone uses it."

The answer depends on **what you're building**.

### Next.js Excels At:
- Marketing websites (SEO matters)
- E-commerce storefronts (SEO + performance)
- Content sites (blogs, documentation)
- Public-facing applications

### Our Stack Excels At:
- Admin dashboards (no SEO needed)
- Internal tools (authenticated users)
- Complex data applications (heavy filtering, tables)
- Teams wanting fine-grained control

## Detailed Comparison

### 1. Server-Side Rendering: Do We Need It?

**Next.js Default:** SSR or SSG for every page

```tsx
// Next.js: This runs on the server
export async function getServerSideProps() {
  const data = await fetchData()
  return { props: { data } }
}
```

**Problems for admin dashboards:**
- SSR complexity for no benefit (we don't need SEO)
- Auth state must sync between server and client
- Hydration mismatches to debug
- Slower development cycle

**Our Approach:** Pure client-side rendering

```tsx
// TanStack: This runs in the browser
const { data } = useQuery({
  queryKey: ['data'],
  queryFn: fetchData
})
```

**Benefits:**
- Simpler mental model
- No hydration issues
- Auth is straightforward (client-side only)
- Faster development

### 2. URL State Management

**Next.js:** DIY with useSearchParams

```tsx
// Next.js: Manual, repetitive, weakly typed
'use client'
import { useSearchParams, useRouter } from 'next/navigation'

function FiltersPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  // Manual parsing, no validation
  const page = Number(searchParams.get('page')) || 1
  const status = searchParams.get('status') || 'all'

  const updateFilters = (newStatus: string) => {
    const params = new URLSearchParams(searchParams)
    params.set('status', newStatus)
    params.set('page', '1')
    router.push(`?${params.toString()}`)
  }

  // What if someone visits ?page=abc&status=invalid?
  // No validation, potential runtime errors
}
```

**Our Approach:** First-class, validated, typed

```tsx
// TanStack Router: Automatic, validated, fully typed
const searchSchema = z.object({
  page: z.number().min(1).catch(1),
  status: z.enum(['active', 'inactive', 'all']).catch('all'),
})

export const Route = createFileRoute('/filters')({
  validateSearch: zodValidator(searchSchema),
  component: FiltersPage,
})

function FiltersPage() {
  // Fully typed: { page: number, status: 'active' | 'inactive' | 'all' }
  const { page, status } = Route.useSearch()

  const navigate = useNavigate()
  const updateFilters = (newStatus: typeof status) => {
    navigate({ search: { status: newStatus, page: 1 } })
  }

  // Invalid URLs are automatically corrected via .catch()
}
```

**Winner:** TanStack Router by a wide margin for URL state.

### 3. Type Safety

**Next.js:**
- Routes are strings (can break silently)
- Search params are `string | null` (manual parsing)
- No compile-time route validation

```tsx
// Next.js: Typo won't be caught until runtime
<Link href="/dasboard">Dashboard</Link>  // Typo: "dasboard"
```

**Our Approach:**
- Routes are typed (compile-time errors)
- Search params are validated and typed
- Full TypeScript integration

```tsx
// TanStack: TypeScript error immediately
<Link to="/dasboard">Dashboard</Link>  // Error: '/dasboard' doesn't exist
```

### 4. Data Fetching

**Next.js App Router:**

```tsx
// Server Component - can't use hooks
async function UsersPage() {
  const users = await fetchUsers()  // Server-only
  return <UserList users={users} />
}

// Need client component for interactivity
'use client'
function UserList({ users }) {
  // Can't easily refetch, no loading states
}
```

**Our Approach:**

```tsx
function UsersPage() {
  const {
    data: users,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers
  })

  // Full control: loading, error, refetch, caching
}
```

### 5. Complexity

**Next.js App Router Concepts to Learn:**
- Server Components vs Client Components
- 'use client' directive
- Server Actions
- Route Handlers
- Streaming
- Suspense boundaries
- Parallel Routes
- Intercepting Routes
- Loading/Error files
- Caching layers (request memoization, data cache, full route cache, router cache)

**Our Stack Concepts:**
- Components (just React)
- Routes (file-based)
- Query hooks (useQuery)
- URL state (useSearch)

### 6. Deployment

**Next.js:**
- Typically requires Node.js server
- Static export possible but loses features
- Vercel-optimized (vendor affinity)

**Our Stack:**
- Pure static files
- Deploy anywhere: S3, Cloudflare, Nginx, GitHub Pages
- No runtime server needed

### 7. Bundle Size

**Next.js:**
- React + Next.js runtime
- Server component hydration code
- Router (larger than TanStack)
- ~100-150KB baseline

**Our Stack:**
- React
- TanStack Router (~12KB)
- TanStack Query (~13KB)
- ~50-80KB baseline

### 8. Developer Experience

**Next.js Issues:**
- Frequent breaking changes between versions
- "use client" boundary confusion
- Cache invalidation complexity
- Slow feedback in development (server restarts)

**Our Stack:**
- Stable, focused libraries
- Clear mental model
- Fast Vite dev server
- Hot reload that actually works

## When Next.js IS the Right Choice

Be fair - Next.js wins when you need:

1. **SEO** - Marketing sites, e-commerce
2. **Static Site Generation** - Blogs, documentation
3. **Edge Computing** - Vercel's edge network
4. **One Framework for Everything** - Public + admin in one codebase
5. **Team Already Knows It** - Training cost matters

## When Our Stack IS the Right Choice

1. **Admin Dashboards** - No SEO, authenticated users
2. **Internal Tools** - Complex data, lots of filtering
3. **URL State Heavy Apps** - Bookmarkable views, shareable filters
4. **Type Safety Priority** - Routes must be type-safe
5. **Simple Deployment** - Static files to any CDN
6. **Team Scalability** - Multiple teams, modular architecture

## Addressing Team Concerns

### "But everyone uses Next.js"

Popularity doesn't mean fit. WordPress is popular; you wouldn't build a dashboard with it.

The TanStack libraries are:
- Used by thousands of companies
- Actively maintained by Tanner Linsley
- Well-documented with large communities

### "What about future features like SSR?"

TanStack Start supports SSR if we ever need it. We're not locked into SPA-only.

### "Learning curve?"

Smaller than Next.js App Router, honestly. The concepts are:
- File-based routes (same as Next.js)
- useQuery for data (simpler than Server Components)
- useSearch for URL state (nothing like this in Next.js)

### "What if TanStack is abandoned?"

TanStack Query alone has 40k+ GitHub stars and is used in production by:
- Netflix
- Facebook
- Amazon
- Microsoft

### "Vercel has great DX"

True, but:
- We can deploy to Cloudflare Pages (faster, cheaper)
- We can deploy to S3 + CloudFront
- We're not dependent on one vendor

## Real Code Comparison

### Filters + Data Fetching

**Next.js (Full Implementation):**

```tsx
// app/users/page.tsx
'use client'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function UsersPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const status = searchParams.get('status') || 'all'
  const page = Number(searchParams.get('page')) || 1

  useEffect(() => {
    setLoading(true)
    fetch(`/api/users?status=${status}&page=${page}`)
      .then(res => res.json())
      .then(data => {
        setUsers(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err)
        setLoading(false)
      })
  }, [status, page])

  const updateFilter = (newStatus: string) => {
    const params = new URLSearchParams()
    params.set('status', newStatus)
    params.set('page', '1')
    router.push(`/users?${params.toString()}`)
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error</div>

  return (
    <div>
      <button onClick={() => updateFilter('active')}>Active</button>
      <button onClick={() => updateFilter('inactive')}>Inactive</button>
      {/* render users */}
    </div>
  )
}
```

**Our Stack (Full Implementation):**

```tsx
// routes/users.tsx
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { zodValidator } from '@tanstack/zod-adapter'
import { useQuery } from '@tanstack/react-query'

const searchSchema = z.object({
  status: z.enum(['active', 'inactive', 'all']).catch('all'),
  page: z.number().min(1).catch(1),
})

export const Route = createFileRoute('/users')({
  validateSearch: zodValidator(searchSchema),
  component: UsersPage,
})

function UsersPage() {
  const { status, page } = Route.useSearch()
  const navigate = useNavigate()

  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users', { status, page }],
    queryFn: () => fetch(`/api/users?status=${status}&page=${page}`).then(r => r.json())
  })

  const updateFilter = (newStatus: typeof status) => {
    navigate({ search: { status: newStatus, page: 1 } })
  }

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error</div>

  return (
    <div>
      <button onClick={() => updateFilter('active')}>Active</button>
      <button onClick={() => updateFilter('inactive')}>Inactive</button>
      {/* render users */}
    </div>
  )
}
```

**Comparison:**
- Our version: 35 lines, fully typed, validated, cached
- Next.js version: 45 lines, no validation, no caching, manual state

## Conclusion

Next.js is an excellent framework **for the problems it was designed to solve**: SEO-critical, content-heavy, public-facing applications.

For **internal admin dashboards**, our stack provides:
- Simpler mental model (no SSR complexity)
- Better URL state management (built-in, typed, validated)
- Superior type safety (routes are typed)
- Smaller bundles (less framework overhead)
- Easier deployment (static files)
- Better fit for data-heavy applications

The question isn't "Is Next.js bad?" - it's "Is Next.js the right tool for this job?"

For an admin dashboard, **our stack is a better fit**.
