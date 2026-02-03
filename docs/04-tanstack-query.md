# TanStack Query - Server State Management

## What is TanStack Query?

TanStack Query (formerly React Query) is a **server state management library**. It handles everything related to fetching, caching, synchronizing, and updating server data.

**Key insight:** Server state is fundamentally different from client state.

| Client State | Server State |
|-------------|--------------|
| Theme preference | User data from API |
| Modal open/closed | List of products |
| Form input values | Order history |
| **You control it** | **You're just caching it** |

## The Problem It Solves

Traditional data fetching:

```tsx
function UserList() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err)
        setLoading(false)
      })
  }, [])

  // Plus: caching? Refetching? Deduplication? Pagination?
}
```

With TanStack Query:

```tsx
function UserList() {
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: () => fetch('/api/users').then(res => res.json()),
  })

  // Caching, refetching, deduplication all handled!
}
```

## Core Concepts

### 1. Query Key

A unique identifier for each piece of data:

```typescript
// Simple key
queryKey: ['users']

// Key with parameters
queryKey: ['users', userId]

// Key with filters
queryKey: ['users', { status: 'active', page: 1 }]
```

Query keys are used for:
- **Caching** - Same key = same cached data
- **Refetching** - Invalidate by key to refetch
- **Deduplication** - Multiple components with same key share data

### 2. Query Function

The function that fetches data:

```typescript
queryFn: async () => {
  const response = await fetch('/api/users')
  if (!response.ok) throw new Error('Failed to fetch')
  return response.json()
}
```

### 3. Query States

```typescript
const {
  data,        // The fetched data
  isLoading,   // First load, no data yet
  isFetching,  // Any fetch in progress (including background)
  isError,     // Fetch failed
  error,       // The error object
  isStale,     // Data is considered outdated
  isSuccess,   // Fetch succeeded
} = useQuery(...)
```

## Setting Up QueryClient

We create a **singleton QueryClient** shared across the app:

```typescript
// packages/core/src/query-client.ts
import { QueryClient } from '@tanstack/react-query'

let browserQueryClient: QueryClient | undefined

export function getQueryClient(): QueryClient {
  // On the server, always create a new client
  if (typeof window === 'undefined') {
    return new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60_000,  // Data fresh for 1 minute
        },
      },
    })
  }

  // On the client, reuse the same client
  if (!browserQueryClient) {
    browserQueryClient = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60_000,
        },
      },
    })
  }
  return browserQueryClient
}
```

### Why Singleton?

- **Cache sharing** - All components see the same cached data
- **Deduplication** - Two components requesting same data = one network call
- **Coordinated updates** - Invalidate once, all components update

## Provider Setup

```typescript
// __root.tsx
import { QueryClientProvider } from '@tanstack/react-query'
import { getQueryClient } from '@repo/core'

function RootComponent() {
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  )
}
```

## Creating Reusable Query Hooks

Best practice: encapsulate queries in custom hooks:

```typescript
// packages/loyalty-module/src/api/tiers.ts
import { useQuery } from '@tanstack/react-query'

// Mock data (replace with real API call)
const mockTiers = [
  { id: '1', name: 'Bronze', minPoints: 0, status: 'active', benefits: ['...'] },
  { id: '2', name: 'Silver', minPoints: 1000, status: 'active', benefits: ['...'] },
]

async function fetchTiers(status?: string) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500))

  if (status && status !== 'all') {
    return mockTiers.filter(t => t.status === status)
  }
  return mockTiers
}

// Custom hook
export function useTiers(status?: string) {
  return useQuery({
    queryKey: ['tiers', { status }],
    queryFn: () => fetchTiers(status),
  })
}
```

### Using the Hook

```tsx
function TiersPage() {
  const { status } = Route.useSearch()  // From URL
  const { data: tiers, isLoading, error } = useTiers(status)

  if (isLoading) return <Spinner />
  if (error) return <Error message={error.message} />

  return (
    <ul>
      {tiers.map(tier => (
        <li key={tier.id}>{tier.name}</li>
      ))}
    </ul>
  )
}
```

## Caching Behavior

### Stale Time

```typescript
staleTime: 60_000  // 1 minute
```

- Data is "fresh" for 60 seconds
- Fresh data won't refetch on component mount
- After 60 seconds, data is "stale" and will refetch on next mount

### Cache Time (GC Time)

```typescript
gcTime: 5 * 60 * 1000  // 5 minutes (default)
```

- Unused cached data is garbage collected after 5 minutes
- "Unused" = no components currently using that query key

### Refetching Behavior

By default, queries refetch on:
- Component mount (if stale)
- Window focus
- Network reconnection
- Explicit invalidation

```typescript
// Customize per query
useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
})
```

## Invalidation

When data changes (after a mutation), invalidate the cache:

```typescript
import { useQueryClient } from '@tanstack/react-query'

function AddUserForm() {
  const queryClient = useQueryClient()

  const handleSubmit = async (userData) => {
    await api.createUser(userData)

    // Invalidate all user queries - they'll refetch
    queryClient.invalidateQueries({ queryKey: ['users'] })
  }
}
```

## TanStack Query + TanStack Router

They work together beautifully:

| Concern | Who Handles It |
|---------|----------------|
| URL state (filters, page) | TanStack Router |
| Server data fetching | TanStack Query |
| Data caching | TanStack Query |
| Navigation | TanStack Router |
| Type safety | Both! |

### Flow Example

1. User clicks "Active" filter button
2. **Router** updates URL: `/tiers?status=active`
3. Component re-renders with new `status` from `Route.useSearch()`
4. **Query** sees new key `['tiers', { status: 'active' }]`
5. **Query** fetches data (or uses cache if available)
6. Component renders with filtered data

```tsx
function TiersPage() {
  // Router manages URL state
  const { status } = Route.useSearch()
  const navigate = useNavigate()

  // Query manages server state, keyed by URL state
  const { data: tiers, isLoading } = useTiers(status)

  const handleFilter = (newStatus: string) => {
    // Changing URL triggers new query
    navigate({ search: { status: newStatus } })
  }

  return (/* ... */)
}
```

## DevTools

```tsx
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

Shows:
- All cached queries
- Their state (fresh, stale, fetching)
- Cache data inspection
- Manual refetch/invalidate

## Comparison with Other Solutions

| Feature | useState/useEffect | Redux | TanStack Query |
|---------|-------------------|-------|----------------|
| Boilerplate | High | Very High | Low |
| Caching | Manual | Manual | Automatic |
| Deduplication | Manual | Manual | Automatic |
| Loading States | Manual | Manual | Automatic |
| Error Handling | Manual | Manual | Automatic |
| DevTools | No | Yes | Yes |
| Background Refetch | Manual | Manual | Automatic |

## Best Practices

### 1. Query Keys Should Be Arrays
```typescript
// Good
queryKey: ['users', userId]

// Bad
queryKey: `users-${userId}`
```

### 2. Include All Dependencies in Key
```typescript
// If the function uses status, include it in the key
queryKey: ['tiers', { status }]
queryFn: () => fetchTiers(status)
```

### 3. Encapsulate in Custom Hooks
```typescript
// Good - reusable, testable
export function useTiers(status?: string) {
  return useQuery({ ... })
}

// Bad - duplicated everywhere
useQuery({ queryKey: ['tiers'], queryFn: fetchTiers })
```

### 4. Handle All States
```tsx
const { data, isLoading, error } = useQuery(...)

if (isLoading) return <Loading />
if (error) return <Error />
return <Data data={data} />
```

## Summary

TanStack Query provides:
- **Automatic caching** with smart invalidation
- **Loading/error states** without boilerplate
- **Background refetching** for fresh data
- **Request deduplication** across components
- **DevTools** for debugging

It handles all the complexity of server state, letting us focus on building features. Combined with TanStack Router's URL state management, we have a complete solution for data management in the admin dashboard.
